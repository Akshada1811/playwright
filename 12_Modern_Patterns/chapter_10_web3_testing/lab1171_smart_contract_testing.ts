/**
 * Lab 1171: Smart Contract Testing with Playwright
 *
 * CONCEPT:
 * Smart contracts are immutable code on the blockchain. Testing is critical
 * because bugs cannot be fixed after deployment. This lab covers testing
 * contract interactions through dApp frontends using Playwright.
 *
 * BULLET POINTS:
 * - Contract ABI: Interface definition for contract methods
 * - Read methods: View functions that don't modify state (free)
 * - Write methods: Functions that modify state (require gas)
 * - Events: Contract emits events for state changes
 * - Reverts: Transactions fail with error messages
 *
 * EXAMPLES:
 * - Test ERC-20 token transfers
 * - Test NFT minting
 * - Test DeFi swap operations
 */

import { test, expect, Page } from '@playwright/test';

// ============================================
// 1. Smart Contract Types
// ============================================

interface ContractABI {
  name: string;
  type: 'function' | 'event' | 'constructor';
  inputs: ABIInput[];
  outputs?: ABIOutput[];
  stateMutability?: 'view' | 'pure' | 'nonpayable' | 'payable';
}

interface ABIInput {
  name: string;
  type: string;
  indexed?: boolean;
}

interface ABIOutput {
  name: string;
  type: string;
}

interface ContractCall {
  method: string;
  args: any[];
  value?: string; // ETH value in wei
}

interface TransactionResult {
  hash: string;
  status: 'pending' | 'success' | 'failed';
  gasUsed?: string;
  events?: ContractEvent[];
  error?: string;
}

interface ContractEvent {
  name: string;
  args: Record<string, any>;
  blockNumber: number;
}

// ============================================
// 2. Mock Contract Interface
// ============================================

class MockContractInterface {
  private abi: ContractABI[];
  private address: string;
  private state: Map<string, any> = new Map();

  constructor(address: string, abi: ContractABI[]) {
    this.address = address;
    this.abi = abi;
    this.initializeState();
  }

  private initializeState(): void {
    // Initialize mock state
    this.state.set('balances', new Map<string, bigint>());
    this.state.set('allowances', new Map<string, Map<string, bigint>>());
    this.state.set('totalSupply', BigInt('1000000000000000000000000')); // 1M tokens
  }

  // Simulate contract read
  async read(method: string, args: any[]): Promise<any> {
    switch (method) {
      case 'balanceOf':
        const balances = this.state.get('balances') as Map<string, bigint>;
        return balances.get(args[0]) || BigInt(0);

      case 'totalSupply':
        return this.state.get('totalSupply');

      case 'allowance':
        const allowances = this.state.get('allowances') as Map<string, Map<string, bigint>>;
        const ownerAllowances = allowances.get(args[0]);
        return ownerAllowances?.get(args[1]) || BigInt(0);

      case 'name':
        return 'Test Token';

      case 'symbol':
        return 'TEST';

      case 'decimals':
        return 18;

      default:
        throw new Error(`Unknown method: ${method}`);
    }
  }

  // Simulate contract write
  async write(call: ContractCall, sender: string): Promise<TransactionResult> {
    const { method, args, value } = call;

    switch (method) {
      case 'transfer':
        return this.handleTransfer(sender, args[0], BigInt(args[1]));

      case 'approve':
        return this.handleApprove(sender, args[0], BigInt(args[1]));

      case 'transferFrom':
        return this.handleTransferFrom(sender, args[0], args[1], BigInt(args[2]));

      case 'mint':
        return this.handleMint(args[0], BigInt(args[1]));

      default:
        return {
          hash: '0x' + 'f'.repeat(64),
          status: 'failed',
          error: `Unknown method: ${method}`,
        };
    }
  }

  private handleTransfer(from: string, to: string, amount: bigint): TransactionResult {
    const balances = this.state.get('balances') as Map<string, bigint>;
    const fromBalance = balances.get(from) || BigInt(0);

    if (fromBalance < amount) {
      return {
        hash: '0x' + 'e'.repeat(64),
        status: 'failed',
        error: 'ERC20: transfer amount exceeds balance',
      };
    }

    balances.set(from, fromBalance - amount);
    balances.set(to, (balances.get(to) || BigInt(0)) + amount);

    return {
      hash: '0x' + 'a'.repeat(64),
      status: 'success',
      gasUsed: '21000',
      events: [{
        name: 'Transfer',
        args: { from, to, value: amount.toString() },
        blockNumber: 12345678,
      }],
    };
  }

