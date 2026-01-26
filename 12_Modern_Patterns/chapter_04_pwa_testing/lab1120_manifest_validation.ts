/**
 * Lab 1120: Web App Manifest Validation
 *
 * CONCEPT:
 * The Web App Manifest defines how your PWA appears when installed.
 * Validation ensures all required fields are present, icons are correct,
 * and the app meets installability criteria.
 *
 * BULLET POINTS:
 * - Required fields
 * - Icon requirements
 * - Display modes
 * - Theme colors
 * - Installability criteria
 *
 * EXAMPLES:
 * - Manifest validator
 * - Icon checker
 * - Installability test
 */

// ============================================
// 1. Manifest Schema
// ============================================

interface ManifestIcon {
  src: string;
  sizes: string;
  type?: string;
  purpose?: 'any' | 'maskable' | 'monochrome';
}

interface WebAppManifest {
  name: string;
  short_name?: string;
  description?: string;
  start_url: string;
  display: 'fullscreen' | 'standalone' | 'minimal-ui' | 'browser';
  background_color?: string;
  theme_color?: string;
  icons: ManifestIcon[];
  orientation?: 'any' | 'portrait' | 'landscape';
  scope?: string;
  lang?: string;
  dir?: 'ltr' | 'rtl' | 'auto';
  categories?: string[];
  screenshots?: ManifestIcon[];
}

// ============================================
// 2. Manifest Validator
// ============================================

interface ValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

interface ValidationResult {
  valid: boolean;
  installable: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

class ManifestValidator {
  validate(manifest: Partial<WebAppManifest>): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationError[] = [];

    // Required fields
    if (!manifest.name) {
      errors.push({ field: 'name', message: 'name is required', severity: 'error' });
    }

    if (!manifest.start_url) {
      errors.push({ field: 'start_url', message: 'start_url is required', severity: 'error' });
    }

    if (!manifest.display) {
      errors.push({ field: 'display', message: 'display is required', severity: 'error' });
    }

    if (!manifest.icons || manifest.icons.length === 0) {
      errors.push({ field: 'icons', message: 'At least one icon is required', severity: 'error' });
    }

    // Recommended fields
    if (!manifest.short_name) {
      warnings.push({ field: 'short_name', message: 'short_name is recommended', severity: 'warning' });
    }

    if (!manifest.description) {
      warnings.push({ field: 'description', message: 'description is recommended', severity: 'warning' });
    }

    if (!manifest.theme_color) {
      warnings.push({ field: 'theme_color', message: 'theme_color is recommended', severity: 'warning' });
    }

    if (!manifest.background_color) {
      warnings.push({ field: 'background_color', message: 'background_color is recommended', severity: 'warning' });
    }

    // Validate icons
    if (manifest.icons) {
      const iconErrors = this.validateIcons(manifest.icons);
      errors.push(...iconErrors.filter(e => e.severity === 'error'));
      warnings.push(...iconErrors.filter(e => e.severity === 'warning'));
    }

    // Validate colors
    if (manifest.theme_color && !this.isValidColor(manifest.theme_color)) {
      errors.push({ field: 'theme_color', message: 'Invalid color format', severity: 'error' });
    }

    if (manifest.background_color && !this.isValidColor(manifest.background_color)) {
      errors.push({ field: 'background_color', message: 'Invalid color format', severity: 'error' });
    }

    // Check installability
    const installable = this.checkInstallability(manifest, errors);

    return {
      valid: errors.length === 0,
      installable,
      errors,
      warnings,
    };
  }

  private validateIcons(icons: ManifestIcon[]): ValidationError[] {
    const errors: ValidationError[] = [];

    // Check for required sizes
    const sizes = icons.map(i => i.sizes);
    const has192 = sizes.some(s => s.includes('192'));
    const has512 = sizes.some(s => s.includes('512'));

    if (!has192) {
      errors.push({
        field: 'icons',
        message: '192x192 icon is required for installability',
        severity: 'error',
      });
    }

    if (!has512) {
      errors.push({
        field: 'icons',
        message: '512x512 icon is required for splash screen',
        severity: 'error',
      });
    }

    // Check for maskable icon
    const hasMaskable = icons.some(i => i.purpose?.includes('maskable'));
    if (!hasMaskable) {
      errors.push({
        field: 'icons',
        message: 'Maskable icon is recommended for adaptive icons',
        severity: 'warning',
      });
    }

    // Validate icon sources
    icons.forEach((icon, index) => {
      if (!icon.src) {
        errors.push({
          field: `icons[${index}].src`,
          message: 'Icon src is required',
          severity: 'error',
        });
      }

      if (!icon.sizes) {
        errors.push({
          field: `icons[${index}].sizes`,
          message: 'Icon sizes is required',
          severity: 'error',
        });
      }
    });

    return errors;
  }

