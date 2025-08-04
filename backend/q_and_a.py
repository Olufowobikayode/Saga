import asyncio
import logging
from typing import List, Dict, Any, Optional
from urllib.parse import quote_plus
import re

from playwright.async_api import async_playwright, BrowserContext
from fake_useragent import UserAgent

from backend.cache import seer_cache, generate_cache_key

logging.basicConfig(level=logging.INFO, format='%(asctime)s - [%(levelname)s] - %(message)s')
logger = logging.getLogger(__name__)

SITE_CONFIGS: Dict[str, Dict[str, Any]] = {
    "Quora": {
        "status": "enabled",
        "search_url_template": "https://www.quora.com/search?q={query}",
        "item_selector": ".question .question_link",
        "reason": "A primary forum for questions and explanations."
    },
    "Reddit": {
        "status": "enabled",
        "search_url_template": "https://www.reddit.com/search/?q={query}&type=comment",
        "item_selector": "[data-testid='comment']",
        "reason": "Community discussions and insights."
    },
    "Stack Overflow": {
        "status": "enabled",
        "search_url_template": "https://stackoverflow.com/search?q={query}",
        "item_selector": ".question-summary .summary h3 a",
        "reason": "Direct insight into software problems and feature requests."
    },
    "GitHub Issues": {
        "status": "enabled",
        "search_url_template": "https://github.com/search?q={query}&type=issues",
        "item_selector": ".issue-list-item .markdown-title a",
        "reason": "Direct insight into software problems and feature requests."
    },
    "Medium": {
        "status": "enabled",
        "search_url_template": "https://medium.com/search?q={query}",
        "item_selector": "article h2",
        "reason": "Offers insights and articles on various topics."
    }
}

class CommunitySaga:
    _browser = None
    _playwright_instance = None

    def __init__(self):
        try:
            self.ua = UserAgent()
        except Exception:
            self.ua = None

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.cleanup()

    async def _get_browser(self):
        if self._browser and self._browser.is_connected():
            return self._browser
        logger.info("Summoning the Playwright browser spirit for community insights...")
        self._playwright_instance = await async_playwright().start()
        self._browser = await self._playwright_instance.chromium.launch(headless=True)
        return self._browser

    async def cleanup(self):
        if self._browser:
            await self._browser.close()
            self._browser = None
        if self._playwright_instance:
            await self._playwright_instance.stop()
            self._playwright_instance = None

    async def _create_stealth_context(self) -> BrowserContext:
        browser = await self._get_browser()
        user_agent = self.ua.random if self.ua else "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36"
        
        context = await browser.new_context(
            user_agent=user_agent,
            java_script_enabled=True,
            viewport={'width': 1280, 'height': 800},
            locale='en-US'
        )
        return context

    async def _fetch_with_playwright(self, url: str, item_selector: str) -> List[str]:
        cache_key = generate_cache_key("community_fetch", url=url, item_selector=item_selector)
        cached_results = seer_cache.get(cache_key)
        if cached_results:
            return cached_results

        results = []
        context = await self._create_stealth_context()
        try:
            page = await context.new_page()
            await page.goto(url, wait_until="domcontentloaded", timeout=60000)
            await page.wait_for_selector(item_selector, timeout=15000)
            elements = await page.query_selector_all(item_selector)
            for element in elements:
                text = await element.inner_text()
                if text:
                    results.append(text.strip())
            seer_cache.set(cache_key, results, ttl_seconds=86400)
        except Exception as e:
            logger.error(f"Playwright failed for {url}: {e}")
        finally:
            await context.close()
        return results

    async def divine_community_questions(self, query: str) -> Dict[str, List[str]]:
        tasks = []
        for site, config in SITE_CONFIGS.items():
            if config["status"] == "enabled":
                url = config["search_url_template"].format(query=quote_plus(query))
                task = asyncio.create_task(self._fetch_with_playwright(url, config["item_selector"]), name=site)
                tasks.append(task)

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