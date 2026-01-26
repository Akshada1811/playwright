/**
 * Lab 1176: Gas Optimization Testing
 *
 * CONCEPT:
 * Gas is the fee paid for blockchain transactions. Testing gas usage
 * ensures transactions are cost-effective and won't fail due to
 * insufficient gas. This lab covers gas estimation, optimization, and testing.
 *
 * BULLET POINTS:
 * - Gas estimation and limits
 * - EIP-1559 fee structure
 * - Gas optimization patterns
 * - Testing gas consumption
 * - Handling gas price volatility
 *
 * EXAMPLES:
 * - Gas estimation testing
 * - Transaction cost analysis
 * - Gas optimization verification
 */

// ============================================
// 1. Gas Concepts
// ============================================

/*
Gas Terminology:
- Gas: Unit of computation on Ethereum
- Gas Limit: Maximum gas willing to spend
- Gas Price: Price per unit of gas (in Gwei)
- Gas Used: Actual gas consumed
- Transaction Fee: Gas Used × Gas Price

EIP-1559 (Post London Fork):
- Base Fee: Minimum fee, burned
- Priority Fee (Tip): Goes to miner/validator
- Max Fee: Maximum willing to pay
- Actual Fee: Base Fee + Priority Fee
*/

interface GasEstimate {
  gasLimit: bigint;
  gasPrice: bigint;        // Legacy
  maxFeePerGas: bigint;    // EIP-1559
  maxPriorityFeePerGas: bigint; // EIP-1559
  estimatedCostWei: bigint;
  estimatedCostEth: number;
}

interface GasReport {
  functionName: string;
  gasUsed: bigint;
  gasLimit: bigint;
  efficiency: number; // gasUsed / gasLimit
  costInEth: number;
  costInUsd: number;
}

// ============================================
// 2. Gas Estimator
// ============================================

class GasEstimator {
  private ethPriceUsd: number = 2000; // Mock ETH price

  // Estimate gas for a transaction
  async estimateGas(
    to: string,
    data: string,
    value: string = '0'
  ): Promise<GasEstimate> {
    // Mock gas estimation
    const gasLimit = data ? BigInt(100000) : BigInt(21000);
    const gasPrice = BigInt(20000000000); // 20 Gwei
    const maxFeePerGas = BigInt(30000000000); // 30 Gwei
    const maxPriorityFeePerGas = BigInt(2000000000); // 2 Gwei

    const estimatedCostWei = gasLimit * gasPrice;
    const estimatedCostEth = Number(estimatedCostWei) / 1e18;

    return {
      gasLimit,
      gasPrice,
      maxFeePerGas,
      maxPriorityFeePerGas,
      estimatedCostWei,
      estimatedCostEth,
    };
  }

  // Get current gas prices
  async getGasPrices(): Promise<{
    slow: bigint;
    standard: bigint;
    fast: bigint;
    instant: bigint;
  }> {
    // Mock gas prices (in Gwei)
    return {
      slow: BigInt(15000000000),     // 15 Gwei
      standard: BigInt(20000000000), // 20 Gwei
      fast: BigInt(30000000000),     // 30 Gwei
      instant: BigInt(50000000000),  // 50 Gwei
    };
  }

  // Calculate transaction cost
  calculateCost(gasUsed: bigint, gasPrice: bigint): {
    costWei: bigint;
    costEth: number;
    costUsd: number;
  } {
    const costWei = gasUsed * gasPrice;
    const costEth = Number(costWei) / 1e18;
    const costUsd = costEth * this.ethPriceUsd;

    return { costWei, costEth, costUsd };
  }

  // Set ETH price for USD calculations
  setEthPrice(priceUsd: number): void {
    this.ethPriceUsd = priceUsd;
  }
}

// ============================================
// 3. Gas Reporter
// ============================================

class GasReporter {
  private reports: GasReport[] = [];
  private estimator: GasEstimator;

  constructor() {
    this.estimator = new GasEstimator();
  }

