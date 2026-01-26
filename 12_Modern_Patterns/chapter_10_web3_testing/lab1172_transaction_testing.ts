/**
 * Lab 1172: Blockchain Transaction Testing
 *
 * CONCEPT:
 * Blockchain transactions are irreversible operations that modify state.
 * Testing transactions requires verifying gas estimation, confirmation,
 * receipt validation, and handling reverts and failures.
 *
 * BULLET POINTS:
 * - Gas estimation: Predict transaction cost before sending
 * - Transaction lifecycle: Pending → Confirmed → Finalized
 * - Receipt validation: Check status, logs, gas used
 * - Reverts: Handle failed transactions with error messages
 * - Nonce management: Ensure correct transaction ordering
 *
 * EXAMPLES:
 * - Test ETH transfer
 * - Test token approval and transfer
 * - Test contract deployment
 */

import { test, expect, Page } from '@playwright/test';

// ============================================
// 1. Transaction Types
// ============================================

interface Transaction {
  from: string;
  to: string;
  value: string; // Wei
  data?: string; // Contract call data
  gasLimit?: string;
  gasPrice?: string;
  maxFeePerGas?: string; // EIP-1559
  maxPriorityFeePerGas?: string; // EIP-1559
  nonce?: number;
}

interface TransactionReceipt {
  transactionHash: string;
  blockNumber: number;
  blockHash: string;
  from: string;
  to: string;
  status: 0 | 1; // 0 = failed, 1 = success
  gasUsed: string;
  effectiveGasPrice: string;
  logs: TransactionLog[];
}

interface TransactionLog {
  address: string;
  topics: string[];
  data: string;
  logIndex: number;
}

interface GasEstimate {
  gasLimit: string;
  gasPrice: string;
  maxFeePerGas?: string;
  maxPriorityFeePerGas?: string;
  estimatedCost: string; // In ETH
}

// ============================================
// 2. Transaction Builder
// ============================================

class TransactionBuilder {
  private tx: Partial<Transaction> = {};

  from(address: string): this {
    this.tx.from = address;
    return this;
  }

  to(address: string): this {
    this.tx.to = address;
    return this;
  }

  value(wei: string): this {
    this.tx.value = wei;
    return this;
  }

  valueInEth(eth: number): this {
    // Convert ETH to Wei (1 ETH = 10^18 Wei)
    this.tx.value = BigInt(Math.floor(eth * 1e18)).toString();
    return this;
  }

  data(calldata: string): this {
    this.tx.data = calldata;
    return this;
  }

  gasLimit(limit: string): this {
    this.tx.gasLimit = limit;
    return this;
  }

  nonce(n: number): this {
    this.tx.nonce = n;
    return this;
  }

  build(): Transaction {
    if (!this.tx.from || !this.tx.to) {
      throw new Error('Transaction requires from and to addresses');
    }
    return this.tx as Transaction;
  }
}

// ============================================
// 3. Transaction Tester
// ============================================

class TransactionTester {
  private pendingTxs: Map<string, Transaction> = new Map();
  private receipts: Map<string, TransactionReceipt> = new Map();
  private nonces: Map<string, number> = new Map();

  // Estimate gas for transaction
  async estimateGas(tx: Transaction): Promise<GasEstimate> {
    // Mock gas estimation
    const gasLimit = tx.data ? '100000' : '21000'; // Contract call vs simple transfer
    const gasPrice = '20000000000'; // 20 Gwei
    const maxFeePerGas = '30000000000'; // 30 Gwei
    const maxPriorityFeePerGas = '2000000000'; // 2 Gwei

    const estimatedCostWei = BigInt(gasLimit) * BigInt(gasPrice);
    const estimatedCostEth = Number(estimatedCostWei) / 1e18;

    return {
      gasLimit,
      gasPrice,
      maxFeePerGas,
      maxPriorityFeePerGas,
      estimatedCost: estimatedCostEth.toFixed(6),
    };
  }

