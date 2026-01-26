/**
 * Lab 1170: Web3 Wallet Testing (MetaMask, WalletConnect)
 *
 * CONCEPT:
 * Web3 wallet testing verifies cryptocurrency wallet integrations in dApps.
 * This includes connection flows, transaction signing, network switching,
 * and handling wallet states.
 *
 * BULLET POINTS:
 * - Wallet connection: Test connect/disconnect flows
 * - Transaction signing: Verify signature requests
 * - Network switching: Test chain ID changes
 * - Account switching: Handle multiple accounts
 * - Error handling: Rejected transactions, insufficient funds
 *
 * EXAMPLES:
 * - Test MetaMask connection popup
 * - Verify transaction confirmation flow
 * - Test network mismatch handling
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';

// ============================================
// 1. Web3 Wallet Concepts
// ============================================

/*
Web3 Wallet Flow:
┌─────────────────────────────────────────────────────────┐
│ 1. User clicks "Connect Wallet"                         │
│ 2. dApp requests wallet connection (window.ethereum)    │
│ 3. Wallet popup asks user to approve connection         │
│ 4. User approves → dApp receives account address        │
│ 5. dApp can now request signatures/transactions         │
│ 6. Each transaction requires user approval in wallet    │
└─────────────────────────────────────────────────────────┘

Common Wallets:
- MetaMask (browser extension)
- WalletConnect (mobile QR code)
- Coinbase Wallet
- Trust Wallet
*/

interface WalletState {
  connected: boolean;
  address: string | null;
  chainId: number | null;
  balance: string | null;
}

interface TransactionRequest {
  to: string;
  value: string;
  data?: string;
  gasLimit?: string;
}

// ============================================
// 2. Mock Ethereum Provider
// ============================================

class MockEthereumProvider {
  private accounts: string[] = [];
  private chainId: string = '0x1'; // Mainnet
  private connected: boolean = false;

  // Simulate MetaMask's window.ethereum
  createMockProvider() {
    return {
      isMetaMask: true,
      selectedAddress: this.accounts[0] || null,
      chainId: this.chainId,

      request: async ({ method, params }: { method: string; params?: any[] }) => {
        switch (method) {
          case 'eth_requestAccounts':
            // Simulate user approving connection
            this.connected = true;
            this.accounts = ['0x742d35Cc6634C0532925a3b844Bc9e7595f5bB0a'];
            return this.accounts;

          case 'eth_accounts':
            return this.connected ? this.accounts : [];

          case 'eth_chainId':
            return this.chainId;

          case 'eth_getBalance':
            return '0x1BC16D674EC80000'; // 2 ETH in wei (hex)

          case 'eth_sendTransaction':
            // Simulate transaction hash
            return '0x' + '1'.repeat(64);

          case 'personal_sign':
            // Simulate signature
            return '0x' + 'a'.repeat(130);

          case 'wallet_switchEthereumChain':
            const newChainId = params?.[0]?.chainId;
            if (newChainId) {
              this.chainId = newChainId;
            }
            return null;

          default:
            throw new Error(`Method ${method} not supported`);
        }
      },

      on: (event: string, callback: Function) => {
        // Event listeners for accountsChanged, chainChanged, etc.
        console.log(`Registered listener for ${event}`);
      },

      removeListener: (event: string, callback: Function) => {
        console.log(`Removed listener for ${event}`);
      },
    };
  }

  // Inject mock provider into page
  async injectIntoPage(page: Page): Promise<void> {
    await page.addInitScript(() => {
      (window as any).ethereum = {
        isMetaMask: true,
        selectedAddress: null,
        chainId: '0x1',

        request: async ({ method, params }: { method: string; params?: any[] }) => {
          // Simplified mock - in real tests, use more sophisticated mocking
          if (method === 'eth_requestAccounts') {
            return ['0x742d35Cc6634C0532925a3b844Bc9e7595f5bB0a'];
          }
          if (method === 'eth_chainId') {
            return '0x1';
          }
          if (method === 'eth_getBalance') {
            return '0x1BC16D674EC80000';
          }
          return null;
        },

        on: () => {},
        removeListener: () => {},
      };
    });
  }
}

// ============================================
// 3. Wallet Test Helper
// ============================================

class WalletTestHelper {
  private page: Page;
  private mockProvider: MockEthereumProvider;

  constructor(page: Page) {
    this.page = page;
    this.mockProvider = new MockEthereumProvider();
  }

  async setupMockWallet(): Promise<void> {
    await this.mockProvider.injectIntoPage(this.page);
  }

