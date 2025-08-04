import time
import json
import logging
from urllib.parse import urlparse
import tldextract
from typing import List, Set, Literal

from googlesearch import search as google_search
from duckduckgo_search import DDGS
from fake_useragent import UserAgent

from backend.cache import seer_cache, generate_cache_key

logger = logging.getLogger(__name__)

class MarketplaceScout:
    SearchEngine = Literal["duckduckgo", "google"]
    """
    Saga's multi-engine scout, tasked with discovering realms of commerce and knowledge.
    It uses multiple search engines and caching to avoid repeated searches, making it resilient and versatile.
    """
    
    def __init__(self):
        self.found_domains: Set[str] = set()
        try:
            self.ua = UserAgent()
        except (ConnectionError, ValueError, ImportError) as e:
            logger.warning(f"Failed to initialize UserAgent: {e}")
            self.ua = None
        except Exception:
            self.ua = None

        self.SEED_MARKETPLACES: List[str] = [
            "https://www.amazon.com", "https://www.ebay.com", "https://www.aliexpress.com", "https://www.etsy.com",
            "https://www.walmart.com/marketplace", "https://www.rakuten.com", "https://world.taobao.com",
            "https://www.alibaba.com", "https://www.mercadolibre.com", "https://shopee.com", "https://www.lazada.com",
        ]

        self.GENERAL_SEARCH_QUERIES: List[str] = [
            "top e-commerce marketplaces 2025", "largest online shopping platforms global",
        ]

        self.NICHE_SEARCH_QUERIES_TEMPLATE: str = 'best marketplaces for selling {niche}'
        self.BEST_PRODUCTS_QUERIES_TEMPLATE: str = 'best {interest} products of 2025'
        self.QA_SITE_QUERIES_TEMPLATE: str = 'top q&a sites for {interest}'
        
        self.EXCLUSION_LIST: List[str] = [
            'wikipedia.org', 'youtube.com', 'pinterest.com', 'forbes.com', 'wsj.com', 'nytimes.com', 'techcrunch.com',
            'bloomberg.com', 'reuters.com', 'cnbc.com', 'theverge.com', 'businessinsider.com', 'marketwatch.com',
            'investopedia.com', 'nerdwallet.com', 'wirecutter.com', 'cnet.com', 'pcmag.com', 'tomsguide.com',
            'statista.com', 'oberlo.com', 'shopify.com', 'bigcommerce.com', 'volusion.com', 'wix.com', 'squarespace.com'
        ]

    def _get_user_agent(self) -> str:
        if self.ua:
            return self.ua.random
        return "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"

    def _is_valid_and_not_excluded(self, url: str) -> bool:
        if not url or not url.startswith(('http', 'https')):
            return False
        try:
            parsed_url = tldextract.extract(url)
            domain = f"{parsed_url.domain}.{parsed_url.suffix}"
            return domain not in self.EXCLUSION_LIST and domain not in self.found_domains
        except (ValueError, AttributeError):
            return False

    def _search_with_duckduckgo(self, query: str, max_results: int = 20) -> List[str]:
        results = []
        try:
            with DDGS() as ddgs:
                search_results = ddgs.text(query, max_results=max_results)
                if search_results:
                    for r in search_results:
                        results.append(r['href'])
        except Exception as e:
            logger.error(f"DuckDuckGo search failed for query '{query}': {e}")
        return results

    def _search_with_google(self, query: str, num_results: int = 20) -> List[str]:
        results = []
        try:
            # google_search is a generator
            for url in google_search(query, num_results=num_results, sleep_interval=5, user_agent=self._get_user_agent()):
                results.append(url)
        except Exception as e:
            logger.error(f"Google search failed for query '{query}': {e}")
        return results

    def _perform_search(self, query: str, engine: SearchEngine, num_results: int) -> List[str]:
        cache_key = generate_cache_key("marketplace_search", query=query, engine=engine, num_results=num_results)
        cached_results = seer_cache.get(cache_key)
        if cached_results:
            return cached_results

        logger.info(f"Searching for '{query}' using {engine}...")
        if engine == 'duckduckgo':
            results = self._search_with_duckduckgo(query, max_results=num_results)
        else: # google
            results = self._search_with_google(query, num_results=num_results)
        
        seer_cache.set(cache_key, results, ttl_seconds=604800) # Cache for 7 days
        return results

    def discover_marketplaces(self, niche: Optional[str] = None, interest: Optional[str] = None, num_per_query: int = 10) -> List[str]:
        self.found_domains.clear()
        # Add seed marketplaces to found_domains to avoid duplicates
        for url in self.SEED_MARKETPLACES:
            parsed = tldextract.extract(url)
            self.found_domains.add(f"{parsed.domain}.{parsed.suffix}")

        all_urls = list(self.SEED_MARKETPLACES)
        queries = list(self.GENERAL_SEARCH_QUERIES)
        if niche:
            queries.append(self.NICHE_SEARCH_QUERIES_TEMPLATE.format(niche=niche))
        if interest:
            queries.append(self.BEST_PRODUCTS_QUERIES_TEMPLATE.format(interest=interest))
            queries.append(self.QA_SITE_QUERIES_TEMPLATE.format(interest=interest))

        for query in queries:
            # Alternate between search engines
            google_results = self._perform_search(query, 'google', num_per_query)
            ddg_results = self._perform_search(query, 'duckduckgo', num_per_query)
            
            for url in google_results + ddg_results:
                if self._is_valid_and_not_excluded(url):
                    parsed = tldextract.extract(url)
                    domain = f"{parsed.domain}.{parsed.suffix}"
                    self.found_domains.add(domain)
                    all_urls.append(url)
            
            time.sleep(1) # Respectful delay between queries

        return list(dict.fromkeys(all_urls)) # Return unique URLs while preserving order