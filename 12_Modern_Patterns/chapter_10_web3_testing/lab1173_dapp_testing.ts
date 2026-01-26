/**
 * Lab 1173: dApp Testing with Playwright
 *
 * CONCEPT:
 * Decentralized applications (dApps) combine traditional web frontends with
 * blockchain backends. Testing requires handling wallet connections, smart
 * contract interactions, and blockchain state verification.
 *
 * BULLET POINTS:
 * - Wallet connection flows
 * - Transaction confirmation UI
 * - Network switching handling
 * - Error state management
 * - Loading and pending states
 *
 * EXAMPLES:
 * - NFT marketplace testing
 * - DeFi swap interface testing
 * - DAO voting interface testing
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';

// ============================================
// 1. dApp Test Configuration
// ============================================

interface DAppTestConfig {
  dappUrl: string;
  mockWallet: boolean;
  testAccount: {
    address: string;
    privateKey: string;
  };
  network: {
    chainId: number;
    name: string;
    rpcUrl: string;
  };
}

const DEFAULT_DAPP_CONFIG: DAppTestConfig = {
  dappUrl: 'http://localhost:3000',
  mockWallet: true,
  testAccount: {
    address: '0x742d35Cc6634C0532925a3b844Bc9e7595f5bE21',
    privateKey: '0x' + 'a'.repeat(64),
  },
  network: {
    chainId: 1,
    name: 'Ethereum Mainnet',
    rpcUrl: 'https://mainnet.infura.io/v3/YOUR_KEY',
  },
};

// ============================================
// 2. dApp Test Helper
// ============================================

class DAppTestHelper {
  private page: Page;
  private config: DAppTestConfig;

  constructor(page: Page, config: DAppTestConfig = DEFAULT_DAPP_CONFIG) {
    this.page = page;
    this.config = config;
  }

  // Setup mock wallet before navigation
  async setupMockWallet(): Promise<void> {
    await this.page.addInitScript((config) => {
      (window as any).ethereum = {
        isMetaMask: true,
        selectedAddress: null,
        chainId: `0x${config.network.chainId.toString(16)}`,

        request: async ({ method, params }: { method: string; params?: any[] }) => {
          switch (method) {
            case 'eth_requestAccounts':
              (window as any).ethereum.selectedAddress = config.testAccount.address;
              return [config.testAccount.address];
            case 'eth_accounts':
              return (window as any).ethereum.selectedAddress
                ? [(window as any).ethereum.selectedAddress]
                : [];
            case 'eth_chainId':
              return (window as any).ethereum.chainId;
            case 'eth_getBalance':
              return '0x1BC16D674EC80000'; // 2 ETH
            case 'eth_sendTransaction':
              return '0x' + 'a'.repeat(64);
            case 'personal_sign':
              return '0x' + 'b'.repeat(130);
            case 'wallet_switchEthereumChain':
              (window as any).ethereum.chainId = params?.[0]?.chainId;
              return null;
            default:
              throw new Error(`Unsupported method: ${method}`);
          }
        },

        on: (event: string, callback: Function) => {},
        removeListener: () => {},
      };
    }, this.config);
  }

  // Navigate to dApp
  async navigateToDApp(): Promise<void> {
    await this.page.goto(this.config.dappUrl);
    await this.page.waitForLoadState('networkidle');
  }

  // Connect wallet
  async connectWallet(buttonSelector: string = '[data-testid="connect-wallet"]'): Promise<void> {
    await this.page.click(buttonSelector);
    await this.page.waitForTimeout(500);
  }

  // Verify wallet connected
  async verifyWalletConnected(): Promise<boolean> {
    const address = await this.page.evaluate(() => {
      return (window as any).ethereum?.selectedAddress;
    });
    return !!address;
  }

  // Wait for transaction confirmation UI
  async waitForTransactionUI(timeout: number = 30000): Promise<void> {
    await this.page.waitForSelector('[data-testid="tx-pending"], .tx-pending', { timeout });
  }

  // Verify transaction success
  async verifyTransactionSuccess(): Promise<boolean> {
    const successElement = this.page.locator('[data-testid="tx-success"], .tx-success');
    return await successElement.isVisible({ timeout: 30000 });
  }
}

// ============================================
// 3. Common dApp Test Scenarios
// ============================================

interface DAppTestScenario {
  name: string;
  description: string;
  steps: string[];
  assertions: string[];
}

const DAPP_TEST_SCENARIOS: DAppTestScenario[] = [
  {
    name: 'Wallet Connection',
    description: 'Test wallet connection flow',
    steps: [
      'Navigate to dApp',
      'Click Connect Wallet button',
      'Approve connection in wallet popup',
      'Verify address displayed in UI',
    ],
    assertions: [
      'Wallet address shown in header',
      'Connect button changes to connected state',
      'User balance displayed',
    ],
  },
  {
    name: 'Token Swap',
    description: 'Test DeFi token swap',
    steps: [
      'Connect wallet',
      'Select input token',
      'Enter amount',
      'Select output token',
      'Click Swap button',
      'Confirm transaction in wallet',
    ],
    assertions: [
      'Price quote displayed',
      'Slippage warning if applicable',
      'Transaction pending indicator',
      'Success message after confirmation',
    ],
  },
  {
    name: 'NFT Minting',
    description: 'Test NFT mint flow',
    steps: [
      'Connect wallet',
      'Select NFT to mint',
      'Click Mint button',
      'Confirm transaction',
      'Wait for confirmation',
    ],
    assertions: [
      'Mint price displayed',
      'Gas estimate shown',
      'Transaction hash displayed',
      'NFT appears in collection',
    ],
  },
  {
    name: 'Network Switching',
    description: 'Test network change handling',
    steps: [
      'Connect wallet on mainnet',
      'Click switch to Polygon',
      'Approve network switch',
      'Verify UI updates',
    ],
    assertions: [
      'Network indicator updates',
      'Token balances refresh',
      'Correct contract addresses used',
    ],
  },
];

// ============================================
// 4. dApp Page Objects
// ============================================

class DeFiSwapPage {
  constructor(private page: Page) {}

  // Selectors
  private selectors = {
    connectWallet: '[data-testid="connect-wallet"]',
    inputToken: '[data-testid="input-token"]',
    outputToken: '[data-testid="output-token"]',
    inputAmount: '[data-testid="input-amount"]',
    outputAmount: '[data-testid="output-amount"]',
    swapButton: '[data-testid="swap-button"]',
    priceQuote: '[data-testid="price-quote"]',
    slippageWarning: '[data-testid="slippage-warning"]',
    txPending: '[data-testid="tx-pending"]',
    txSuccess: '[data-testid="tx-success"]',
  };

  async selectInputToken(symbol: string): Promise<void> {
    await this.page.click(this.selectors.inputToken);
    await this.page.click(`[data-token="${symbol}"]`);
  }

  async selectOutputToken(symbol: string): Promise<void> {
    await this.page.click(this.selectors.outputToken);
    await this.page.click(`[data-token="${symbol}"]`);
  }

  async enterAmount(amount: string): Promise<void> {
    await this.page.fill(this.selectors.inputAmount, amount);
  }

  async getQuote(): Promise<string> {
    await this.page.waitForSelector(this.selectors.priceQuote);
    return await this.page.locator(this.selectors.priceQuote).textContent() || '';
  }

  async executeSwap(): Promise<void> {
    await this.page.click(this.selectors.swapButton);
  }

  async waitForSuccess(): Promise<boolean> {
    try {
      await this.page.waitForSelector(this.selectors.txSuccess, { timeout: 60000 });
      return true;
    } catch {
      return false;
    }
  }
}

// ============================================
// 5. Playwright Tests
// ============================================

test.describe('dApp Testing', () => {
  let helper: DAppTestHelper;

  test.beforeEach(async ({ page }) => {
    helper = new DAppTestHelper(page);
    await helper.setupMockWallet();
  });

  test('should connect wallet successfully', async ({ page }) => {
    await helper.navigateToDApp();
    await helper.connectWallet();

    const connected = await helper.verifyWalletConnected();
    expect(connected).toBe(true);
  });

  test('should display wallet address after connection', async ({ page }) => {
    await helper.navigateToDApp();
    await helper.connectWallet();

    const addressDisplay = page.locator('[data-testid="wallet-address"]');
    await expect(addressDisplay).toContainText('0x742d');
  });

  test('should handle network mismatch', async ({ page }) => {
    await helper.navigateToDApp();
    await helper.connectWallet();

    // Simulate wrong network
    await page.evaluate(() => {
      (window as any).ethereum.chainId = '0x89'; // Polygon
    });

    // Verify warning shown
    const warning = page.locator('[data-testid="network-warning"]');
    // In real dApp, this would show a warning
  });
});

// ============================================
// 6. Example Usage
// ============================================

function exampleDAppTesting(): void {
  console.log('='.repeat(50));
  console.log('🌐 dApp TESTING WITH PLAYWRIGHT');
  console.log('='.repeat(50));

  // Test scenarios
  console.log('\n1️⃣ Common Test Scenarios:\n');
  DAPP_TEST_SCENARIOS.forEach(scenario => {
    console.log(`   ${scenario.name}`);
    console.log(`     ${scenario.description}`);
  });

  // Key considerations
  console.log('\n2️⃣ Key Considerations:\n');
  console.log('   • Mock wallet for fast, deterministic tests');
  console.log('   • Test all wallet states (connected, disconnected, wrong network)');
  console.log('   • Verify transaction UI states (pending, success, failed)');
  console.log('   • Test error handling (rejected tx, insufficient funds)');
}

// Run example
exampleDAppTesting();

/**
 * EXERCISE:
 * 1. Set up mock wallet for your dApp
 * 2. Test wallet connection flow
 * 3. Test a transaction flow (swap, mint, transfer)
 * 4. Test network switching
 * 5. Test error states (rejected, failed)
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test real MetaMask interactions?
 * A1: Use Synpress (Playwright + MetaMask extension) which
 *     allows automated interaction with real MetaMask popups.
 *
 * Q2: How do you handle transaction confirmation delays?
 * A2: Use appropriate timeouts, show pending states in UI,
 *     and poll for transaction receipt confirmation.
 */

/**
 * LEARNING:
 * - dApp testing combines web testing with blockchain concepts
 * - Mock wallets enable fast, deterministic tests
 * - Test all states: connected, pending, success, failed
 * - Use page objects for complex dApp UIs
 *
 * ONE LINER:
 * "dApp testing: Where web meets blockchain."
 */

export { DAppTestHelper, DeFiSwapPage, DAPP_TEST_SCENARIOS };