  // Test wallet connection
  async testWalletConnection(connectButtonSelector: string): Promise<{
    success: boolean;
    address?: string;
    error?: string;
  }> {
    try {
      // Click connect button
      await this.page.click(connectButtonSelector);

      // Wait for connection result
      await this.page.waitForTimeout(1000);

      // Check if address is displayed
      const addressElement = this.page.locator('[data-testid="wallet-address"]');
      if (await addressElement.count() > 0) {
        const address = await addressElement.textContent();
        return { success: true, address: address || undefined };
      }

      return { success: false, error: 'Address not displayed after connection' };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Test transaction flow
  async testTransactionFlow(
    actionButtonSelector: string,
    expectedConfirmation: string
  ): Promise<{
    success: boolean;
    txHash?: string;
    error?: string;
  }> {
    try {
      // Trigger transaction
      await this.page.click(actionButtonSelector);

      // Wait for transaction confirmation
      await this.page.waitForSelector(`text=${expectedConfirmation}`, {
        timeout: 30000,
      });

      // Get transaction hash if displayed
      const txHashElement = this.page.locator('[data-testid="tx-hash"]');
      const txHash = await txHashElement.textContent();

      return { success: true, txHash: txHash || undefined };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Test network switching
  async testNetworkSwitch(
    networkSwitchSelector: string,
    expectedChainId: string
  ): Promise<{
    success: boolean;
    newChainId?: string;
    error?: string;
  }> {
    try {
      await this.page.click(networkSwitchSelector);

      // Verify chain ID changed
      const chainId = await this.page.evaluate(() => {
        return (window as any).ethereum?.chainId;
      });

      if (chainId === expectedChainId) {
        return { success: true, newChainId: chainId };
      }

      return { success: false, error: `Expected ${expectedChainId}, got ${chainId}` };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Test wallet disconnection
  async testDisconnection(disconnectSelector: string): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      await this.page.click(disconnectSelector);

      // Verify wallet is disconnected
      const addressElement = this.page.locator('[data-testid="wallet-address"]');
      const isHidden = await addressElement.isHidden();

      return { success: isHidden };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
}

// ============================================
// 4. Playwright Wallet Tests
// ============================================

test.describe('Web3 Wallet Tests', () => {
  let walletHelper: WalletTestHelper;

  test.beforeEach(async ({ page }) => {
    walletHelper = new WalletTestHelper(page);
    await walletHelper.setupMockWallet();
    await page.goto('https://example-dapp.com');
  });

  test('should connect wallet successfully', async ({ page }) => {
    const result = await walletHelper.testWalletConnection('#connect-wallet');

    expect(result.success).toBe(true);
    expect(result.address).toMatch(/^0x[a-fA-F0-9]{40}$/);
  });

  test('should handle transaction signing', async ({ page }) => {
    // First connect
    await walletHelper.testWalletConnection('#connect-wallet');

    // Then test transaction
    const result = await walletHelper.testTransactionFlow(
      '#send-transaction',
      'Transaction confirmed'
    );

    expect(result.success).toBe(true);
  });

  test('should switch networks', async ({ page }) => {
    await walletHelper.testWalletConnection('#connect-wallet');

    const result = await walletHelper.testNetworkSwitch(
      '#switch-to-polygon',
      '0x89' // Polygon chain ID
    );

    expect(result.success).toBe(true);
  });
});

// ============================================
// 5. Utility Functions
// ============================================

function formatAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function weiToEth(wei: string): string {
  const weiNum = BigInt(wei);
  const ethNum = Number(weiNum) / 1e18;
  return ethNum.toFixed(4);
}

/**
 * EXERCISE:
 * 1. Set up Synpress for real MetaMask testing
 * 2. Test wallet connection with multiple accounts
 * 3. Verify transaction rejection handling
 * 4. Test network mismatch error messages
 * 5. Implement WalletConnect QR code testing
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test MetaMask in Playwright?
 * A1: Use Synpress (Playwright + MetaMask extension) or mock
 *     window.ethereum for unit tests. Synpress allows real
 *     MetaMask interaction in tests.
 *
 * Q2: What's the difference between eth_requestAccounts and eth_accounts?
 * A2: eth_requestAccounts prompts user to connect (shows popup).
 *     eth_accounts returns already connected accounts silently.
 */

/**
 * LEARNING:
 * - Mock window.ethereum for fast unit tests
 * - Use Synpress for real MetaMask E2E tests
 * - Test all wallet states: connected, disconnected, wrong network
 * - Handle transaction rejection gracefully
 *
 * ONE LINER:
 * "Web3 wallet testing: Mock for speed, real wallet for confidence."
 */

export { MockEthereumProvider, WalletTestHelper, formatAddress, weiToEth };
