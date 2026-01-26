/**
 * Lab 1034: Visual Regression Testing Basics with AI
 *
 * CONCEPT:
 * Visual regression testing catches unintended UI changes by comparing
 * screenshots. Traditional pixel-by-pixel comparison creates noise from
 * minor differences. AI-powered visual testing uses ML to detect meaningful
 * changes and ignore insignificant ones.
 *
 * BULLET POINTS:
 * - Screenshot capture: Full page, element, viewport
 * - Baseline management: Store reference images
 * - Diff algorithms: Pixel, perceptual, AI-based
 * - Threshold configuration: How much difference is acceptable
 * - Region masking: Ignore dynamic content areas
 *
 * EXAMPLES:
 * - Compare page layouts across releases
 * - Detect CSS regressions
 * - Verify responsive designs
 */

import { test, expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

// ============================================
// 1. Basic Screenshot Comparison
// ============================================

test.describe('Visual Regression Testing', () => {
  test('page should match baseline screenshot', async ({ page }) => {
    await page.goto('https://example.com');

    // Built-in Playwright visual comparison
    await expect(page).toHaveScreenshot('homepage.png', {
      maxDiffPixels: 100,  // Allow up to 100 pixels difference
    });
  });

  test('component should match baseline', async ({ page }) => {
    await page.goto('https://example.com');

    const header = page.locator('header');
    await expect(header).toHaveScreenshot('header.png', {
      threshold: 0.2,  // 20% color difference threshold per pixel
    });
  });

  test('should handle dynamic content with masks', async ({ page }) => {
    await page.goto('https://example.com');

    await expect(page).toHaveScreenshot('page-with-masks.png', {
      mask: [
        page.locator('.timestamp'),
        page.locator('.dynamic-ad'),
        page.locator('.user-avatar'),
      ],
    });
  });
});

// ============================================
// 2. Custom Visual Comparison Framework
// ============================================

interface ComparisonResult {
  match: boolean;
  diffPercentage: number;
  diffPixels: number;
  diffImage?: Buffer;
}

interface VisualTestConfig {
  baselineDir: string;
  diffDir: string;
  threshold: number;
  updateBaselines: boolean;
}

class VisualTester {
  private config: VisualTestConfig;

  constructor(config: Partial<VisualTestConfig> = {}) {
    this.config = {
      baselineDir: config.baselineDir || './visual-baselines',
      diffDir: config.diffDir || './visual-diffs',
      threshold: config.threshold || 0.1,
      updateBaselines: config.updateBaselines || false,
    };

    // Ensure directories exist
    [this.config.baselineDir, this.config.diffDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  async captureScreenshot(page: Page, name: string): Promise<Buffer> {
    const screenshot = await page.screenshot({
      fullPage: true,
      type: 'png',
    });
    return screenshot;
  }

  async captureElement(page: Page, selector: string, name: string): Promise<Buffer> {
    const element = page.locator(selector);
    const screenshot = await element.screenshot({ type: 'png' });
    return screenshot;
  }

  getBaselinePath(name: string): string {
    return path.join(this.config.baselineDir, `${name}.png`);
  }

  async compare(current: Buffer, name: string): Promise<ComparisonResult> {
    const baselinePath = this.getBaselinePath(name);

    // If no baseline exists, create it
    if (!fs.existsSync(baselinePath)) {
      fs.writeFileSync(baselinePath, current);
      console.log(`📸 Created baseline: ${name}`);
      return { match: true, diffPercentage: 0, diffPixels: 0 };
    }

    // Update baselines if configured
    if (this.config.updateBaselines) {
      fs.writeFileSync(baselinePath, current);
      console.log(`📸 Updated baseline: ${name}`);
      return { match: true, diffPercentage: 0, diffPixels: 0 };
    }

    const baseline = fs.readFileSync(baselinePath);

    // Simple hash comparison (for exact match)
    const baselineHash = crypto.createHash('md5').update(baseline).digest('hex');
    const currentHash = crypto.createHash('md5').update(current).digest('hex');

    if (baselineHash === currentHash) {
      return { match: true, diffPercentage: 0, diffPixels: 0 };
    }

    // For real comparison, use pixelmatch or similar library
    // This is a simplified example
    const diffPercentage = this.calculateDiff(baseline, current);
    const match = diffPercentage <= this.config.threshold;

    if (!match) {
      // Save diff image
      const diffPath = path.join(this.config.diffDir, `${name}-diff.png`);
      fs.writeFileSync(diffPath, current);
      console.log(`❌ Visual diff saved: ${diffPath}`);
    }

    return {
      match,
      diffPercentage,
      diffPixels: Math.round(diffPercentage * 1000000),
    };
  }

  private calculateDiff(baseline: Buffer, current: Buffer): number {
    // Simplified diff calculation
    // In production, use pixelmatch or resemble.js
    if (baseline.length !== current.length) {
      return 1.0; // 100% different if sizes don't match
    }

    let diffPixels = 0;
    for (let i = 0; i < baseline.length; i++) {
      if (baseline[i] !== current[i]) {
        diffPixels++;
      }
    }

    return diffPixels / baseline.length;
  }
}

// ============================================
// 3. AI-Powered Visual Comparison
// ============================================

interface AIVisualAnalysis {
  significant: boolean;
  confidence: number;
  changes: Array<{
    type: 'layout' | 'color' | 'content' | 'font';
    description: string;
    severity: 'low' | 'medium' | 'high';
  }>;
}

class AIVisualAnalyzer {
  async analyzeChanges(
    baseline: Buffer,
    current: Buffer,
    context: string
  ): Promise<AIVisualAnalysis> {
    // In production, send images to an AI vision model (GPT-4V, Claude)
    // This is a simplified mock

    const prompt = `Compare these two screenshots and identify:
1. Are there significant visual differences?
2. What type of changes occurred?
3. Are these changes likely intentional or bugs?

Context: ${context}`;

    // Mock AI response
    return {
      significant: false,
      confidence: 0.85,
      changes: [],
    };
  }
}

// ============================================
// 4. Using Visual Testing in Tests
// ============================================

test.describe('Custom Visual Tests', () => {
  const visualTester = new VisualTester({
    threshold: 0.05,
    updateBaselines: process.env.UPDATE_BASELINES === 'true',
  });

  test('homepage visual check', async ({ page }) => {
    await page.goto('https://example.com');

    const screenshot = await visualTester.captureScreenshot(page, 'homepage');
    const result = await visualTester.compare(screenshot, 'homepage');

    expect(result.match).toBe(true);
    expect(result.diffPercentage).toBeLessThan(0.05);
  });
});

/**
 * EXERCISE:
 * 1. Set up visual testing for your application's key pages
 * 2. Configure appropriate thresholds for each component
 * 3. Add masks for dynamic content (ads, timestamps)
 * 4. Integrate visual tests into CI/CD pipeline
 * 5. Implement AI analysis for change detection
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle dynamic content in visual tests?
 * A1: Use masks to exclude dynamic areas, or use CSS to hide
 *     timestamps/avatars during screenshot capture.
 *
 * Q2: What's the difference between pixel and perceptual diff?
 * A2: Pixel diff compares exact pixel values. Perceptual diff
 *     considers how humans perceive differences (color similarity).
 */

/**
 * LEARNING:
 * - Playwright has built-in visual comparison
 * - Thresholds prevent flaky tests from minor differences
 * - Masks handle dynamic content gracefully
 * - AI can detect meaningful vs insignificant changes
 *
 * ONE LINER:
 * "Visual testing: A picture is worth a thousand assertions."
 */

export { VisualTester, AIVisualAnalyzer, ComparisonResult };
