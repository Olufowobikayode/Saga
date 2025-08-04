import asyncio
import logging
import re
import random
from typing import List, Dict, Any, Optional
from urllib.parse import urlparse, quote_plus
import hashlib

from bs4 import BeautifulSoup
from playwright.async_api import async_playwright, BrowserContext
from fake_useragent import UserAgent

# Simple cache implementation
class SimpleCache:
    def __init__(self):
        self._cache = {}
    
    def get(self, key):
        return self._cache.get(key)
    
    def set(self, key, value, ttl_seconds=None):
        self._cache[key] = value

# Initialize cache
seer_cache = SimpleCache()

def generate_cache_key(operation: str, **kwargs) -> str:
    """Generate a cache key from operation and parameters""" 
    key_string = f"{operation}_{str(sorted(kwargs.items()))}"
    return hashlib.md5(key_string.encode()).hexdigest()

ECOMMERCE_SITE_CONFIGS: Dict[str, Dict[str, Any]] = {
    "amazon": {
        "status": "enabled",
        "base_url_template": "https://www.amazon.{domain}/s?k={query}",
        "domains": ["com", "co.uk", "de", "fr", "es", "it", "ca", "in", "jp"],
        "product_item_selector": "div[data-component-type='s-search-result']",
        "product_title_selector": "h2 a.a-link-normal",
        "product_link_attr": "href",
        "product_price_selector": "span.a-price-whole",
        "product_price_fraction_selector": "span.a-price-fraction",
        "product_rating_selector": "i.a-icon-star-small span.a-icon-alt"
    },
    "ebay": {
        "status": "enabled",
        "base_url_template": "https://www.ebay.{domain}/sch/i.html?_nkw={query}",
        "domains": ["com"],
        "product_item_selector": "li.s-item",
        "product_title_selector": ".s-item__title",
        "product_link_attr": "href",
        "product_price_selector": ".s-item__price",
        "product_sales_history_selector": ".s-item__hotness"
    },
    "aliexpress": {
        "status": "enabled",
        "base_url_template": "https://www.aliexpress.com/wholesale?SearchText={query}",
        "domains": ["com"],
        "product_item_selector": "div[data-pl='product-item']",
        "product_title_selector": "h3",
        "product_link_selector": "a",
        "product_price_selector": "div[class*='price-sale']",
        "product_sales_history_selector": "span[class*='trade--trade']"
    },
    "alibaba": {
        "status": "enabled",
        "base_url_template": "https://www.alibaba.com/trade/search?SearchText={query}",
        "domains": ["com"],
        "product_item_selector": "div.fy23-search-card",
        "product_title_selector": "h2.search-card-e-title",
        "product_link_selector": "a.search-card-e-title",
        "product_price_selector": "div.search-card-e-price-main",
        "product_min_order_selector": "div.search-card-e-moq-val"
    },
    "jumia": {
        "status": "enabled",
        "base_url_template": "https://www.jumia.{domain}/catalog/?q={query}",
        "domains": ["com.ng", "co.ke", "com.gh", "ci", "sn", "com.eg"],
        "product_item_selector": "article.prd",
        "product_title_selector": "h3.name",
        "product_link_selector": "a.core",
        "product_price_selector": "div.prc",
        "product_rating_selector": "div.stars"
    },
    "takealot": {
        "status": "enabled",
        "base_url_template": "https://www.takealot.com/all?qsearch={query}",
        "domains": ["com"],
        "product_item_selector": "div.product-card",
        "product_title_selector": "h4.product-title",
        "product_link_selector": "a.product-anchor",
        "product_price_selector": "span.price",
        "product_rating_selector": "span.rating-value"
    }
}

# Regex constants for parsing
PRICE_REGEX = re.compile(r'[^\\d.]')
RATING_REGEX = re.compile(r'(\\d[\\d,.]*)')
WIDTH_REGEX = re.compile(r'width:\\s*(\\d+)%')
SALES_REGEX = re.compile(r'(\\d[\\d,.]*)')
BLOCKED_RESOURCES_REGEX = re.compile(r"(\\.png$)|(\\.jpg$)|(google-analytics\\.com)|(googletagmanager\\.com)")

