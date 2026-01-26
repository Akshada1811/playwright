/**
 * Lab 1169: Web3 Testing Basics with Playwright
 *
 * CONCEPT:
 * Web3 applications (dApps) interact with blockchain networks through wallets
 * like MetaMask. Testing requires mocking wallet interactions, handling
 * transactions, and verifying blockchain state.
 *
 * BULLET POINTS:
 * - Wallet connection: MetaMask, WalletConnect, Coinbase Wallet
 * - Transaction signing: Approve/reject transaction requests
 * - Network switching: Mainnet, testnets, local chains
 * - Smart contract interaction: Read/write contract methods
 * - Gas estimation: Verify transaction costs
 *
 * EXAMPLES:
 * - Test wallet connection flow
 * - Test NFT minting process
 * - Test token transfers
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';

// ============================================
// 1. Web3 Types and Interfaces
// ============================================

interface WalletConfig {
  address: string;
  privateKey: string;
  chainId: number;
  rpcUrl: string;
}

interface TransactionRequest {
  to: string;
  value: string;
  data?: string;
  gasLimit?: string;
  gasPrice?: string;
}

interface TransactionReceipt {
  hash: string;
  status: 'success' | 'failed';
  blockNumber: number;
  gasUsed: string;
}

// ============================================
// 2. Mock Ethereum Provider
// ============================================

class MockEthereumProvider {
  private config: WalletConfig;
  private connected: boolean = false;

  constructor(config: WalletConfig) {
    this.config = config;
  }

  // Inject mock provider into page
  async injectIntoPage(page: Page): Promise<void> {
    await page.addInitScript((config) => {
      // Create mock ethereum object
      (window as any).ethereum = {
        isMetaMask: true,
        selectedAddress: null,
        chainId: `0x${config.chainId.toString(16)}`,
        networkVersion: config.chainId.toString(),

        // Request accounts (connect wallet)
        request: async ({ method, params }: { method: string; params?: any[] }) => {
          switch (method) {
            case 'eth_requestAccounts':
            case 'eth_accounts':
              (window as any).ethereum.selectedAddress = config.address;
              return [config.address];

            case 'eth_chainId':
              return `0x${config.chainId.toString(16)}`;

            case 'net_version':
              return config.chainId.toString();

            case 'eth_getBalance':
              return '0x1BC16D674EC80000'; // 2 ETH in wei

            case 'eth_sendTransaction':
              // Mock transaction
              return '0x' + 'a'.repeat(64); // Mock tx hash

            case 'personal_sign':
            case 'eth_signTypedData_v4':
              // Mock signature
              return '0x' + 'b'.repeat(130);

            case 'wallet_switchEthereumChain':
              const chainId = params?.[0]?.chainId;
              (window as any).ethereum.chainId = chainId;
              return null;

            case 'wallet_addEthereumChain':
              return null;

            default:
              throw new Error(`Unsupported method: ${method}`);
          }
        },

        // Event emitter
        on: (event: string, callback: Function) => {
          console.log(`Registered listener for: ${event}`);
        },

        removeListener: (event: string, callback: Function) => {
          console.log(`Removed listener for: ${event}`);
        },
      };
    }, this.config);
  }
}

// ============================================
// 3. Web3 Test Helper
// ============================================

class Web3TestHelper {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Wait for wallet connection
  async waitForWalletConnection(timeout: number = 10000): Promise<string> {
    const address = await this.page.evaluate(async () => {
      const ethereum = (window as any).ethereum;
      if (!ethereum) throw new Error('No ethereum provider');

      const accounts = await ethereum.request({ method: 'eth_accounts' });
      return accounts[0] || null;
    });

    if (!address) {
      throw new Error('Wallet not connected');
    }

    return address;
  }

  // Get current chain ID
  async getChainId(): Promise<number> {
    return this.page.evaluate(async () => {
      const ethereum = (window as any).ethereum;
      const chainId = await ethereum.request({ method: 'eth_chainId' });
      return parseInt(chainId, 16);
    });
  }

  // Get wallet balance
  async getBalance(address: string): Promise<string> {
    return this.page.evaluate(async (addr) => {
      const ethereum = (window as any).ethereum;
      const balance = await ethereum.request({
        method: 'eth_getBalance',
        params: [addr, 'latest'],
      });
      return balance;
    }, address);
  }

  // Approve transaction (mock)
  async approveTransaction(): Promise<void> {
    // In real testing, you'd interact with MetaMask popup
    // With mock provider, transactions auto-approve
    console.log('Transaction approved (mock)');
  }

  // Reject transaction (mock)
  async rejectTransaction(): Promise<void> {
    // Would close MetaMask popup without signing
    console.log('Transaction rejected (mock)');
  }
}

// ============================================
// 4. Playwright Test Examples
// ============================================

test.describe('Web3 dApp Tests', () => {
  let mockProvider: MockEthereumProvider;

  test.beforeEach(async ({ page }) => {
    // Setup mock wallet
    mockProvider = new MockEthereumProvider({
      address: '0x742d35Cc6634C0532925a3b844Bc9e7595f5bE21',
      privateKey: '0x' + 'a'.repeat(64), // Test private key
      chainId: 1, // Ethereum mainnet
      rpcUrl: 'https://mainnet.infura.io/v3/YOUR_KEY',
    });

    await mockProvider.injectIntoPage(page);
  });

  test('should connect wallet', async ({ page }) => {
    await page.goto('https://example-dapp.com');

    // Click connect wallet button
    await page.click('button:has-text("Connect Wallet")');

    // Verify wallet connected
    const helper = new Web3TestHelper(page);
    const address = await helper.waitForWalletConnection();

    expect(address).toBe('0x742d35Cc6634C0532925a3b844Bc9e7595f5bE21');

    // Verify UI shows connected state
    await expect(page.locator('.wallet-address')).toContainText('0x742d');
  });

  test('should display correct chain', async ({ page }) => {
    await page.goto('https://example-dapp.com');
    await page.click('button:has-text("Connect Wallet")');

    const helper = new Web3TestHelper(page);
    const chainId = await helper.getChainId();

    expect(chainId).toBe(1); // Ethereum mainnet
  });

  test('should handle transaction signing', async ({ page }) => {
    await page.goto('https://example-dapp.com');
    await page.click('button:has-text("Connect Wallet")');

    // Trigger a transaction (e.g., mint NFT)
    await page.click('button:has-text("Mint NFT")');

    // With mock provider, transaction auto-approves
    // Verify success message
    await expect(page.locator('.success-message')).toBeVisible();
  });

  test('should switch networks', async ({ page }) => {
    await page.goto('https://example-dapp.com');
    await page.click('button:has-text("Connect Wallet")');

    // Switch to Polygon
    await page.click('button:has-text("Switch to Polygon")');

    const helper = new Web3TestHelper(page);
    const chainId = await helper.getChainId();

    // Note: Mock provider would need to handle this
    expect(chainId).toBeDefined();
  });
});

/**
 * EXERCISE:
 * 1. Set up mock provider for your dApp
 * 2. Test wallet connection flow
 * 3. Test transaction signing and rejection
 * 4. Test network switching
 * 5. Test smart contract interactions
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why mock the wallet instead of using real MetaMask?
 * A1: Real MetaMask requires manual interaction with popups.
 *     Mocking allows automated, deterministic testing.
 *
 * Q2: How do you test on different networks?
 * A2: Use testnets (Goerli, Sepolia) for integration tests,
 *     mock providers for unit tests, local chains (Hardhat) for dev.
 */

/**
 * LEARNING:
 * - Web3 testing requires mocking wallet providers
 * - Mock providers simulate MetaMask behavior
 * - Test connection, signing, and network switching
 * - Use testnets for integration testing
 *
 * ONE LINER:
 * "Web3 testing: Mock the wallet, test the dApp."
 */

export { MockEthereumProvider, Web3TestHelper, WalletConfig };
