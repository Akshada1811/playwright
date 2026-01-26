/**
 * Lab 1180: AWS S3 Integration for Test Automation
 *
 * CONCEPT:
 * Amazon S3 (Simple Storage Service) is commonly used in test automation
 * for storing test artifacts, screenshots, reports, and test data.
 * This lab covers S3 integration patterns for Playwright tests.
 *
 * BULLET POINTS:
 * - S3 bucket operations (upload, download, list)
 * - Test artifact storage
 * - Screenshot and video storage
 * - Test data management
 * - Presigned URLs for secure access
 *
 * EXAMPLES:
 * - Upload test reports to S3
 * - Store screenshots for visual regression
 * - Manage test data files
 */

// ============================================
// 1. S3 Client Configuration
// ============================================

/*
AWS SDK Installation:
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
*/

interface S3Config {
  region: string;
  bucket: string;
  prefix: string;
  credentials?: {
    accessKeyId: string;
    secretAccessKey: string;
  };
}

const DEFAULT_S3_CONFIG: S3Config = {
  region: 'us-east-1',
  bucket: 'test-automation-artifacts',
  prefix: 'playwright-tests/',
};

// ============================================
// 2. S3 Test Helper
// ============================================

class S3TestHelper {
  private config: S3Config;

  constructor(config: S3Config = DEFAULT_S3_CONFIG) {
    this.config = config;
  }

  // Upload file to S3
  async uploadFile(
    localPath: string,
    s3Key: string,
    contentType?: string
  ): Promise<string> {
    const fullKey = `${this.config.prefix}${s3Key}`;

    console.log(`📤 Uploading to S3: ${fullKey}`);

    // Mock implementation - in real code use AWS SDK
    /*
    const command = new PutObjectCommand({
      Bucket: this.config.bucket,
      Key: fullKey,
      Body: fs.createReadStream(localPath),
      ContentType: contentType,
    });
    await s3Client.send(command);
    */

    const url = `https://${this.config.bucket}.s3.${this.config.region}.amazonaws.com/${fullKey}`;
    console.log(`   ✅ Uploaded: ${url}`);

    return url;
  }

  // Download file from S3
  async downloadFile(s3Key: string, localPath: string): Promise<void> {
    const fullKey = `${this.config.prefix}${s3Key}`;

    console.log(`📥 Downloading from S3: ${fullKey}`);

    // Mock implementation
    /*
    const command = new GetObjectCommand({
      Bucket: this.config.bucket,
      Key: fullKey,
    });
    const response = await s3Client.send(command);
    const writeStream = fs.createWriteStream(localPath);
    response.Body.pipe(writeStream);
    */

    console.log(`   ✅ Downloaded to: ${localPath}`);
  }

  // List files in S3
  async listFiles(prefix?: string): Promise<string[]> {
    const fullPrefix = `${this.config.prefix}${prefix || ''}`;

    console.log(`📋 Listing S3 files: ${fullPrefix}`);

    // Mock implementation
    const files = [
      'screenshots/test1.png',
      'screenshots/test2.png',
      'reports/report.html',
      'videos/test.webm',
    ];

    console.log(`   Found ${files.length} files`);
    return files;
  }

  // Delete file from S3
  async deleteFile(s3Key: string): Promise<void> {
    const fullKey = `${this.config.prefix}${s3Key}`;

    console.log(`🗑️ Deleting from S3: ${fullKey}`);

    // Mock implementation
    /*
    const command = new DeleteObjectCommand({
      Bucket: this.config.bucket,
      Key: fullKey,
    });
    await s3Client.send(command);
    */

    console.log(`   ✅ Deleted`);
  }

  // Generate presigned URL
  async getPresignedUrl(s3Key: string, expiresIn: number = 3600): Promise<string> {
    const fullKey = `${this.config.prefix}${s3Key}`;

    // Mock implementation
    /*
    const command = new GetObjectCommand({
      Bucket: this.config.bucket,
      Key: fullKey,
    });
    const url = await getSignedUrl(s3Client, command, { expiresIn });
    */

    const url = `https://${this.config.bucket}.s3.${this.config.region}.amazonaws.com/${fullKey}?X-Amz-Expires=${expiresIn}`;
    return url;
  }
}

// ============================================
// 3. Test Artifact Manager
// ============================================

interface TestArtifact {
  type: 'screenshot' | 'video' | 'report' | 'trace' | 'log';
  testName: string;
  timestamp: Date;
  localPath: string;
  s3Url?: string;
}

class TestArtifactManager {
  private s3Helper: S3TestHelper;
  private artifacts: TestArtifact[] = [];
  private runId: string;

