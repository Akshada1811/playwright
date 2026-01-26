/**
 * Lab 1220: Video Recording for Test Debugging
 *
 * CONCEPT:
 * Video recording captures test execution for debugging failures.
 * Both Playwright and cloud grids support automatic video recording.
 * Videos are invaluable for understanding what went wrong.
 *
 * BULLET POINTS:
 * - Playwright video recording
 * - Cloud grid video features
 * - Video retention strategies
 * - Storage optimization
 * - CI/CD integration
 *
 * EXAMPLES:
 * - Record on failure only
 * - Upload videos to S3
 * - Attach videos to reports
 */

import { test, BrowserContext } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

// ============================================
// 1. Playwright Video Configuration
// ============================================

const PLAYWRIGHT_VIDEO_CONFIG = `
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  use: {
    // Video recording options
    video: 'on-first-retry',  // 'off' | 'on' | 'retain-on-failure' | 'on-first-retry'

    // Video settings
    video: {
      mode: 'retain-on-failure',
      size: { width: 1280, height: 720 },
    },
  },

  // Output directory for videos
  outputDir: './test-results',
});
`;

// ============================================
// 2. Video Recording Manager
// ============================================

interface VideoConfig {
  mode: 'off' | 'on' | 'retain-on-failure' | 'on-first-retry';
  size: { width: number; height: number };
  outputDir: string;
}

class VideoRecordingManager {
  private config: VideoConfig;

  constructor(config: Partial<VideoConfig> = {}) {
    this.config = {
      mode: config.mode || 'retain-on-failure',
      size: config.size || { width: 1280, height: 720 },
      outputDir: config.outputDir || './test-results',
    };
  }

  // Get Playwright video options
  getPlaywrightOptions(): object {
    return {
      video: {
        mode: this.config.mode,
        size: this.config.size,
      },
    };
  }

  // Get video path for a test
  getVideoPath(testName: string): string {
    const sanitizedName = testName.replace(/[^a-zA-Z0-9]/g, '-');
    return path.join(this.config.outputDir, `${sanitizedName}.webm`);
  }

  // Save video from context
  async saveVideo(context: BrowserContext, testName: string): Promise<string | null> {
    const pages = context.pages();
    if (pages.length === 0) return null;

    const video = pages[0].video();
    if (!video) return null;

    const videoPath = this.getVideoPath(testName);
    await video.saveAs(videoPath);

    console.log(`📹 Video saved: ${videoPath}`);
    return videoPath;
  }

  // Delete video (for passed tests)
  deleteVideo(videoPath: string): void {
    if (fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
      console.log(`🗑️ Video deleted: ${videoPath}`);
    }
  }

  // Get video size
  getVideoSize(videoPath: string): number {
    if (!fs.existsSync(videoPath)) return 0;
    const stats = fs.statSync(videoPath);
    return stats.size;
  }
}

// ============================================
// 3. Cloud Grid Video Settings
// ============================================

const CLOUD_VIDEO_SETTINGS = {
  browserstack: {
    capability: 'browserstack.video',
    default: true,
    formats: ['mp4'],
    retention: '30 days',
  },
  saucelabs: {
    capability: 'recordVideo',
    default: true,
    formats: ['mp4'],
    retention: '30 days',
  },
  lambdatest: {
    capability: 'video',
    default: true,
    formats: ['mp4'],
    retention: '60 days',
  },
};

// ============================================
// 4. Video Upload to S3
// ============================================

const VIDEO_UPLOAD_EXAMPLE = `
// Upload video to S3 after test failure
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import * as fs from 'fs';

async function uploadVideoToS3(videoPath: string, testName: string): Promise<string> {
  const s3 = new S3Client({ region: 'us-east-1' });

  const key = \`test-videos/\${Date.now()}-\${testName}.webm\`;

  await s3.send(new PutObjectCommand({
    Bucket: 'test-artifacts-bucket',
    Key: key,
    Body: fs.readFileSync(videoPath),
    ContentType: 'video/webm',
  }));

  return \`https://test-artifacts-bucket.s3.amazonaws.com/\${key}\`;
}
`;

// ============================================
// 5. Example Usage
// ============================================

function exampleVideoRecording(): void {
  console.log('='.repeat(50));
  console.log('📹 VIDEO RECORDING FOR DEBUGGING');
  console.log('='.repeat(50));

  // Video modes
  console.log('\n1️⃣ Playwright Video Modes:\n');
  console.log("   'off'               - No recording");
  console.log("   'on'                - Always record");
  console.log("   'retain-on-failure' - Keep only failed");
  console.log("   'on-first-retry'    - Record retries");

  // Configuration
  console.log('\n2️⃣ Configuration:\n');
  const manager = new VideoRecordingManager();
  console.log(`   Mode: ${manager['config'].mode}`);
  console.log(`   Size: ${manager['config'].size.width}x${manager['config'].size.height}`);

  // Cloud grids
  console.log('\n3️⃣ Cloud Grid Video:\n');
  Object.entries(CLOUD_VIDEO_SETTINGS).forEach(([provider, settings]) => {
    console.log(`   ${provider}: ${settings.capability} = ${settings.default}`);
  });

  // Best practices
  console.log('\n4️⃣ Best Practices:\n');
  console.log('   • Use retain-on-failure to save storage');
  console.log('   • Upload to S3 for long-term storage');
  console.log('   • Attach video links to test reports');
  console.log('   • Use 720p for balance of quality/size');
}

// Run example
exampleVideoRecording();

/**
 * EXERCISE:
 * 1. Configure video recording
 * 2. Run tests with video on
 * 3. Review failed test videos
 * 4. Upload videos to cloud storage
 * 5. Attach videos to reports
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you record videos?
 * A1: Use 'retain-on-failure' for CI to save storage.
 *     Use 'on' during debugging sessions.
 *     Use 'off' for performance-critical runs.
 *
 * Q2: How do you reduce video storage costs?
 * A2: Use retain-on-failure mode.
 *     Set retention policies (delete after 30 days).
 *     Use lower resolution (720p vs 1080p).
 *     Compress videos before archiving.
 */

/**
 * LEARNING:
 * - Video recording helps debug failures
 * - Use retain-on-failure for efficiency
 * - Cloud grids include video by default
 * - Upload to S3 for long-term storage
 *
 * ONE LINER:
 * "Video recording: See exactly what went wrong."
 */

export { VideoRecordingManager, CLOUD_VIDEO_SETTINGS, PLAYWRIGHT_VIDEO_CONFIG };
