/**
 * Lab 1212: Terraform CI/CD Integration
 *
 * CONCEPT:
 * Integrating Terraform with CI/CD pipelines automates infrastructure
 * deployment. This includes plan on PR, apply on merge, and proper
 * state management with locking.
 *
 * BULLET POINTS:
 * - GitHub Actions workflow
 * - Plan on pull request
 * - Apply on merge
 * - OIDC authentication
 * - State locking in CI
 *
 * EXAMPLES:
 * - GitHub Actions Terraform workflow
 * - Azure DevOps pipeline
 * - GitLab CI configuration
 */

// ============================================
// 1. GitHub Actions Workflow
// ============================================

const GITHUB_ACTIONS_TERRAFORM = `
# .github/workflows/terraform.yml
name: Terraform

on:
  push:
    branches: [main]
    paths: ['terraform/**']
  pull_request:
    branches: [main]
    paths: ['terraform/**']

permissions:
  id-token: write
  contents: read
  pull-requests: write

env:
  TF_VERSION: "1.6.0"
  WORKING_DIR: "./terraform"

jobs:
  terraform-plan:
    name: Terraform Plan
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Configure AWS Credentials (OIDC)
        uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789:role/github-actions-terraform
          aws-region: us-east-1

      - name: Setup Terraform
        uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: \${{ env.TF_VERSION }}

      - name: Terraform Format
        id: fmt
        run: terraform fmt -check -recursive
        working-directory: \${{ env.WORKING_DIR }}
        continue-on-error: true

      - name: Terraform Init
        id: init
        run: terraform init
        working-directory: \${{ env.WORKING_DIR }}

      - name: Terraform Validate
        id: validate
        run: terraform validate -no-color
        working-directory: \${{ env.WORKING_DIR }}

      - name: Terraform Plan
        id: plan
        run: terraform plan -no-color -out=tfplan
        working-directory: \${{ env.WORKING_DIR }}
        continue-on-error: true

      - name: Comment PR
        uses: actions/github-script@v7
        if: github.event_name == 'pull_request'
        with:
          script: |
            const output = \`#### Terraform Format 🖌 \\\`\${{ steps.fmt.outcome }}\\\`
            #### Terraform Init ⚙️ \\\`\${{ steps.init.outcome }}\\\`
            #### Terraform Validate 🤖 \\\`\${{ steps.validate.outcome }}\\\`
            #### Terraform Plan 📖 \\\`\${{ steps.plan.outcome }}\\\`
            \`;
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: output
            })

      - name: Upload Plan
        uses: actions/upload-artifact@v4
        with:
          name: tfplan
          path: \${{ env.WORKING_DIR }}/tfplan

  terraform-apply:
    name: Terraform Apply
    runs-on: ubuntu-latest
    needs: terraform-plan
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    environment: production
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Configure AWS Credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789:role/github-actions-terraform
          aws-region: us-east-1

      - name: Setup Terraform
        uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: \${{ env.TF_VERSION }}

      - name: Terraform Init
        run: terraform init
        working-directory: \${{ env.WORKING_DIR }}

      - name: Download Plan
        uses: actions/download-artifact@v4
        with:
          name: tfplan
          path: \${{ env.WORKING_DIR }}

      - name: Terraform Apply
        run: terraform apply -auto-approve tfplan
        working-directory: \${{ env.WORKING_DIR }}
`;

// ============================================
// 2. OIDC Configuration for AWS
// ============================================

