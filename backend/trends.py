import asyncio
import logging
from typing import List, Dict, Any, Optional
from urllib.parse import quote_plus
import argparse
from pprint import pprint
import random

from playwright.async_api import async_playwright, BrowserContext
from fake_useragent import UserAgent

from backend.cache import seer_cache, generate_cache_key

logging.basicConfig(level=logging.INFO, format='%(asctime)s - [%(levelname)s] - %(message)s')
logger = logging.getLogger(__name__)

SITE_CONFIGS: Dict[str, Dict[str, Any]] = {
    "Soovle": {
        "status": "enabled",
        "reason": "Provides a unique, multi-source view of top-level search suggestions.",
        "search_url_template": "https://soovle.com/suggest/{query}",
        "item_selector": ".sv a",
    },
    "QuestionDB": {
        "status": "enabled",
        "reason": "A valuable source for discovering the raw questions people ask about a topic.",
        "search_url_template": "https://questiondb.io/query/{query}",
        "item_selector": "table.results-table tr > td:first-child",
    },
}

class TrendScraper:
    """
    An aspect of Saga that divines wisdom from public keyword research tools, now powered by Playwright.
    """
    
    def __init__(self):
        self._browser = None
        self._playwright_instance = None
        try:
            self.ua = UserAgent()
        except Exception:
            self.ua = None

    def _get_user_agent(self) -> str:
        """Get a random user agent string."""
        fallback_agents = [
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        ]
        if self.ua:
            return self.ua.random
        return random.choice(fallback_agents)

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.cleanup()

    async def _get_browser(self):
        if self._browser and self._browser.is_connected():
            return self._browser
        logger.info("Summoning the Playwright browser spirit for the first time...")
        self._playwright_instance = await async_playwright().start()
        self._browser = await self._playwright_instance.chromium.launch(headless=True)
        return self._browser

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

    async def _create_stealth_context(self) -> BrowserContext:
        browser = await self._get_browser()
        context = await browser.new_context(
            user_agent=self._get_user_agent(),
            java_script_enabled=True,
            viewport={'width': 1920, 'height': 1080},
            locale='en-US'
        )
        return context

    async def _fetch_with_playwright(self, url: str, item_selector: str) -> List[str]:
        """Fetches content using Playwright and extracts items based on a selector."""
        cache_key = generate_cache_key("playwright_fetch", url=url, item_selector=item_selector)
        cached_results = seer_cache.get(cache_key)
        if cached_results:
            return cached_results

        results = []
        context = await self._create_stealth_context()
        try:
            page = await context.new_page()
            logger.info(f"Navigating to {url} with Playwright...")
            await page.goto(url, wait_until="domcontentloaded", timeout=60000)
            await page.wait_for_selector(item_selector, timeout=15000)
            elements = await page.query_selector_all(item_selector)
            for element in elements:
                text = await element.inner_text()
                if text:
                    results.append(text.strip())
            logger.info(f"Successfully extracted {len(results)} items from {url}.")
            seer_cache.set(cache_key, results, ttl_seconds=86400) # Cache for 24 hours
        except Exception as e:
            logger.error(f"Playwright failed to fetch or parse {url}: {e}")
        finally:
            await context.close()
        return results

    async def run_scraper_tasks(self, query: str) -> Dict[str, List[str]]:
        """Asynchronously runs all enabled scrapers for a given query."""
        tasks = []
        for site, config in SITE_CONFIGS.items():
            if config["status"] == "enabled":
                url = config["search_url_template"].format(query=quote_plus(query))
                task = self._fetch_with_playwright(url, config["item_selector"])
                tasks.append(asyncio.create_task(task, name=site))

        results = {}
        for task in asyncio.as_completed(tasks):
            site_name = task.get_name()
            try:
                scraped_data = await task
                results[site_name] = scraped_data
            except Exception as e:
                logger.error(f"Error processing site {site_name}: {e}")
                results[site_name] = []
        return results

async def main(query: str):
    async with TrendScraper() as scraper:
        all_results = await scraper.run_scraper_tasks(query)
        pprint(all_results)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Scrape trends from various sources.")
    parser.add_argument("query", type=str, help="The search query to use.")
    args = parser.parse_args()
    asyncio.run(main(args.query))