  constructor(s3Config?: S3Config) {
    this.s3Helper = new S3TestHelper(s3Config);
    this.runId = new Date().toISOString().replace(/[:.]/g, '-');
  }

  // Add artifact
  addArtifact(artifact: Omit<TestArtifact, 's3Url'>): void {
    this.artifacts.push({ ...artifact, s3Url: undefined });
  }

  // Upload all artifacts
  async uploadAll(): Promise<void> {
    console.log(`\n📦 Uploading ${this.artifacts.length} artifacts...`);

    for (const artifact of this.artifacts) {
      const s3Key = `${this.runId}/${artifact.type}/${artifact.testName}`;
      artifact.s3Url = await this.s3Helper.uploadFile(artifact.localPath, s3Key);
    }

    console.log(`✅ All artifacts uploaded`);
  }

  // Generate artifact report
  generateReport(): string {
    let report = '\n📊 TEST ARTIFACTS REPORT\n';
    report += '='.repeat(50) + '\n';
    report += `Run ID: ${this.runId}\n\n`;

    const byType = new Map<string, TestArtifact[]>();
    for (const artifact of this.artifacts) {
      const list = byType.get(artifact.type) || [];
      list.push(artifact);
      byType.set(artifact.type, list);
    }

    for (const [type, artifacts] of byType) {
      report += `${type.toUpperCase()} (${artifacts.length}):\n`;
      for (const artifact of artifacts) {
        report += `  - ${artifact.testName}\n`;
        if (artifact.s3Url) {
          report += `    ${artifact.s3Url}\n`;
        }
      }
      report += '\n';
    }

    return report;
  }
}

// ============================================
// 4. Playwright S3 Reporter
// ============================================

/*
Custom Playwright reporter that uploads artifacts to S3:

// playwright.config.ts
export default defineConfig({
  reporter: [
    ['./s3-reporter.ts', { bucket: 'my-bucket', region: 'us-east-1' }],
  ],
});

// s3-reporter.ts
class S3Reporter implements Reporter {
  private artifactManager: TestArtifactManager;

  constructor(options: S3Config) {
    this.artifactManager = new TestArtifactManager(options);
  }

  onTestEnd(test: TestCase, result: TestResult) {
    for (const attachment of result.attachments) {
      this.artifactManager.addArtifact({
        type: attachment.name as any,
        testName: test.title,
        timestamp: new Date(),
        localPath: attachment.path!,
      });
    }
  }

  async onEnd() {
    await this.artifactManager.uploadAll();
    console.log(this.artifactManager.generateReport());
  }
}
*/

// ============================================
// 5. Example Usage
// ============================================

function exampleS3Integration(): void {
  console.log('='.repeat(50));
  console.log('☁️ AWS S3 INTEGRATION FOR TESTING');
  console.log('='.repeat(50));

  // S3 operations
  console.log('\n1️⃣ S3 Operations:\n');
  const s3Helper = new S3TestHelper();
  s3Helper.uploadFile('./screenshots/test.png', 'screenshots/test.png');
  s3Helper.listFiles('screenshots/');

  // Artifact management
  console.log('\n2️⃣ Artifact Management:\n');
  const manager = new TestArtifactManager();
  manager.addArtifact({
    type: 'screenshot',
    testName: 'login-test',
    timestamp: new Date(),
    localPath: './screenshots/login.png',
  });
  manager.addArtifact({
    type: 'report',
    testName: 'test-suite',
    timestamp: new Date(),
    localPath: './reports/index.html',
  });
  console.log(manager.generateReport());
}

// Run example
exampleS3Integration();

/**
 * EXERCISE:
 * 1. Set up S3 bucket for test artifacts
 * 2. Configure AWS credentials
 * 3. Upload screenshots after test failures
 * 4. Create presigned URLs for sharing
 * 5. Implement artifact cleanup policy
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle large file uploads?
 * A1: Use multipart upload for files > 5MB.
 *     AWS SDK handles this automatically with Upload class.
 *
 * Q2: How do you secure test artifacts?
 * A2: Use private buckets with presigned URLs for access.
 *     Set appropriate IAM policies and bucket policies.
 */

/**
 * LEARNING:
 * - S3 is ideal for storing test artifacts
 * - Use presigned URLs for secure, temporary access
 * - Organize artifacts by run ID and type
 * - Implement lifecycle policies for cleanup
 *
 * ONE LINER:
 * "S3: Your test artifacts' home in the cloud."
 */

export { S3TestHelper, TestArtifactManager, DEFAULT_S3_CONFIG };
