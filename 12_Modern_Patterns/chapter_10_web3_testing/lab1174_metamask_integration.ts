/**
 * Lab 1174: MetaMask Integration Testing with Synpress
 *
 * CONCEPT:
 * Synpress is a Playwright-based framework that enables automated testing
 * with real MetaMask browser extension. It handles wallet popups, transaction
 * confirmations, and network switching automatically.
 *
 * BULLET POINTS:
 * - Synpress setup and configuration
 * - MetaMask extension automation
 * - Transaction approval automation
 * - Network and account management
 * - Signature request handling
 *
 * EXAMPLES:
 * - Real MetaMask E2E tests
 * - Transaction confirmation automation
 * - Multi-account testing
 */

// ============================================
// 1. Synpress Configuration
// ============================================

/*
Synpress Setup (package.json):
{
  "devDependencies": {
    "@synthetixio/synpress": "^3.7.0",
    "@playwright/test": "^1.40.0"
  }
}

synpress.config.ts:
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://localhost:3000',
  },
  projects: [
    {
      name: 'metamask',
      use: {
        // Synpress will handle MetaMask extension
      },
    },
  ],
});
*/

interface SynpressConfig {
  network: NetworkConfig;
  wallet: WalletConfig;
  settings: MetaMaskSettings;
}

interface NetworkConfig {
  networkName: string;
  rpcUrl: string;
  chainId: number;
  symbol: string;
  blockExplorer?: string;
}

interface WalletConfig {
  secretWords: string;
  password: string;
}

interface MetaMaskSettings {
  showTestNetworks: boolean;
  enableEnhancedGasFee: boolean;
}

const SYNPRESS_CONFIG: SynpressConfig = {
  network: {
    networkName: 'Localhost 8545',
    rpcUrl: 'http://127.0.0.1:8545',
    chainId: 31337,
    symbol: 'ETH',
  },
  wallet: {
    secretWords: 'test test test test test test test test test test test junk',
    password: 'TestPassword123!',
  },
  settings: {
    showTestNetworks: true,
    enableEnhancedGasFee: false,
  },
};

// ============================================
// 2. MetaMask Commands (Synpress API)
// ============================================

/*
Synpress provides these MetaMask commands:

// Setup
cy.setupMetamask(secretWords, network, password)
cy.switchMetamaskAccount(accountIndex)
cy.addMetamaskNetwork(network)
cy.changeMetamaskNetwork(networkName)

// Transactions
cy.confirmMetamaskTransaction()
cy.rejectMetamaskTransaction()
cy.confirmMetamaskSignatureRequest()
cy.rejectMetamaskSignatureRequest()

// Account
cy.getMetamaskWalletAddress()
cy.fetchMetamaskWalletAddress()
cy.importMetamaskAccount(privateKey)
*/

interface MetaMaskCommand {
  name: string;
  description: string;
  example: string;
}

const METAMASK_COMMANDS: MetaMaskCommand[] = [
  {
    name: 'setupMetamask',
    description: 'Initialize MetaMask with seed phrase and network',
    example: "cy.setupMetamask('seed phrase...', 'localhost', 'password')",
  },
  {
    name: 'confirmMetamaskTransaction',
    description: 'Click confirm on MetaMask transaction popup',
    example: 'cy.confirmMetamaskTransaction()',
  },
  {
    name: 'rejectMetamaskTransaction',
    description: 'Click reject on MetaMask transaction popup',
    example: 'cy.rejectMetamaskTransaction()',
  },
  {
    name: 'confirmMetamaskSignatureRequest',
    description: 'Sign a message request',
    example: 'cy.confirmMetamaskSignatureRequest()',
  },
  {
    name: 'switchMetamaskAccount',
    description: 'Switch to different account by index',
    example: 'cy.switchMetamaskAccount(1)',
  },
  {
    name: 'addMetamaskNetwork',
    description: 'Add a custom network to MetaMask',
    example: "cy.addMetamaskNetwork({ networkName: 'Polygon', ... })",
  },
];

// ============================================
// 3. Playwright + MetaMask Helper
// ============================================

class MetaMaskTestHelper {
  // Note: In real Synpress tests, these would use Synpress commands
  // This is a conceptual implementation for learning

  // Simulate MetaMask setup
  async setupMetaMask(config: SynpressConfig): Promise<void> {
    console.log('🦊 Setting up MetaMask...');
    console.log(`   Network: ${config.network.networkName}`);
    console.log(`   Chain ID: ${config.network.chainId}`);
    console.log('   ✅ MetaMask configured');
  }

  // Simulate transaction confirmation
  async confirmTransaction(): Promise<string> {
    console.log('🦊 Confirming transaction in MetaMask...');
    // In real Synpress, this switches to MetaMask popup and clicks confirm
    const txHash = '0x' + 'a'.repeat(64);
    console.log(`   ✅ Transaction confirmed: ${txHash.slice(0, 10)}...`);
    return txHash;
  }

  // Simulate transaction rejection
  async rejectTransaction(): Promise<void> {
    console.log('🦊 Rejecting transaction in MetaMask...');
    console.log('   ❌ Transaction rejected by user');
  }

