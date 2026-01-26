/**
 * Lab 1290: Web Browsing Tool for AI Agents
 *
 * CONCEPT:
 * Web browsing is a critical capability for AI agents that need to interact
 * with web applications. Using Playwright, agents can navigate, extract data,
 * fill forms, and verify page states autonomously.
 *
 * BULLET POINTS:
 * - Navigation: Go to URLs, handle redirects
 * - Extraction: Get text, attributes, screenshots
 * - Interaction: Click, type, select, scroll
 * - Observation: Describe page state for LLM
 * - Safety: Sandbox browsing, limit domains
 *
 * EXAMPLES:
 * - Agent that explores a website to understand its structure
 * - Agent that fills forms based on natural language instructions
 * - Agent that extracts data from web pages
 */

import { Page, Browser, chromium, BrowserContext } from 'playwright';

// ============================================
// 1. Browser Tool Types
// ============================================

interface BrowseAction {
  type: 'navigate' | 'click' | 'type' | 'scroll' | 'screenshot' | 'extract';
  params: Record<string, any>;
}

interface BrowseResult {
  success: boolean;
  data?: any;
  error?: string;
  screenshot?: string;
  pageState?: PageState;
}

interface PageState {
  url: string;
  title: string;
  visibleText: string;
  interactiveElements: ElementInfo[];
  forms: FormInfo[];
}

interface ElementInfo {
  tag: string;
  text: string;
  selector: string;
  attributes: Record<string, string>;
}

interface FormInfo {
  name: string;
  fields: { name: string; type: string; selector: string }[];
  submitButton?: string;
}

// ============================================
// 2. Web Browser Tool
// ============================================

class WebBrowserTool {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private allowedDomains: string[] = [];

  constructor(allowedDomains: string[] = []) {
    this.allowedDomains = allowedDomains;
  }

  // Initialize browser
  async initialize(): Promise<void> {
    this.browser = await chromium.launch({ headless: true });
    this.context = await this.browser.newContext({
      viewport: { width: 1280, height: 720 },
      userAgent: 'AI-Agent-Browser/1.0',
    });
    this.page = await this.context.newPage();
    console.log('🌐 Browser initialized');
  }

  // Close browser
  async close(): Promise<void> {
    await this.browser?.close();
    this.browser = null;
    this.context = null;
    this.page = null;
    console.log('🌐 Browser closed');
  }