  // Record gas usage for a function
  recordGasUsage(
    functionName: string,
    gasUsed: bigint,
    gasLimit: bigint,
    gasPrice: bigint
  ): GasReport {
    const { costEth, costUsd } = this.estimator.calculateCost(gasUsed, gasPrice);

    const report: GasReport = {
      functionName,
      gasUsed,
      gasLimit,
      efficiency: Number(gasUsed) / Number(gasLimit),
      costInEth: costEth,
      costInUsd: costUsd,
    };

    this.reports.push(report);
    return report;
  }

  // Generate gas report
  generateReport(): string {
    let output = '\n' + '='.repeat(60) + '\n';
    output += '⛽ GAS USAGE REPORT\n';
    output += '='.repeat(60) + '\n\n';

    output += 'Function'.padEnd(30) + 'Gas Used'.padEnd(15) + 'Cost (ETH)'.padEnd(15) + 'Cost (USD)\n';
    output += '-'.repeat(60) + '\n';

    for (const report of this.reports) {
      output += report.functionName.padEnd(30);
      output += report.gasUsed.toString().padEnd(15);
      output += report.costInEth.toFixed(6).padEnd(15);
      output += `$${report.costInUsd.toFixed(2)}\n`;
    }

    // Summary
    const totalGas = this.reports.reduce((sum, r) => sum + r.gasUsed, BigInt(0));
    const totalCostEth = this.reports.reduce((sum, r) => sum + r.costInEth, 0);
    const totalCostUsd = this.reports.reduce((sum, r) => sum + r.costInUsd, 0);

    output += '-'.repeat(60) + '\n';
    output += 'TOTAL'.padEnd(30);
    output += totalGas.toString().padEnd(15);
    output += totalCostEth.toFixed(6).padEnd(15);
    output += `$${totalCostUsd.toFixed(2)}\n`;

    return output;
  }

  // Clear reports
  clear(): void {
    this.reports = [];
  }
}

// ============================================
// 4. Gas Optimization Patterns
// ============================================

interface GasOptimization {
  name: string;
  description: string;
  gasSavings: string;
  example: string;
}

const GAS_OPTIMIZATIONS: GasOptimization[] = [
  {
    name: 'Batch Operations',
    description: 'Combine multiple operations into one transaction',
    gasSavings: '~21,000 gas per batched tx',
    example: 'batchTransfer([addr1, addr2], [amount1, amount2])',
  },
  {
    name: 'Use uint256',
    description: 'Smaller types cost more due to conversion',
    gasSavings: '~100-200 gas per operation',
    example: 'uint256 instead of uint8/uint16',
  },
  {
    name: 'Pack Storage',
    description: 'Pack multiple variables into single storage slot',
    gasSavings: '~20,000 gas per slot saved',
    example: 'struct { uint128 a; uint128 b; } // 1 slot',
  },
  {
    name: 'Use calldata',
    description: 'Use calldata instead of memory for read-only params',
    gasSavings: '~60 gas per parameter',
    example: 'function foo(bytes calldata data) external',
  },
  {
    name: 'Short-circuit',
    description: 'Put cheaper conditions first in require/if',
    gasSavings: 'Variable, depends on condition',
    example: 'require(cheapCheck && expensiveCheck)',
  },
  {
    name: 'Unchecked Math',
    description: 'Skip overflow checks when safe',
    gasSavings: '~100 gas per operation',
    example: 'unchecked { i++; }',
  },
];

// ============================================
// 5. Gas Testing Helper
// ============================================

class GasTestHelper {
  private reporter: GasReporter;
  private estimator: GasEstimator;

  constructor() {
    this.reporter = new GasReporter();
    this.estimator = new GasEstimator();
  }

  // Test gas estimation accuracy
  async testGasEstimation(
    functionName: string,
    estimatedGas: bigint,
    actualGas: bigint
  ): Promise<{ accurate: boolean; difference: number }> {
    const difference = Number(estimatedGas - actualGas);
    const percentDiff = (difference / Number(estimatedGas)) * 100;

    console.log(`⛽ Gas Test: ${functionName}`);
    console.log(`   Estimated: ${estimatedGas}`);
    console.log(`   Actual: ${actualGas}`);
    console.log(`   Difference: ${difference} (${percentDiff.toFixed(1)}%)`);

    // Consider accurate if within 10%
    const accurate = Math.abs(percentDiff) < 10;
    console.log(`   ${accurate ? '✅ Accurate' : '⚠️ Inaccurate'}`);

    return { accurate, difference: percentDiff };
  }