  // Send transaction
  async sendTransaction(tx: Transaction): Promise<string> {
    // Validate transaction
    this.validateTransaction(tx);

    // Get nonce
    const nonce = this.getNextNonce(tx.from);
    tx.nonce = nonce;

    // Generate mock transaction hash
    const txHash = '0x' + this.generateHash();

    // Store pending transaction
    this.pendingTxs.set(txHash, tx);

    console.log(`📤 Transaction sent: ${txHash}`);
    console.log(`   From: ${tx.from}`);
    console.log(`   To: ${tx.to}`);
    console.log(`   Value: ${tx.value} wei`);

    return txHash;
  }

  // Wait for transaction confirmation
  async waitForConfirmation(
    txHash: string,
    confirmations: number = 1
  ): Promise<TransactionReceipt> {
    const tx = this.pendingTxs.get(txHash);
    if (!tx) {
      throw new Error(`Transaction not found: ${txHash}`);
    }

    // Simulate mining delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Generate receipt
    const receipt: TransactionReceipt = {
      transactionHash: txHash,
      blockNumber: 12345678 + Math.floor(Math.random() * 100),
      blockHash: '0x' + this.generateHash(),
      from: tx.from,
      to: tx.to,
      status: 1, // Success
      gasUsed: tx.gasLimit || '21000',
      effectiveGasPrice: '20000000000',
      logs: [],
    };

    this.receipts.set(txHash, receipt);
    this.pendingTxs.delete(txHash);

    console.log(`✅ Transaction confirmed in block ${receipt.blockNumber}`);

    return receipt;
  }

  // Get transaction receipt
  async getReceipt(txHash: string): Promise<TransactionReceipt | null> {
    return this.receipts.get(txHash) || null;
  }

  // Validate transaction
  private validateTransaction(tx: Transaction): void {
    if (!tx.from) throw new Error('Missing from address');
    if (!tx.to) throw new Error('Missing to address');
    if (!tx.from.startsWith('0x')) throw new Error('Invalid from address');
    if (!tx.to.startsWith('0x')) throw new Error('Invalid to address');
  }

  // Get next nonce for address
  private getNextNonce(address: string): number {
    const current = this.nonces.get(address) || 0;
    this.nonces.set(address, current + 1);
    return current;
  }

  // Generate random hash
  private generateHash(): string {
    return Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
  }
}

// ============================================
// 4. Transaction Test Helper
// ============================================

class TransactionTestHelper {
  private tester: TransactionTester;

  constructor() {
    this.tester = new TransactionTester();
  }

  // Test simple ETH transfer
  async testEthTransfer(
    from: string,
    to: string,
    amountEth: number
  ): Promise<{ success: boolean; receipt: TransactionReceipt }> {
    const tx = new TransactionBuilder()
      .from(from)
      .to(to)
      .valueInEth(amountEth)
      .build();

    // Estimate gas
    const estimate = await this.tester.estimateGas(tx);
    console.log(`⛽ Estimated gas cost: ${estimate.estimatedCost} ETH`);

    // Send transaction
    const txHash = await this.tester.sendTransaction(tx);

    // Wait for confirmation
    const receipt = await this.tester.waitForConfirmation(txHash);

    return {
      success: receipt.status === 1,
      receipt,
    };
  }

  // Test transaction with expected revert
  async testRevert(
    tx: Transaction,
    expectedError: string
  ): Promise<{ reverted: boolean; error?: string }> {
    try {
      const txHash = await this.tester.sendTransaction(tx);
      await this.tester.waitForConfirmation(txHash);
      return { reverted: false };
    } catch (error: any) {
      const reverted = error.message.includes(expectedError);
      return { reverted, error: error.message };
    }
  }