  // Execute browse action
  async execute(action: BrowseAction): Promise<BrowseResult> {
    if (!this.page) {
      return { success: false, error: 'Browser not initialized' };
    }

    try {
      switch (action.type) {
        case 'navigate':
          return await this.navigate(action.params.url);
        case 'click':
          return await this.click(action.params.selector);
        case 'type':
          return await this.type(action.params.selector, action.params.text);
        case 'scroll':
          return await this.scroll(action.params.direction);
        case 'screenshot':
          return await this.screenshot();
        case 'extract':
          return await this.extract(action.params.selector);
        default:
          return { success: false, error: `Unknown action: ${action.type}` };
      }
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Navigate to URL
  private async navigate(url: string): Promise<BrowseResult> {
    // Check domain allowlist
    if (this.allowedDomains.length > 0) {
      const urlObj = new URL(url);
      if (!this.allowedDomains.some(d => urlObj.hostname.includes(d))) {
        return { success: false, error: `Domain not allowed: ${urlObj.hostname}` };
      }
    }

    await this.page!.goto(url, { waitUntil: 'domcontentloaded' });
    const pageState = await this.getPageState();

    console.log(`🌐 Navigated to: ${url}`);
    return { success: true, pageState };
  }

  // Click element
  private async click(selector: string): Promise<BrowseResult> {
    await this.page!.click(selector);
    await this.page!.waitForLoadState('domcontentloaded');

    console.log(`🖱️ Clicked: ${selector}`);
    return { success: true, pageState: await this.getPageState() };
  }

  // Type text
  private async type(selector: string, text: string): Promise<BrowseResult> {
    await this.page!.fill(selector, text);

    console.log(`⌨️ Typed in: ${selector}`);
    return { success: true };
  }

  // Scroll page
  private async scroll(direction: 'up' | 'down'): Promise<BrowseResult> {
    const delta = direction === 'down' ? 500 : -500;
    await this.page!.mouse.wheel(0, delta);

    console.log(`📜 Scrolled ${direction}`);
    return { success: true, pageState: await this.getPageState() };
  }

  // Take screenshot
  private async screenshot(): Promise<BrowseResult> {
    const buffer = await this.page!.screenshot({ type: 'png' });
    const base64 = buffer.toString('base64');

    console.log('📸 Screenshot taken');
    return { success: true, screenshot: base64 };
  }

  // Extract content
  private async extract(selector?: string): Promise<BrowseResult> {
    let text: string;

    if (selector) {
      text = await this.page!.locator(selector).textContent() || '';
    } else {
      text = await this.page!.locator('body').textContent() || '';
    }

    return { success: true, data: { text: text.trim() } };
  }

  // Get current page state for LLM
  async getPageState(): Promise<PageState> {
    const page = this.page!;

    // Get basic info
    const url = page.url();
    const title = await page.title();

    // Get visible text (truncated)
    const visibleText = await page.evaluate(() => {
      return document.body.innerText.substring(0, 2000);
    });

    // Get interactive elements
    const interactiveElements = await page.evaluate(() => {
      const elements: ElementInfo[] = [];
      const selectors = 'a, button, input, select, textarea, [role="button"]';

      document.querySelectorAll(selectors).forEach((el, i) => {
        if (i < 20) { // Limit to 20 elements
          const htmlEl = el as HTMLElement;
          elements.push({
            tag: el.tagName.toLowerCase(),
            text: htmlEl.innerText?.substring(0, 50) || '',
            selector: el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}:nth-of-type(${i + 1})`,
            attributes: {
              id: el.id || '',
              class: el.className || '',
              type: el.getAttribute('type') || '',
              href: el.getAttribute('href') || '',
            },
          });
        }
      });

      return elements;
    });

    // Get forms
    const forms = await page.evaluate(() => {
      const formInfos: FormInfo[] = [];

      document.querySelectorAll('form').forEach((form, i) => {
        const fields: { name: string; type: string; selector: string }[] = [];

        form.querySelectorAll('input, select, textarea').forEach((field) => {
          const name = field.getAttribute('name') || field.id || '';
          fields.push({
            name,
            type: field.getAttribute('type') || field.tagName.toLowerCase(),
            selector: name ? `[name="${name}"]` : `#${field.id}`,
          });
        });

        const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');

        formInfos.push({
          name: form.getAttribute('name') || `form-${i}`,
          fields,
          submitButton: submitBtn ? (submitBtn.id ? `#${submitBtn.id}` : 'button[type="submit"]') : undefined,
        });
      });

      return formInfos;
    });

    return { url, title, visibleText, interactiveElements, forms };
  }

  // Describe page for LLM
  async describePage(): Promise<string> {
    const state = await this.getPageState();

    let description = `Current Page: ${state.title}\nURL: ${state.url}\n\n`;

    description += `Interactive Elements:\n`;
    state.interactiveElements.forEach((el, i) => {
      description += `${i + 1}. [${el.tag}] "${el.text}" - selector: ${el.selector}\n`;
    });

    if (state.forms.length > 0) {
      description += `\nForms:\n`;
      state.forms.forEach((form, i) => {
        description += `${i + 1}. ${form.name}: ${form.fields.map(f => f.name).join(', ')}\n`;
      });
    }

    description += `\nPage Content Preview:\n${state.visibleText.substring(0, 500)}...`;

    return description;
  }
}

// ============================================
// 3. Example Usage
// ============================================

async function exampleWebBrowsing() {
  const browser = new WebBrowserTool(['example.com', 'playwright.dev']);

  try {
    await browser.initialize();

    // Navigate
    await browser.execute({
      type: 'navigate',
      params: { url: 'https://playwright.dev' },
    });

    // Describe page for LLM
    const description = await browser.describePage();
    console.log('\n📄 Page Description for LLM:');
    console.log(description);

    // Take screenshot
    await browser.execute({ type: 'screenshot', params: {} });

  } finally {
    await browser.close();
  }
}

/**
 * EXERCISE:
 * 1. Add support for handling popups and dialogs
 * 2. Implement cookie and session management
 * 3. Add network request interception
 * 4. Create a browsing history for context
 * 5. Implement safe mode with action confirmation
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you make web browsing safe for AI agents?
 * A1: Use domain allowlists, sandbox the browser, limit
 *     actions per session, require confirmation for
 *     sensitive actions, and log all activities.
 *
 * Q2: How do you describe a page to an LLM?
 * A2: Extract key elements (buttons, links, forms),
 *     provide visible text summary, list interactive
 *     elements with selectors, and include page title/URL.
 */

/**
 * LEARNING:
 * - Playwright enables programmatic web browsing
 * - Page state description helps LLM understand context
 * - Domain allowlists prevent unauthorized access
 * - Screenshots provide visual context
 *
 * ONE LINER:
 * "Web browsing tool: Give your AI agent eyes and hands."
 */

export { WebBrowserTool, BrowseAction, BrowseResult, PageState };