class GlobalMarketplaceOracle:
    """
    Saga's Seer of global commerce, now with expanded knowledge of global and African marketplaces.
    """
    _playwright_instance = None
    _browser = None

    def __init__(self):
        try:
            self.ua = UserAgent()
        except Exception:
            self.ua = None

    async def __aenter__(self):
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.cleanup()

    async def cleanup(self):
        """Properly cleanup browser and playwright resources"""
        if self._browser:
            try:
                await self._browser.close()
            except Exception as e:
                logger.warning(f"Error closing browser: {e}")
            finally:
                self._browser = None
                
        if self._playwright_instance:
            try:
                await self._playwright_instance.stop()
            except Exception as e:
                logger.warning(f"Error stopping playwright: {e}")
            finally:
                self._playwright_instance = None

    async def _get_browser(self):
        if self._browser and self._browser.is_connected():
            return self._browser
        logger.info("Summoning the Playwright browser spirit for the first time...")
        self._playwright_instance = await async_playwright().start()
        self._browser = await self._playwright_instance.chromium.launch(headless=True)
        return self._browser

    async def _create_stealth_context(self) -> BrowserContext:
        browser = await self._get_browser()
        context = await browser.new_context(
            user_agent=self.ua.random if self.ua else "Mozilla/5.0",
            java_script_enabled=True,
            viewport={'width': 1920, 'height': 1080},
            locale='en-US'
        )
        return context

    async def _fetch_with_playwright(self, url: str) -> Optional[str]:
        cache_key = generate_cache_key("marketplace_fetch", url=url)
        cached_content = seer_cache.get(cache_key)
        if cached_content:
            return cached_content

        context = await self._create_stealth_context()
        try:
            page = await context.new_page()
            await page.route("**/*", lambda route: route.abort() if BLOCKED_RESOURCES_REGEX.search(route.request.url) else route.continue_())
            await page.goto(url, wait_until="domcontentloaded", timeout=60000)
            content = await page.content()
            seer_cache.set(cache_key, content, ttl_seconds=3600) # Cache for 1 hour
            return content
        except Exception as e:
            logger.error(f"Playwright failed to fetch {url}: {e}")
            return None
        finally:
            await context.close()

    def _parse_product_data(self, element: Any, config: Dict) -> Dict:
        # ... (implementation for parsing product data based on selectors)
        return {}

    async def run_marketplace_divination(
        self,
        product_query: str,
        marketplace_domain: str,
        max_products: int = 10,
        target_country_code: Optional[str] = None
    ) -> Dict:
        """Core divination logic for marketplace scraping"""
        target_config = None
        identified_marketplace = "N/A"
        
        for key, config in ECOMMERCE_SITE_CONFIGS.items():
            if key in marketplace_domain:
                target_config, identified_marketplace = config, key
                break
                
        if not target_config: 
            return {"products": [], "identified_marketplace": "Unknown Realm"}
            
        # Construct URL
        domain_to_use = target_config.get("domains", ["com"])[0]
        query_param = quote_plus(product_query)
        url = target_config["base_url_template"].format(query=query_param, domain=domain_to_use)
        
        # Validate URL
        try:
            parsed_url = urlparse(url)
            if not parsed_url.scheme or not parsed_url.netloc:
                logger.error(f"Invalid URL constructed: {url}")
                return {"products": [], "identified_marketplace": identified_marketplace}
        except Exception as e:
            logger.error(f"URL validation failed: {e}")
            return {"products": [], "identified_marketplace": identified_marketplace}
            
        # Fetch and parse content
        html_content = await self._fetch_with_playwright(url)
        if not html_content:
            return {"products": [], "identified_marketplace": identified_marketplace}

        soup = BeautifulSoup(html_content, 'lxml')
        product_elements = soup.select(target_config["product_item_selector"])[:max_products]
        all_products = []

        for el in product_elements:
            product_data = self._parse_product_data(el, target_config)
            if product_data:
                all_products.append(product_data)

        return {"products": all_products, "identified_marketplace": identified_marketplace}