  private isValidColor(color: string): boolean {
    // Check hex color
    if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(color)) {
      return true;
    }
    // Check rgb/rgba
    if (/^rgba?\([\d\s,%.]+\)$/.test(color)) {
      return true;
    }
    // Check named colors (simplified)
    const namedColors = ['white', 'black', 'red', 'blue', 'green', 'transparent'];
    return namedColors.includes(color.toLowerCase());
  }

  private checkInstallability(manifest: Partial<WebAppManifest>, errors: ValidationError[]): boolean {
    // Chrome installability criteria
    const hasName = !!manifest.name;
    const hasStartUrl = !!manifest.start_url;
    const hasDisplay = manifest.display === 'standalone' || manifest.display === 'fullscreen';
    const has192Icon = manifest.icons?.some(i => i.sizes.includes('192'));
    const noErrors = errors.filter(e => e.severity === 'error').length === 0;

    return hasName && hasStartUrl && hasDisplay && has192Icon && noErrors;
  }
}

// ============================================
// 3. Manifest Fetcher
// ============================================

class ManifestFetcher {
  async fetchFromPage(page: { evaluate: (fn: () => Promise<unknown>) => Promise<unknown> }): Promise<WebAppManifest | null> {
    return page.evaluate(async () => {
      const link = document.querySelector('link[rel="manifest"]');
      if (!link) return null;

      const href = link.getAttribute('href');
      if (!href) return null;

      try {
        const response = await fetch(href);
        return response.json();
      } catch {
        return null;
      }
    }) as Promise<WebAppManifest | null>;
  }

  async fetchFromUrl(url: string): Promise<WebAppManifest | null> {
    try {
      const response = await fetch(url);
      return response.json();
    } catch {
      return null;
    }
  }
}

// ============================================
// 4. Example Manifests
// ============================================

const VALID_MANIFEST: WebAppManifest = {
  name: 'My PWA App',
  short_name: 'MyPWA',
  description: 'A progressive web application',
  start_url: '/',
  display: 'standalone',
  background_color: '#ffffff',
  theme_color: '#3f51b5',
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icons/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

const INVALID_MANIFEST: Partial<WebAppManifest> = {
  name: 'Incomplete App',
  // Missing start_url, display, icons
};

// ============================================
// 5. Example Usage
// ============================================

function exampleManifestValidation(): void {
  console.log('='.repeat(60));
  console.log('📋 MANIFEST VALIDATION');
  console.log('='.repeat(60));

  const validator = new ManifestValidator();

  // 1. Validate valid manifest
  console.log('\n1️⃣ Valid Manifest:\n');
  const validResult = validator.validate(VALID_MANIFEST);
  console.log(`   Valid: ${validResult.valid}`);
  console.log(`   Installable: ${validResult.installable}`);
  console.log(`   Errors: ${validResult.errors.length}`);
  console.log(`   Warnings: ${validResult.warnings.length}`);

  // 2. Validate invalid manifest
  console.log('\n2️⃣ Invalid Manifest:\n');
  const invalidResult = validator.validate(INVALID_MANIFEST);
  console.log(`   Valid: ${invalidResult.valid}`);
  console.log(`   Installable: ${invalidResult.installable}`);
  console.log(`   Errors: ${invalidResult.errors.length}`);
  invalidResult.errors.slice(0, 3).forEach(e => {
    console.log(`     - ${e.field}: ${e.message}`);
  });

  // 3. Required fields
  console.log('\n3️⃣ Required Fields:\n');
  const required = ['name', 'start_url', 'display', 'icons'];
  required.forEach(f => console.log(`   - ${f}`));

  // 4. Icon requirements
  console.log('\n4️⃣ Icon Requirements:\n');
  console.log('   - 192x192 (required for install)');
  console.log('   - 512x512 (required for splash)');
  console.log('   - Maskable (recommended)');

  // 5. Display modes
  console.log('\n5️⃣ Display Modes:\n');
  const modes = ['fullscreen', 'standalone', 'minimal-ui', 'browser'];
  modes.forEach(m => console.log(`   - ${m}`));
}

// Run example
exampleManifestValidation();

/**
 * EXERCISE:
 * 1. Validate your PWA manifest
 * 2. Check icon requirements
 * 3. Test installability criteria
 * 4. Verify color formats
 * 5. Test manifest fetching
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What makes a PWA installable?
 * A1: Valid manifest with name, start_url,
 *     display (standalone/fullscreen), 192x192
 *     icon, and HTTPS. Service worker required.
 *
 * Q2: Why are maskable icons important?
 * A2: Maskable icons adapt to different shapes
 *     on Android (circles, squares, etc.).
 *     Without them, icons may be cropped poorly.
 */

/**
 * LEARNING:
 * - Validate all required fields
 * - Include proper icon sizes
 * - Use valid color formats
 * - Test installability criteria
 *
 * ONE LINER:
 * "A valid manifest is the first step to an installable PWA."
 */

export { ManifestValidator, ManifestFetcher, VALID_MANIFEST };
