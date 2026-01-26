/**
 * Lab 1179: EC2 Setup for Test Infrastructure
 *
 * CONCEPT:
 * Amazon EC2 (Elastic Compute Cloud) provides scalable virtual servers.
 * For test automation, EC2 instances can run test agents, browsers,
 * and test infrastructure with full control over the environment.
 *
 * BULLET POINTS:
 * - Instance types: Choose CPU/memory for test workloads
 * - AMIs: Pre-configured images with browsers and tools
 * - Security groups: Control network access to test servers
 * - Auto Scaling: Scale test runners based on demand
 * - Spot instances: Cost-effective for test workloads
 *
 * EXAMPLES:
 * - Launch EC2 instance with Playwright pre-installed
 * - Create custom AMI for test environment
 * - Set up auto-scaling test grid
 */

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// ============================================
// 1. EC2 Instance Types for Testing
// ============================================

interface EC2InstanceConfig {
  instanceType: string;
  amiId: string;
  keyName: string;
  securityGroupIds: string[];
  subnetId?: string;
  iamInstanceProfile?: string;
  userData?: string;
  tags: Record<string, string>;
}

interface EC2Instance {
  instanceId: string;
  publicIp?: string;
  privateIp: string;
  state: 'pending' | 'running' | 'stopping' | 'stopped' | 'terminated';
  launchTime: Date;
}

// Recommended instance types for test automation
const TEST_INSTANCE_TYPES = {
  // Light testing (unit tests, API tests)
  light: 't3.medium',    // 2 vCPU, 4 GB RAM

  // Standard testing (UI tests, single browser)
  standard: 't3.large',  // 2 vCPU, 8 GB RAM

  // Heavy testing (parallel browsers, video recording)
  heavy: 'c5.xlarge',    // 4 vCPU, 8 GB RAM

  // Parallel testing (multiple browser instances)
  parallel: 'c5.2xlarge', // 8 vCPU, 16 GB RAM
};

// ============================================
// 2. EC2 Manager for Test Infrastructure
// ============================================

class EC2TestManager {
  private region: string;
  private instances: Map<string, EC2Instance> = new Map();

  constructor(region: string = 'us-east-1') {
    this.region = region;
  }

  // Launch EC2 instance for testing
  async launchInstance(config: EC2InstanceConfig): Promise<EC2Instance> {
    const tagsJson = Object.entries(config.tags)
      .map(([key, value]) => `{Key=${key},Value=${value}}`)
      .join(',');

    const userDataBase64 = config.userData
      ? Buffer.from(config.userData).toString('base64')
      : '';

    const command = `aws ec2 run-instances \
      --region ${this.region} \
      --image-id ${config.amiId} \
      --instance-type ${config.instanceType} \
      --key-name ${config.keyName} \
      --security-group-ids ${config.securityGroupIds.join(' ')} \
      ${config.subnetId ? `--subnet-id ${config.subnetId}` : ''} \
      ${config.iamInstanceProfile ? `--iam-instance-profile Name=${config.iamInstanceProfile}` : ''} \
      ${userDataBase64 ? `--user-data ${userDataBase64}` : ''} \
      --tag-specifications 'ResourceType=instance,Tags=[${tagsJson}]' \
      --output json`;

    try {
      const { stdout } = await execAsync(command);
      const result = JSON.parse(stdout);
      const instanceData = result.Instances[0];

      const instance: EC2Instance = {
        instanceId: instanceData.InstanceId,
        privateIp: instanceData.PrivateIpAddress,
        state: 'pending',
        launchTime: new Date(),
      };

      this.instances.set(instance.instanceId, instance);
      console.log(`🚀 Launched EC2 instance: ${instance.instanceId}`);

      return instance;
    } catch (error: any) {
      throw new Error(`Failed to launch EC2 instance: ${error.message}`);
    }
  }