  // Test gas estimation accuracy
  async testGasEstimation(tx: Transaction): Promise<{
    estimated: string;
    actual: string;
    accurate: boolean;
  }> {
    const estimate = await this.tester.estimateGas(tx);
    const txHash = await this.tester.sendTransaction({
      ...tx,
      gasLimit: estimate.gasLimit,
    });
    const receipt = await this.tester.waitForConfirmation(txHash);

    const estimatedGas = BigInt(estimate.gasLimit);
    const actualGas = BigInt(receipt.gasUsed);
    const difference = estimatedGas - actualGas;
    const percentDiff = Number(difference) / Number(estimatedGas) * 100;

    return {
      estimated: estimate.gasLimit,
      actual: receipt.gasUsed,
      accurate: percentDiff < 20, // Within 20%
    };
  }
}

// ============================================
// 5. Playwright Tests
// ============================================

test.describe('Blockchain Transaction Testing', () => {
  let helper: TransactionTestHelper;

  test.beforeEach(() => {
    helper = new TransactionTestHelper();
  });

  test('should send ETH transfer successfully', async () => {
    const result = await helper.testEthTransfer(
      '0xSender123456789012345678901234567890',
      '0xRecipient12345678901234567890123456',
      0.1 // 0.1 ETH
    );

    expect(result.success).toBe(true);
    expect(result.receipt.status).toBe(1);
    expect(result.receipt.transactionHash).toMatch(/^0x[a-f0-9]{64}$/);
  });

  test('should estimate gas accurately', async () => {
    const tx = new TransactionBuilder()
      .from('0xSender123456789012345678901234567890')
      .to('0xRecipient12345678901234567890123456')
      .valueInEth(0.5)
      .build();

    const result = await helper.testGasEstimation(tx);

    expect(result.accurate).toBe(true);
    console.log(`Estimated: ${result.estimated}, Actual: ${result.actual}`);
  });

  test('should handle transaction builder', () => {
    const tx = new TransactionBuilder()
      .from('0xSender')
      .to('0xRecipient')
      .valueInEth(1.5)
      .gasLimit('21000')
      .nonce(5)
      .build();

    expect(tx.from).toBe('0xSender');
    expect(tx.to).toBe('0xRecipient');
    expect(tx.value).toBe('1500000000000000000');
    expect(tx.gasLimit).toBe('21000');
    expect(tx.nonce).toBe(5);
  });

  test('should validate transaction receipt', async () => {
    const tester = new TransactionTester();

    const tx = new TransactionBuilder()
      .from('0xSender123456789012345678901234567890')
      .to('0xRecipient12345678901234567890123456')
      .valueInEth(0.01)
      .build();

    const txHash = await tester.sendTransaction(tx);
    const receipt = await tester.waitForConfirmation(txHash);

    // Validate receipt structure
    expect(receipt.transactionHash).toBe(txHash);
    expect(receipt.from).toBe(tx.from);
    expect(receipt.to).toBe(tx.to);
    expect(receipt.status).toBe(1);
    expect(receipt.blockNumber).toBeGreaterThan(0);
    expect(receipt.gasUsed).toBeDefined();
  });
});

/**
 * EXERCISE:
 * 1. Test ETH transfers with various amounts
 * 2. Test contract interactions (token transfers)
 * 3. Test transaction reverts and error handling
 * 4. Test gas estimation accuracy
 * 5. Test nonce management for multiple transactions
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What happens if a transaction runs out of gas?
 * A1: The transaction reverts, all state changes are undone,
 *     but the gas is still consumed. The receipt shows status=0.
 *
 * Q2: How do you handle transaction nonces?
 * A2: Each account has a nonce that increments with each transaction.
 *     Transactions must be mined in nonce order. If nonce is wrong,
 *     transaction will be stuck or rejected.
 */

/**
 * LEARNING:
 * - Always estimate gas before sending transactions
 * - Check receipt status to verify success
 * - Handle reverts gracefully with error messages
 * - Manage nonces for transaction ordering
 *
 * ONE LINER:
 * "Blockchain transactions: Irreversible, so test thoroughly."
 */

export { TransactionBuilder, TransactionTester, TransactionTestHelper };
