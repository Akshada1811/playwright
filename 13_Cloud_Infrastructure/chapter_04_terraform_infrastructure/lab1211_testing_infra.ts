/**
 * Lab 1211: Testing Terraform Infrastructure
 *
 * CONCEPT:
 * Testing Terraform configurations ensures infrastructure reliability.
 * Tools like Terratest, terraform validate, and tflint help catch
 * issues before they reach production.
 *
 * BULLET POINTS:
 * - terraform validate and fmt
 * - tflint for linting
 * - Terratest for integration tests
 * - terraform plan validation
 * - Policy as Code (OPA, Sentinel)
 *
 * EXAMPLES:
 * - Validate configurations
 * - Lint for best practices
 * - Integration tests with Terratest
 */

// ============================================
// 1. Built-in Validation
// ============================================

const VALIDATION_COMMANDS = {
  validate: 'terraform validate',
  fmt: 'terraform fmt -check -recursive',
  fmtFix: 'terraform fmt -recursive',
  plan: 'terraform plan -detailed-exitcode',
};

// ============================================
// 2. tflint Configuration
// ============================================

const TFLINT_CONFIG = `
# .tflint.hcl
config {
  module = true
  force = false
}

plugin "aws" {
  enabled = true
  version = "0.27.0"
  source  = "github.com/terraform-linters/tflint-ruleset-aws"
}

rule "terraform_naming_convention" {
  enabled = true
  format  = "snake_case"
}

rule "terraform_documented_variables" {
  enabled = true
}

rule "terraform_documented_outputs" {
  enabled = true
}

rule "aws_instance_invalid_type" {
  enabled = true
}

rule "aws_instance_previous_type" {
  enabled = true
}
`;

// ============================================
// 3. Terratest Example
// ============================================

const TERRATEST_EXAMPLE = `
// test/terraform_test.go
package test

import (
    "testing"
    "github.com/gruntwork-io/terratest/modules/terraform"
    "github.com/stretchr/testify/assert"
)

func TestTerraformTestRunner(t *testing.T) {
    t.Parallel()

    terraformOptions := terraform.WithDefaultRetryableErrors(t, &terraform.Options{
        TerraformDir: "../",
        Vars: map[string]interface{}{
            "environment":    "test",
            "instance_count": 1,
            "instance_type":  "t3.micro",
        },
    })

    // Clean up resources after test
    defer terraform.Destroy(t, terraformOptions)

    // Deploy infrastructure
    terraform.InitAndApply(t, terraformOptions)

    // Get outputs
    instanceIPs := terraform.OutputList(t, terraformOptions, "instance_ips")

    // Assertions
    assert.Equal(t, 1, len(instanceIPs))
    assert.NotEmpty(t, instanceIPs[0])
}

func TestTerraformPlanOnly(t *testing.T) {
    t.Parallel()

    terraformOptions := &terraform.Options{
        TerraformDir: "../",
        Vars: map[string]interface{}{
            "environment": "test",
        },
        PlanFilePath: "./plan.out",
    }

    // Only run plan (no apply)
    terraform.InitAndPlan(t, terraformOptions)
}
`;

// ============================================
// 4. Variable Validation
// ============================================

const VARIABLE_VALIDATION_TF = `
# variables.tf with validation

variable "environment" {
  description = "Environment name"
  type        = string

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "Environment must be dev, staging, or prod."
  }
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.medium"

  validation {
    condition     = can(regex("^t3\\\\.", var.instance_type))
    error_message = "Instance type must be t3 family."
  }
}

variable "instance_count" {
  description = "Number of instances"
  type        = number

  validation {
    condition     = var.instance_count >= 1 && var.instance_count <= 10
    error_message = "Instance count must be between 1 and 10."
  }
}

variable "tags" {
  description = "Resource tags"
  type        = map(string)

  validation {
    condition     = contains(keys(var.tags), "Owner")
    error_message = "Tags must include 'Owner' key."
  }
}
`;

// ============================================
// 5. Testing Manager
// ============================================

class TerraformTestManager {
  // Validate configuration
  validateCommand(): string {
    return 'terraform validate';
  }

  // Format check
  formatCheckCommand(): string {
    return 'terraform fmt -check -recursive -diff';
  }

  // Lint with tflint
  lintCommand(): string {
    return 'tflint --init && tflint';
  }

  // Plan with exit code
  planCommand(): string {
    return 'terraform plan -detailed-exitcode -out=plan.out';
  }

  // Run Terratest
  terratestCommand(testPath: string = './test'): string {
    return `cd ${testPath} && go test -v -timeout 30m`;
  }

  // Full test pipeline
  fullTestPipeline(): string[] {
    return [
      this.formatCheckCommand(),
      this.validateCommand(),
      this.lintCommand(),
      this.planCommand(),
    ];
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleTestingInfra(): void {
  console.log('='.repeat(50));
  console.log('🧪 TESTING TERRAFORM INFRASTRUCTURE');
  console.log('='.repeat(50));

  // Validation levels
  console.log('\n1️⃣ Testing Levels:\n');
  console.log('   Static: fmt, validate, tflint');
  console.log('   Plan: terraform plan analysis');
  console.log('   Integration: Terratest');
  console.log('   Policy: OPA, Sentinel');

  // Commands
  console.log('\n2️⃣ Test Commands:\n');
  const manager = new TerraformTestManager();
  console.log(`   Validate: ${manager.validateCommand()}`);
  console.log(`   Format: ${manager.formatCheckCommand()}`);
  console.log(`   Lint: ${manager.lintCommand()}`);

  // Variable validation
  console.log('\n3️⃣ Variable Validation:\n');
  console.log('   condition = contains(["dev", "staging"], var.env)');
  console.log('   error_message = "Invalid environment"');

  // Pipeline
  console.log('\n4️⃣ Test Pipeline:\n');
  manager.fullTestPipeline().forEach((cmd, i) => {
    console.log(`   ${i + 1}. ${cmd}`);
  });
}

// Run example
exampleTestingInfra();

/**
 * EXERCISE:
 * 1. Run terraform validate and fmt
 * 2. Configure tflint
 * 3. Add variable validation
 * 4. Write Terratest tests
 * 5. Create test pipeline
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between validate and plan?
 * A1: validate checks syntax and internal consistency.
 *     plan checks against actual cloud state.
 *     validate is faster, plan is more thorough.
 *
 * Q2: When should you use Terratest?
 * A2: For integration testing actual infrastructure.
 *     When you need to verify resources work together.
 *     For testing modules before publishing.
 */

/**
 * LEARNING:
 * - terraform validate checks syntax
 * - tflint catches best practice violations
 * - Variable validation prevents bad inputs
 * - Terratest enables integration testing
 *
 * ONE LINER:
 * "Test your infrastructure before it tests you."
 */

export { TerraformTestManager, VALIDATION_COMMANDS, TFLINT_CONFIG };