  // Wait for instance to be running
  async waitForRunning(instanceId: string, timeoutSeconds: number = 300): Promise<EC2Instance> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutSeconds * 1000) {
      const instance = await this.describeInstance(instanceId);

      if (instance.state === 'running' && instance.publicIp) {
        this.instances.set(instanceId, instance);
        console.log(`✅ Instance ${instanceId} is running at ${instance.publicIp}`);
        return instance;
      }

      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    throw new Error(`Timeout waiting for instance ${instanceId} to be running`);
  }

  // Describe instance
  async describeInstance(instanceId: string): Promise<EC2Instance> {
    const command = `aws ec2 describe-instances \
      --region ${this.region} \
      --instance-ids ${instanceId} \
      --output json`;

    const { stdout } = await execAsync(command);
    const result = JSON.parse(stdout);
    const instanceData = result.Reservations[0]?.Instances[0];

    if (!instanceData) {
      throw new Error(`Instance ${instanceId} not found`);
    }

    return {
      instanceId: instanceData.InstanceId,
      publicIp: instanceData.PublicIpAddress,
      privateIp: instanceData.PrivateIpAddress,
      state: instanceData.State.Name,
      launchTime: new Date(instanceData.LaunchTime),
    };
  }

  // Terminate instance
  async terminateInstance(instanceId: string): Promise<void> {
    const command = `aws ec2 terminate-instances \
      --region ${this.region} \
      --instance-ids ${instanceId}`;

    await execAsync(command);
    this.instances.delete(instanceId);
    console.log(`🗑️ Terminated instance: ${instanceId}`);
  }

  // Terminate all managed instances
  async terminateAll(): Promise<void> {
    for (const instanceId of this.instances.keys()) {
      await this.terminateInstance(instanceId);
    }
  }
}

// ============================================
// 3. User Data Script for Test Environment
// ============================================

function createTestRunnerUserData(options: {
  nodeVersion?: string;
  playwrightVersion?: string;
  testRepoUrl?: string;
}): string {
  const nodeVersion = options.nodeVersion || '18';
  const playwrightVersion = options.playwrightVersion || 'latest';

  return `#!/bin/bash
set -e

# Update system
yum update -y

# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_${nodeVersion}.x | bash -
yum install -y nodejs

# Install Chrome dependencies
yum install -y \
  alsa-lib \
  atk \
  cups-libs \
  gtk3 \
  libXcomposite \
  libXcursor \
  libXdamage \
  libXext \
  libXi \
  libXrandr \
  libXScrnSaver \
  libXtst \
  pango \
  xorg-x11-fonts-100dpi \
  xorg-x11-fonts-75dpi \
  xorg-x11-fonts-cyrillic \
  xorg-x11-fonts-misc \
  xorg-x11-fonts-Type1 \
  xorg-x11-utils

# Install Playwright
npm install -g playwright@${playwrightVersion}
npx playwright install --with-deps chromium

# Clone test repository if provided
${options.testRepoUrl ? `
cd /home/ec2-user
git clone ${options.testRepoUrl} tests
cd tests
npm install
` : ''}

# Signal that setup is complete
touch /tmp/setup-complete

echo "Test runner setup complete!"
`;
}

// ============================================
// 4. AMI Builder for Test Environment
// ============================================

class TestAMIBuilder {
  private ec2Manager: EC2TestManager;

  constructor(region: string = 'us-east-1') {
    this.ec2Manager = new EC2TestManager(region);
  }

  // Create AMI from running instance
  async createAMI(
    instanceId: string,
    name: string,
    description: string
  ): Promise<string> {
    const command = `aws ec2 create-image \
      --instance-id ${instanceId} \
      --name "${name}" \
      --description "${description}" \
      --no-reboot \
      --output json`;

    const { stdout } = await execAsync(command);
    const result = JSON.parse(stdout);
    const amiId = result.ImageId;

    console.log(`📸 Creating AMI: ${amiId}`);
    return amiId;
  }