  // Test gas limit sufficiency
  async testGasLimit(
    functionName: string,
    gasLimit: bigint,
    gasUsed: bigint
  ): Promise<{ sufficient: boolean; headroom: number }> {
    const headroom = Number(gasLimit - gasUsed) / Number(gasLimit) * 100;

    console.log(`⛽ Gas Limit Test: ${functionName}`);
    console.log(`   Limit: ${gasLimit}`);
    console.log(`   Used: ${gasUsed}`);
    console.log(`   Headroom: ${headroom.toFixed(1)}%`);

    // Recommend at least 20% headroom
    const sufficient = headroom >= 20;
    console.log(`   ${sufficient ? '✅ Sufficient' : '⚠️ Low headroom'}`);

    return { sufficient, headroom };
  }

  // Compare gas usage between implementations
  compareGasUsage(
    baseline: { name: string; gas: bigint },
    optimized: { name: string; gas: bigint }
  ): { savings: bigint; percentSaved: number } {
    const savings = baseline.gas - optimized.gas;
    const percentSaved = Number(savings) / Number(baseline.gas) * 100;

    console.log(`⛽ Gas Comparison:`);
    console.log(`   ${baseline.name}: ${baseline.gas}`);
    console.log(`   ${optimized.name}: ${optimized.gas}`);
    console.log(`   Savings: ${savings} (${percentSaved.toFixed(1)}%)`);

    return { savings, percentSaved };
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleGasOptimization(): void {
  console.log('='.repeat(50));
  console.log('⛽ GAS OPTIMIZATION TESTING');
  console.log('='.repeat(50));

  // Gas optimizations
  console.log('\n1️⃣ Gas Optimization Patterns:\n');
  GAS_OPTIMIZATIONS.slice(0, 4).forEach(opt => {
    console.log(`   ${opt.name}`);
    console.log(`     Savings: ${opt.gasSavings}`);
  });

  // Gas reporter demo
  console.log('\n2️⃣ Gas Reporter Demo:\n');
  const reporter = new GasReporter();
  reporter.recordGasUsage('transfer', BigInt(21000), BigInt(25000), BigInt(20000000000));
  reporter.recordGasUsage('approve', BigInt(46000), BigInt(50000), BigInt(20000000000));
  reporter.recordGasUsage('swap', BigInt(150000), BigInt(200000), BigInt(20000000000));
  console.log(reporter.generateReport());

  // Gas test demo
  console.log('\n3️⃣ Gas Test Demo:\n');
  const tester = new GasTestHelper();
  tester.testGasEstimation('transfer', BigInt(25000), BigInt(21000));
}

// Run example
exampleGasOptimization();

/**
 * EXERCISE:
 * 1. Estimate gas for your contract functions
 * 2. Compare gas usage before/after optimization
 * 3. Set appropriate gas limits with headroom
 * 4. Test gas estimation accuracy
 * 5. Generate gas reports for CI/CD
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What happens if gas limit is too low?
 * A1: Transaction reverts with "out of gas" error.
 *     All state changes are undone, but gas is still consumed.
 *
 * Q2: How do you handle gas price volatility?
 * A2: Use EIP-1559 with maxFeePerGas for predictable costs.
 *     Monitor gas prices and adjust limits dynamically.
 */

/**
 * LEARNING:
 * - Always estimate gas before sending transactions
 * - Add 20-30% headroom to gas limits
 * - Use gas reporter to track costs over time
 * - Apply optimization patterns to reduce costs
 *
 * ONE LINER:
 * "Gas optimization: Every wei saved is a wei earned."
 */

export { GasEstimator, GasReporter, GasTestHelper, GAS_OPTIMIZATIONS };
