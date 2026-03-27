import pytest
from playwright.sync_api import sync_playwright

def test_app_loads():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.goto("http://localhost:3000")

        # Check title
        assert "My Google AI Studio App" in page.title()

        # Take screenshot
        page.screenshot(path="final_verification.png", full_page=True)

        browser.close()
