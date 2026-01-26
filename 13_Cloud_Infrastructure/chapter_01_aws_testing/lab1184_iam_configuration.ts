/**
 * Lab 1184: AWS IAM Configuration for Test Automation
 *
 * CONCEPT:
 * AWS Identity and Access Management (IAM) controls access to AWS resources.
 * Proper IAM configuration is essential for secure test automation,
 * following the principle of least privilege.
 *
 * BULLET POINTS:
 * - IAM roles for test automation
 * - Least privilege policies
 * - Cross-account access
 * - Temporary credentials
 * - Service-linked roles
 *
 * EXAMPLES:
 * - CI/CD pipeline IAM roles
 * - Test environment access
 * - Secure credential management
 */

// ============================================
// 1. IAM Policy Templates
// ============================================

interface IAMPolicy {
  name: string;
  description: string;
  policy: {
    Version: string;
    Statement: PolicyStatement[];
  };
}

interface PolicyStatement {
  Sid?: string;
  Effect: 'Allow' | 'Deny';
  Action: string | string[];
  Resource: string | string[];
  Condition?: Record<string, any>;
}

// Test automation IAM policies
const IAM_POLICIES: Record<string, IAMPolicy> = {
  // S3 access for test artifacts
  testArtifactsS3: {
    name: 'TestAutomationS3Access',
    description: 'Access to S3 for test artifacts',
    policy: {
      Version: '2012-10-17',
      Statement: [
        {
          Sid: 'ListBucket',
          Effect: 'Allow',
          Action: ['s3:ListBucket'],
          Resource: 'arn:aws:s3:::test-automation-artifacts',
        },
        {
          Sid: 'ReadWriteObjects',
          Effect: 'Allow',
          Action: ['s3:GetObject', 's3:PutObject', 's3:DeleteObject'],
          Resource: 'arn:aws:s3:::test-automation-artifacts/*',
        },
      ],
    },
  },

  // DynamoDB access for test data
  testDataDynamoDB: {
    name: 'TestAutomationDynamoDBAccess',
    description: 'Access to DynamoDB for test data',
    policy: {
      Version: '2012-10-17',
      Statement: [
        {
          Sid: 'DynamoDBAccess',
          Effect: 'Allow',
          Action: [
            'dynamodb:GetItem',
            'dynamodb:PutItem',
            'dynamodb:DeleteItem',
            'dynamodb:Query',
            'dynamodb:Scan',
            'dynamodb:BatchWriteItem',
          ],
          Resource: 'arn:aws:dynamodb:*:*:table/test-automation-*',
        },
      ],
    },
  },

  // CloudWatch Logs access
  testLogsCloudWatch: {
    name: 'TestAutomationCloudWatchAccess',
    description: 'Access to CloudWatch for test logs',
    policy: {
      Version: '2012-10-17',
      Statement: [
        {
          Sid: 'CloudWatchLogs',
          Effect: 'Allow',
          Action: [
            'logs:CreateLogGroup',
            'logs:CreateLogStream',
            'logs:PutLogEvents',
            'logs:DescribeLogStreams',
          ],
          Resource: 'arn:aws:logs:*:*:log-group:/test-automation/*',
        },
        {
          Sid: 'CloudWatchMetrics',
          Effect: 'Allow',
          Action: ['cloudwatch:PutMetricData'],
          Resource: '*',
          Condition: {
            StringEquals: {
              'cloudwatch:namespace': 'TestAutomation',
            },
          },
        },
      ],
    },
  },

  // Lambda invocation for test helpers
  testLambdaInvoke: {
    name: 'TestAutomationLambdaInvoke',
    description: 'Invoke Lambda functions for test helpers',
    policy: {
      Version: '2012-10-17',
      Statement: [
        {
          Sid: 'InvokeLambda',
          Effect: 'Allow',
          Action: ['lambda:InvokeFunction'],
          Resource: 'arn:aws:lambda:*:*:function:test-*',
        },
      ],
    },
  },
};

// ============================================
// 2. IAM Role Configuration
// ============================================

interface IAMRole {
  name: string;
  description: string;
  trustPolicy: {
    Version: string;
    Statement: PolicyStatement[];
  };
  policies: string[];
}

const IAM_ROLES: Record<string, IAMRole> = {
  // CI/CD pipeline role
  cicdPipeline: {
    name: 'TestAutomationCICDRole',
    description: 'Role for CI/CD pipeline test execution',
    trustPolicy: {
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Action: ['sts:AssumeRole'],
          Resource: '*',
          // Trust GitHub Actions OIDC
          Condition: {
            StringEquals: {
              'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
            },
            StringLike: {
              'token.actions.githubusercontent.com:sub': 'repo:myorg/myrepo:*',
            },
          },
        },
      ],
    },
    policies: [
      'TestAutomationS3Access',
      'TestAutomationDynamoDBAccess',
      'TestAutomationCloudWatchAccess',
    ],
  },

  // Local development role
  localDev: {
    name: 'TestAutomationLocalDevRole',
    description: 'Role for local development testing',
    trustPolicy: {
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Action: ['sts:AssumeRole'],
          Resource: '*',
        },
      ],
    },
    policies: [
      'TestAutomationS3Access',
      'TestAutomationDynamoDBAccess',
    ],
  },
};