const OIDC_TERRAFORM = `
# IAM role for GitHub Actions OIDC
resource "aws_iam_openid_connect_provider" "github" {
  url             = "https://token.actions.githubusercontent.com"
  client_id_list  = ["sts.amazonaws.com"]
  thumbprint_list = ["6938fd4d98bab03faadb97b34396831e3780aea1"]
}

resource "aws_iam_role" "github_actions" {
  name = "github-actions-terraform"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Principal = {
        Federated = aws_iam_openid_connect_provider.github.arn
      }
      Action = "sts:AssumeRoleWithWebIdentity"
      Condition = {
        StringEquals = {
          "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
        }
        StringLike = {
          "token.actions.githubusercontent.com:sub" = "repo:org/repo:*"
        }
      }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "github_actions" {
  role       = aws_iam_role.github_actions.name
  policy_arn = "arn:aws:iam::aws:policy/AdministratorAccess"
}
`;

// ============================================
// 3. CI Manager
// ============================================

class TerraformCIManager {
  // Generate plan command for CI
  planCommand(workspace?: string): string {
    const ws = workspace ? `terraform workspace select ${workspace} && ` : '';
    return `${ws}terraform plan -no-color -out=tfplan`;
  }

  // Generate apply command for CI
  applyCommand(): string {
    return 'terraform apply -auto-approve tfplan';
  }

  // Generate destroy command for CI
  destroyCommand(autoApprove: boolean = true): string {
    return `terraform destroy ${autoApprove ? '-auto-approve' : ''}`;
  }

  // Full CI pipeline steps
  getPipelineSteps(): string[] {
    return [
      'terraform fmt -check',
      'terraform init',
      'terraform validate',
      'terraform plan -out=tfplan',
      'terraform apply tfplan',
    ];
  }
}

// ============================================
// 4. Best Practices
// ============================================

const CI_BEST_PRACTICES = [
  'Use OIDC instead of long-lived credentials',
  'Plan on PR, apply on merge to main',
  'Use environment protection rules',
  'Store plan as artifact for apply',
  'Comment plan output on PRs',
  'Use state locking (DynamoDB)',
  'Pin Terraform version',
  'Use -no-color for CI logs',
];

// ============================================
// 5. Example Usage
// ============================================

function exampleCIIntegration(): void {
  console.log('='.repeat(50));
  console.log('🔄 TERRAFORM CI/CD INTEGRATION');
  console.log('='.repeat(50));

  // Workflow
  console.log('\n1️⃣ CI/CD Workflow:\n');
  console.log('   PR → Plan → Review → Merge → Apply');

  // Commands
  console.log('\n2️⃣ CI Commands:\n');
  const manager = new TerraformCIManager();
  manager.getPipelineSteps().forEach((step, i) => {
    console.log(`   ${i + 1}. ${step}`);
  });

  // Authentication
  console.log('\n3️⃣ Authentication:\n');
  console.log('   OIDC: No long-lived credentials');
  console.log('   Role: arn:aws:iam::xxx:role/github-actions');

  // Best practices
  console.log('\n4️⃣ Best Practices:\n');
  CI_BEST_PRACTICES.slice(0, 4).forEach(practice => {
    console.log(`   • ${practice}`);
  });
}

// Run example
exampleCIIntegration();

/**
 * EXERCISE:
 * 1. Create GitHub Actions workflow
 * 2. Configure OIDC authentication
 * 3. Set up plan on PR
 * 4. Configure apply on merge
 * 5. Add environment protection
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why use OIDC instead of access keys?
 * A1: No long-lived credentials to manage.
 *     Automatic rotation.
 *     Scoped to specific repos/branches.
 *     More secure than storing secrets.
 *
 * Q2: How do you prevent concurrent applies?
 * A2: Use state locking (DynamoDB for S3 backend).
 *     Use GitHub environment concurrency limits.
 *     Use Terraform Cloud for built-in locking.
 */

/**
 * LEARNING:
 * - Plan on PR enables review before apply
 * - OIDC eliminates credential management
 * - Environment protection adds approval gates
 * - State locking prevents concurrent modifications
 *
 * ONE LINER:
 * "CI/CD: Infrastructure changes, reviewed and automated."
 */

export { TerraformCIManager, CI_BEST_PRACTICES, GITHUB_ACTIONS_TERRAFORM };