  // Wait for AMI to be available
  async waitForAMI(amiId: string, timeoutSeconds: number = 600): Promise<void> {
    const command = `aws ec2 wait image-available --image-ids ${amiId}`;

    try {
      await execAsync(command);
      console.log(`✅ AMI ${amiId} is available`);
    } catch (error) {
      throw new Error(`Timeout waiting for AMI ${amiId}`);
    }
  }

  // Build test runner AMI
  async buildTestRunnerAMI(baseAmiId: string, keyName: string): Promise<string> {
    // Launch instance with user data
    const instance = await this.ec2Manager.launchInstance({
      instanceType: TEST_INSTANCE_TYPES.standard,
      amiId: baseAmiId,
      keyName,
      securityGroupIds: ['sg-default'],
      userData: createTestRunnerUserData({
        nodeVersion: '18',
        playwrightVersion: 'latest',
      }),
      tags: {
        Name: 'test-runner-ami-builder',
        Purpose: 'AMI-Build',
      },
    });

    // Wait for instance to be running
    await this.ec2Manager.waitForRunning(instance.instanceId);

    // Wait for setup to complete (check for /tmp/setup-complete)
    console.log('⏳ Waiting for setup to complete...');
    await new Promise(resolve => setTimeout(resolve, 300000)); // 5 minutes

    // Create AMI
    const amiId = await this.createAMI(
      instance.instanceId,
      `playwright-test-runner-${Date.now()}`,
      'Playwright test runner with Chrome and Node.js'
    );

    // Wait for AMI
    await this.waitForAMI(amiId);

    // Terminate builder instance
    await this.ec2Manager.terminateInstance(instance.instanceId);

    return amiId;
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function setupTestInfrastructure() {
  const ec2Manager = new EC2TestManager('us-east-1');

  try {
    // Launch test runner instance
    const instance = await ec2Manager.launchInstance({
      instanceType: TEST_INSTANCE_TYPES.heavy,
      amiId: 'ami-0123456789abcdef0', // Your test runner AMI
      keyName: 'test-automation-key',
      securityGroupIds: ['sg-0123456789abcdef0'],
      tags: {
        Name: 'playwright-test-runner',
        Environment: 'test',
        Project: 'automation',
      },
    });

    // Wait for instance to be ready
    const runningInstance = await ec2Manager.waitForRunning(instance.instanceId);

    console.log(`Test runner available at: ${runningInstance.publicIp}`);

    // Run tests (SSH or SSM)
    // ...

    // Cleanup
    await ec2Manager.terminateInstance(instance.instanceId);
  } catch (error) {
    console.error('Failed to set up test infrastructure:', error);
    await ec2Manager.terminateAll();
  }
}

/**
 * EXERCISE:
 * 1. Create a custom AMI with Playwright pre-installed
 * 2. Set up auto-scaling group for test runners
 * 3. Configure security groups for test traffic
 * 4. Implement spot instance support for cost savings
 * 5. Create CloudFormation template for test infrastructure
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What instance type should you use for Playwright tests?
 * A1: t3.large (2 vCPU, 8GB RAM) for single browser tests.
 *     c5.xlarge (4 vCPU, 8GB RAM) for parallel tests with video.
 *     Use compute-optimized (c5) for CPU-intensive test workloads.
 *
 * Q2: How do you reduce EC2 costs for test automation?
 * A2: Use spot instances (up to 90% savings), auto-scaling to
 *     scale down when not testing, and reserved instances for
 *     baseline capacity.
 */

/**
 * LEARNING:
 * - Choose instance types based on test workload requirements
 * - Create custom AMIs with pre-installed test tools
 * - Use user data scripts for instance initialization
 * - Implement auto-scaling for dynamic test capacity
 *
 * ONE LINER:
 * "EC2 for testing: Scalable compute for scalable tests."
 */

export { EC2TestManager, TestAMIBuilder, createTestRunnerUserData, TEST_INSTANCE_TYPES };