// ============================================
// 3. Credential Management
// ============================================

interface AWSCredentials {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken?: string;
  expiration?: Date;
}

class CredentialManager {
  // Get credentials from environment
  static fromEnvironment(): AWSCredentials | null {
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    const sessionToken = process.env.AWS_SESSION_TOKEN;

    if (!accessKeyId || !secretAccessKey) {
      console.log('⚠️ AWS credentials not found in environment');
      return null;
    }

    return { accessKeyId, secretAccessKey, sessionToken };
  }

  // Assume role for temporary credentials
  static async assumeRole(roleArn: string, sessionName: string): Promise<AWSCredentials> {
    console.log(`🔐 Assuming role: ${roleArn}`);

    // Mock implementation
    /*
    const command = new AssumeRoleCommand({
      RoleArn: roleArn,
      RoleSessionName: sessionName,
      DurationSeconds: 3600,
    });
    const response = await stsClient.send(command);
    return {
      accessKeyId: response.Credentials!.AccessKeyId!,
      secretAccessKey: response.Credentials!.SecretAccessKey!,
      sessionToken: response.Credentials!.SessionToken,
      expiration: response.Credentials!.Expiration,
    };
    */

    // Mock response
    return {
      accessKeyId: 'ASIA...',
      secretAccessKey: 'mock-secret',
      sessionToken: 'mock-token',
      expiration: new Date(Date.now() + 3600000),
    };
  }

  // Validate credentials
  static async validateCredentials(credentials: AWSCredentials): Promise<boolean> {
    console.log('🔍 Validating AWS credentials...');

    // Mock implementation - call STS GetCallerIdentity
    /*
    const command = new GetCallerIdentityCommand({});
    const response = await stsClient.send(command);
    console.log(`   Account: ${response.Account}`);
    console.log(`   ARN: ${response.Arn}`);
    */

    console.log('   ✅ Credentials valid');
    return true;
  }
}

// ============================================
// 4. Security Best Practices
// ============================================

const IAM_BEST_PRACTICES = {
  leastPrivilege: [
    'Grant only permissions needed for specific tasks',
    'Use resource-level permissions when possible',
    'Avoid wildcard (*) in actions and resources',
    'Regularly review and remove unused permissions',
  ],
  credentialSecurity: [
    'Never commit credentials to source control',
    'Use IAM roles instead of long-term access keys',
    'Rotate credentials regularly',
    'Use temporary credentials (STS) when possible',
  ],
  cicdSecurity: [
    'Use OIDC for GitHub Actions (no stored secrets)',
    'Scope roles to specific repositories',
    'Use separate roles for different environments',
    'Enable CloudTrail for audit logging',
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function exampleIAMConfiguration(): void {
  console.log('='.repeat(50));
  console.log('🔐 AWS IAM CONFIGURATION');
  console.log('='.repeat(50));

  // Policies
  console.log('\n1️⃣ IAM Policies:\n');
  Object.entries(IAM_POLICIES).forEach(([key, policy]) => {
    console.log(`   ${policy.name}`);
    console.log(`     ${policy.description}`);
  });

  // Roles
  console.log('\n2️⃣ IAM Roles:\n');
  Object.entries(IAM_ROLES).forEach(([key, role]) => {
    console.log(`   ${role.name}`);
    console.log(`     Policies: ${role.policies.join(', ')}`);
  });

  // Best practices
  console.log('\n3️⃣ Security Best Practices:\n');
  console.log('   Least Privilege:');
  IAM_BEST_PRACTICES.leastPrivilege.slice(0, 2).forEach(practice => {
    console.log(`     • ${practice}`);
  });

  // Credential check
  console.log('\n4️⃣ Credential Check:\n');
  const creds = CredentialManager.fromEnvironment();
  if (creds) {
    CredentialManager.validateCredentials(creds);
  }
}

// Run example
exampleIAMConfiguration();

/**
 * EXERCISE:
 * 1. Create IAM policy for your test automation
 * 2. Set up IAM role for CI/CD pipeline
 * 3. Configure OIDC for GitHub Actions
 * 4. Implement credential rotation
 * 5. Enable CloudTrail for audit logging
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you avoid storing AWS credentials in CI/CD?
 * A1: Use OIDC (OpenID Connect) to allow GitHub Actions
 *     to assume IAM roles without stored secrets.
 *
 * Q2: How do you handle cross-account access?
 * A2: Create IAM role in target account with trust policy
 *     allowing source account to assume it.
 */

/**
 * LEARNING:
 * - Follow least privilege principle
 * - Use IAM roles over access keys
 * - OIDC eliminates stored secrets in CI/CD
 * - Regular audits ensure security
 *
 * ONE LINER:
 * "IAM: The gatekeeper to your cloud kingdom."
 */

export { IAM_POLICIES, IAM_ROLES, CredentialManager, IAM_BEST_PRACTICES };