  private handleApprove(owner: string, spender: string, amount: bigint): TransactionResult {
    const allowances = this.state.get('allowances') as Map<string, Map<string, bigint>>;

    if (!allowances.has(owner)) {
      allowances.set(owner, new Map());
    }
    allowances.get(owner)!.set(spender, amount);

    return {
      hash: '0x' + 'b'.repeat(64),
      status: 'success',
      gasUsed: '46000',
      events: [{
        name: 'Approval',
        args: { owner, spender, value: amount.toString() },
        blockNumber: 12345679,
      }],
    };
  }

  private handleTransferFrom(
    spender: string,
    from: string,
    to: string,
    amount: bigint
  ): TransactionResult {
    const allowances = this.state.get('allowances') as Map<string, Map<string, bigint>>;
    const balances = this.state.get('balances') as Map<string, bigint>;

    const allowance = allowances.get(from)?.get(spender) || BigInt(0);
    const fromBalance = balances.get(from) || BigInt(0);

    if (allowance < amount) {
      return {
        hash: '0x' + 'c'.repeat(64),
        status: 'failed',
        error: 'ERC20: insufficient allowance',
      };
    }

    if (fromBalance < amount) {
      return {
        hash: '0x' + 'd'.repeat(64),
        status: 'failed',
        error: 'ERC20: transfer amount exceeds balance',
      };
    }

    // Update state
    allowances.get(from)!.set(spender, allowance - amount);
    balances.set(from, fromBalance - amount);
    balances.set(to, (balances.get(to) || BigInt(0)) + amount);

    return {
      hash: '0x' + 'e'.repeat(64),
      status: 'success',
      gasUsed: '65000',
      events: [{
        name: 'Transfer',
        args: { from, to, value: amount.toString() },
        blockNumber: 12345680,
      }],
    };
  }

  private handleMint(to: string, amount: bigint): TransactionResult {
    const balances = this.state.get('balances') as Map<string, bigint>;
    balances.set(to, (balances.get(to) || BigInt(0)) + amount);

    const totalSupply = this.state.get('totalSupply') as bigint;
    this.state.set('totalSupply', totalSupply + amount);

    return {
      hash: '0x' + 'f'.repeat(64),
      status: 'success',
      gasUsed: '51000',
      events: [{
        name: 'Transfer',
        args: { from: '0x0000000000000000000000000000000000000000', to, value: amount.toString() },
        blockNumber: 12345681,
      }],
    };
  }

  // Set balance for testing
  setBalance(address: string, amount: bigint): void {
    const balances = this.state.get('balances') as Map<string, bigint>;
    balances.set(address, amount);
  }
}

// ============================================
// 3. Smart Contract Test Helper
// ============================================

class SmartContractTestHelper {
  private page: Page;
  private contract: MockContractInterface;

  constructor(page: Page, contract: MockContractInterface) {
    this.page = page;
    this.contract = contract;
  }

  // Test token transfer through UI
  async testTokenTransfer(
    recipient: string,
    amount: string,
    expectedSuccess: boolean
  ): Promise<void> {
    // Fill transfer form
    await this.page.fill('[data-testid="recipient-address"]', recipient);
    await this.page.fill('[data-testid="transfer-amount"]', amount);

    // Click transfer button
    await this.page.click('[data-testid="transfer-button"]');

    // Wait for transaction
    if (expectedSuccess) {
      await expect(this.page.locator('.success-message')).toBeVisible();
    } else {
      await expect(this.page.locator('.error-message')).toBeVisible();
    }
  }

  // Test approval flow
  async testApprovalFlow(
    spender: string,
    amount: string
  ): Promise<void> {
    await this.page.fill('[data-testid="spender-address"]', spender);
    await this.page.fill('[data-testid="approval-amount"]', amount);
    await this.page.click('[data-testid="approve-button"]');

    await expect(this.page.locator('.approval-success')).toBeVisible();
  }

  // Verify balance display
  async verifyBalanceDisplay(expectedBalance: string): Promise<void> {
    const balanceText = await this.page.locator('[data-testid="token-balance"]').textContent();
    expect(balanceText).toContain(expectedBalance);
  }
}

// ============================================
// 4. ERC-20 Token ABI (Partial)
// ============================================