  // Simulate signature request
  async signMessage(message: string): Promise<string> {
    console.log(`🦊 Signing message: "${message.slice(0, 20)}..."`);
    const signature = '0x' + 'b'.repeat(130);
    console.log('   ✅ Message signed');
    return signature;
  }

  // Switch account
  async switchAccount(index: number): Promise<string> {
    console.log(`🦊 Switching to account ${index}...`);
    const addresses = [
      '0x742d35Cc6634C0532925a3b844Bc9e7595f5bE21',
      '0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199',
      '0xdD2FD4581271e230360230F9337D5c0430Bf44C0',
    ];
    const address = addresses[index] || addresses[0];
    console.log(`   ✅ Switched to: ${address.slice(0, 10)}...`);
    return address;
  }

  // Add custom network
  async addNetwork(network: NetworkConfig): Promise<void> {
    console.log(`🦊 Adding network: ${network.networkName}...`);
    console.log(`   RPC: ${network.rpcUrl}`);
    console.log(`   Chain ID: ${network.chainId}`);
    console.log('   ✅ Network added');
  }

  // Switch network
  async switchNetwork(networkName: string): Promise<void> {
    console.log(`🦊 Switching to network: ${networkName}...`);
    console.log('   ✅ Network switched');
  }
}

// ============================================
// 4. Test Examples (Synpress Style)
// ============================================

const SYNPRESS_TEST_EXAMPLES = `
// Example Synpress test file: tests/metamask.spec.ts

import { test, expect } from '@playwright/test';
import { MetaMask } from '@synthetixio/synpress';

test.describe('MetaMask Integration', () => {
  let metamask: MetaMask;

  test.beforeAll(async ({ context }) => {
    metamask = new MetaMask(context);
    await metamask.setup({
      secretWords: 'test test test test test test test test test test test junk',
      network: 'localhost',
      password: 'TestPassword123!',
    });
  });

  test('should connect wallet to dApp', async ({ page }) => {
    await page.goto('http://localhost:3000');

    // Click connect button on dApp
    await page.click('[data-testid="connect-wallet"]');

    // Approve connection in MetaMask popup
    await metamask.approve();

    // Verify connected
    await expect(page.locator('.wallet-address')).toBeVisible();
  });

  test('should send transaction', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.click('[data-testid="connect-wallet"]');
    await metamask.approve();

    // Trigger transaction
    await page.click('[data-testid="send-tx"]');

    // Confirm in MetaMask
    await metamask.confirmTransaction();

    // Verify success
    await expect(page.locator('.tx-success')).toBeVisible();
  });

  test('should reject transaction', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.click('[data-testid="connect-wallet"]');
    await metamask.approve();

    await page.click('[data-testid="send-tx"]');

    // Reject in MetaMask
    await metamask.rejectTransaction();

    // Verify rejection handled
    await expect(page.locator('.tx-rejected')).toBeVisible();
  });

  test('should sign message', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.click('[data-testid="connect-wallet"]');
    await metamask.approve();

    await page.click('[data-testid="sign-message"]');

    // Sign in MetaMask
    await metamask.sign();

    // Verify signature
    await expect(page.locator('.signature-verified')).toBeVisible();
  });
});
`;

// ============================================
// 5. Example Usage
// ============================================

function exampleMetaMaskIntegration(): void {
  console.log('='.repeat(50));
  console.log('🦊 METAMASK INTEGRATION TESTING');
  console.log('='.repeat(50));

  // Commands
  console.log('\n1️⃣ MetaMask Commands:\n');
  METAMASK_COMMANDS.slice(0, 4).forEach(cmd => {
    console.log(`   ${cmd.name}`);
    console.log(`     ${cmd.description}`);
  });

  // Configuration
  console.log('\n2️⃣ Synpress Configuration:\n');
  console.log(`   Network: ${SYNPRESS_CONFIG.network.networkName}`);
  console.log(`   Chain ID: ${SYNPRESS_CONFIG.network.chainId}`);
  console.log(`   Show Test Networks: ${SYNPRESS_CONFIG.settings.showTestNetworks}`);

  // Demo
  console.log('\n3️⃣ Demo:\n');
  const helper = new MetaMaskTestHelper();
  helper.setupMetaMask(SYNPRESS_CONFIG);
}

// Run example
exampleMetaMaskIntegration();

/**
 * EXERCISE:
 * 1. Install Synpress in your project
 * 2. Configure MetaMask with test seed phrase
 * 3. Write test for wallet connection
 * 4. Write test for transaction confirmation
 * 5. Write test for transaction rejection
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why use Synpress instead of mocking?
 * A1: Synpress tests real MetaMask behavior, catching issues
 *     that mocks might miss. Use mocks for unit tests,
 *     Synpress for E2E tests.
 *
 * Q2: How do you handle MetaMask popups in CI?
 * A2: Synpress runs in headless mode with MetaMask extension.
 *     It automatically handles popup windows and confirmations.
 */

/**
 * LEARNING:
 * - Synpress enables real MetaMask E2E testing
 * - Use test seed phrases, never real wallets
 * - Test both confirmation and rejection flows
 * - Combine with mock tests for full coverage
 *
 * ONE LINER:
 * "Synpress: Automate MetaMask like a real user."
 */

export { MetaMaskTestHelper, SYNPRESS_CONFIG, METAMASK_COMMANDS };