const ERC20_ABI: ContractABI[] = [
  { name: 'name', type: 'function', inputs: [], outputs: [{ name: '', type: 'string' }], stateMutability: 'view' },
  { name: 'symbol', type: 'function', inputs: [], outputs: [{ name: '', type: 'string' }], stateMutability: 'view' },
  { name: 'decimals', type: 'function', inputs: [], outputs: [{ name: '', type: 'uint8' }], stateMutability: 'view' },
  { name: 'totalSupply', type: 'function', inputs: [], outputs: [{ name: '', type: 'uint256' }], stateMutability: 'view' },
  { name: 'balanceOf', type: 'function', inputs: [{ name: 'account', type: 'address' }], outputs: [{ name: '', type: 'uint256' }], stateMutability: 'view' },
  { name: 'transfer', type: 'function', inputs: [{ name: 'to', type: 'address' }, { name: 'amount', type: 'uint256' }], stateMutability: 'nonpayable' },
  { name: 'approve', type: 'function', inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }], stateMutability: 'nonpayable' },
  { name: 'transferFrom', type: 'function', inputs: [{ name: 'from', type: 'address' }, { name: 'to', type: 'address' }, { name: 'amount', type: 'uint256' }], stateMutability: 'nonpayable' },
];

// ============================================
// 5. Playwright Tests
// ============================================

test.describe('Smart Contract Testing', () => {
  let contract: MockContractInterface;

  test.beforeEach(() => {
    contract = new MockContractInterface(
      '0x1234567890123456789012345678901234567890',
      ERC20_ABI
    );
  });

  test('should read token metadata', async () => {
    const name = await contract.read('name', []);
    const symbol = await contract.read('symbol', []);
    const decimals = await contract.read('decimals', []);

    expect(name).toBe('Test Token');
    expect(symbol).toBe('TEST');
    expect(decimals).toBe(18);
  });

  test('should transfer tokens successfully', async () => {
    const sender = '0xSender';
    const recipient = '0xRecipient';
    const amount = BigInt('1000000000000000000'); // 1 token

    // Setup: Give sender some tokens
    contract.setBalance(sender, BigInt('10000000000000000000')); // 10 tokens

    // Execute transfer
    const result = await contract.write(
      { method: 'transfer', args: [recipient, amount.toString()] },
      sender
    );

    expect(result.status).toBe('success');
    expect(result.events?.[0].name).toBe('Transfer');

    // Verify balances
    const senderBalance = await contract.read('balanceOf', [sender]);
    const recipientBalance = await contract.read('balanceOf', [recipient]);

    expect(senderBalance).toBe(BigInt('9000000000000000000')); // 9 tokens
    expect(recipientBalance).toBe(amount);
  });

  test('should fail transfer with insufficient balance', async () => {
    const sender = '0xPoorSender';
    const recipient = '0xRecipient';
    const amount = BigInt('1000000000000000000');

    // Sender has no tokens
    const result = await contract.write(
      { method: 'transfer', args: [recipient, amount.toString()] },
      sender
    );

    expect(result.status).toBe('failed');
    expect(result.error).toContain('exceeds balance');
  });

  test('should approve and transferFrom', async () => {
    const owner = '0xOwner';
    const spender = '0xSpender';
    const recipient = '0xRecipient';
    const amount = BigInt('500000000000000000'); // 0.5 tokens

    // Setup
    contract.setBalance(owner, BigInt('10000000000000000000'));

    // Approve
    const approveResult = await contract.write(
      { method: 'approve', args: [spender, amount.toString()] },
      owner
    );
    expect(approveResult.status).toBe('success');

    // Check allowance
    const allowance = await contract.read('allowance', [owner, spender]);
    expect(allowance).toBe(amount);

    // TransferFrom
    const transferResult = await contract.write(
      { method: 'transferFrom', args: [owner, recipient, amount.toString()] },
      spender
    );
    expect(transferResult.status).toBe('success');

    // Verify final balances
    const recipientBalance = await contract.read('balanceOf', [recipient]);
    expect(recipientBalance).toBe(amount);
  });
});

/**
 * EXERCISE:
 * 1. Test ERC-721 (NFT) minting and transfers
 * 2. Test contract reverts with proper error messages
 * 3. Test gas estimation for transactions
 * 4. Test event emission and filtering
 * 5. Test contract upgrades (proxy patterns)
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why is smart contract testing critical?
 * A1: Smart contracts are immutable once deployed. Bugs cannot
 *     be fixed, and vulnerabilities can lead to loss of funds.
 *     Thorough testing before deployment is essential.
 *
 * Q2: How do you test contract interactions in Playwright?
 * A2: Mock the wallet provider (window.ethereum), inject mock
 *     contract responses, and verify UI updates correctly
 *     based on transaction results.
 */

/**
 * LEARNING:
 * - Smart contracts are immutable - test thoroughly before deploy
 * - Test both success and failure cases
 * - Verify events are emitted correctly
 * - Test approval flows for token transfers
 *
 * ONE LINER:
 * "Smart contract testing: One bug can cost millions."
 */

export { MockContractInterface, SmartContractTestHelper, ERC20_ABI };
