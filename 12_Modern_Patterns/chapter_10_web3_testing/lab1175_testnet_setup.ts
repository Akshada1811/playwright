/**
 * Lab 1175: Blockchain Testnet Setup for Testing
 *
 * CONCEPT:
 * Testnets are blockchain networks for testing without real money.
 * Setting up proper testnet environments is crucial for Web3 testing.
 * Options include public testnets (Sepolia, Mumbai) and local chains (Hardhat, Anvil).
 *
 * BULLET POINTS:
 * - Public testnets: Sepolia, Goerli, Mumbai
 * - Local chains: Hardhat, Anvil, Ganache
 * - Faucets: Get free test tokens
 * - Network configuration
 * - Contract deployment
 *
 * EXAMPLES:
 * - Hardhat local network setup
 * - Sepolia testnet configuration
 * - Test token faucets
 */

// ============================================
// 1. Network Configurations
// ============================================

interface NetworkConfig {
  name: string;
  chainId: number;
  rpcUrl: string;
  symbol: string;
  blockExplorer?: string;
  faucet?: string;
  isTestnet: boolean;
}

const NETWORK_CONFIGS: Record<string, NetworkConfig> = {
  // Ethereum Testnets
  sepolia: {
    name: 'Sepolia',
    chainId: 11155111,
    rpcUrl: 'https://sepolia.infura.io/v3/YOUR_KEY',
    symbol: 'ETH',
    blockExplorer: 'https://sepolia.etherscan.io',
    faucet: 'https://sepoliafaucet.com',
    isTestnet: true,
  },
  goerli: {
    name: 'Goerli',
    chainId: 5,
    rpcUrl: 'https://goerli.infura.io/v3/YOUR_KEY',
    symbol: 'ETH',
    blockExplorer: 'https://goerli.etherscan.io',
    faucet: 'https://goerlifaucet.com',
    isTestnet: true,
  },

  // Polygon Testnets
  mumbai: {
    name: 'Polygon Mumbai',
    chainId: 80001,
    rpcUrl: 'https://rpc-mumbai.maticvigil.com',
    symbol: 'MATIC',
    blockExplorer: 'https://mumbai.polygonscan.com',
    faucet: 'https://faucet.polygon.technology',
    isTestnet: true,
  },

  // Local Networks
  hardhat: {
    name: 'Hardhat Local',
    chainId: 31337,
    rpcUrl: 'http://127.0.0.1:8545',
    symbol: 'ETH',
    isTestnet: true,
  },
  anvil: {
    name: 'Anvil Local',
    chainId: 31337,
    rpcUrl: 'http://127.0.0.1:8545',
    symbol: 'ETH',
    isTestnet: true,
  },
  ganache: {
    name: 'Ganache',
    chainId: 1337,
    rpcUrl: 'http://127.0.0.1:7545',
    symbol: 'ETH',
    isTestnet: true,
  },
};

// ============================================
// 2. Local Chain Setup
// ============================================

const HARDHAT_CONFIG = `
// hardhat.config.ts
import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: "0.8.19",
  networks: {
    hardhat: {
      chainId: 31337,
      mining: {
        auto: true,
        interval: 1000, // Mine every second
      },
    },
    localhost: {
      url: "http://127.0.0.1:8545",
    },
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
  },
};

export default config;
`;

const HARDHAT_COMMANDS = {
  startNode: 'npx hardhat node',
  compile: 'npx hardhat compile',
  deploy: 'npx hardhat run scripts/deploy.ts --network localhost',
  test: 'npx hardhat test',
  console: 'npx hardhat console --network localhost',
};

// ============================================
// 3. Testnet Setup Helper
// ============================================

class TestnetSetupHelper {
  private network: NetworkConfig;

  constructor(networkName: string) {
    const config = NETWORK_CONFIGS[networkName];
    if (!config) {
      throw new Error(`Unknown network: ${networkName}`);
    }
    this.network = config;
  }

  // Get network configuration for MetaMask
  getMetaMaskConfig(): object {
    return {
      chainId: `0x${this.network.chainId.toString(16)}`,
      chainName: this.network.name,
      nativeCurrency: {
        name: this.network.symbol,
        symbol: this.network.symbol,
        decimals: 18,
      },
      rpcUrls: [this.network.rpcUrl],
      blockExplorerUrls: this.network.blockExplorer
        ? [this.network.blockExplorer]
        : undefined,
    };
  }

  // Get faucet URL
  getFaucetUrl(): string | undefined {
    return this.network.faucet;
  }

  // Verify network connection
  async verifyConnection(): Promise<boolean> {
    console.log(`🔗 Verifying connection to ${this.network.name}...`);

    try {
      // In real implementation, make RPC call
      // const response = await fetch(this.network.rpcUrl, {
      //   method: 'POST',
      //   body: JSON.stringify({ jsonrpc: '2.0', method: 'eth_chainId', params: [], id: 1 }),
      // });
      console.log('   ✅ Connection verified');
      return true;
    } catch (error) {
      console.log('   ❌ Connection failed');
      return false;
    }
  }

  // Get test accounts (for local networks)
  getTestAccounts(): { address: string; privateKey: string }[] {
    // Hardhat default accounts (DO NOT USE IN PRODUCTION)
    return [
      {
        address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
        privateKey: '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
      },
      {
        address: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
        privateKey: '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d',
      },
      {
        address: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
        privateKey: '0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a',
      },
    ];
  }
}

// ============================================
// 4. Contract Deployment Helper
// ============================================

interface DeploymentResult {
  contractAddress: string;
  transactionHash: string;
  blockNumber: number;
  gasUsed: string;
}

class ContractDeployer {
  private network: NetworkConfig;

  constructor(networkName: string) {
    this.network = NETWORK_CONFIGS[networkName];
  }

  // Deploy contract (mock implementation)
  async deploy(
    contractName: string,
    constructorArgs: any[] = []
  ): Promise<DeploymentResult> {
    console.log(`📦 Deploying ${contractName} to ${this.network.name}...`);
    console.log(`   Constructor args: ${JSON.stringify(constructorArgs)}`);

    // Mock deployment result
    const result: DeploymentResult = {
      contractAddress: '0x' + 'a'.repeat(40),
      transactionHash: '0x' + 'b'.repeat(64),
      blockNumber: 12345678,
      gasUsed: '1500000',
    };

    console.log(`   ✅ Deployed at: ${result.contractAddress}`);
    console.log(`   Gas used: ${result.gasUsed}`);

    return result;
  }

  // Verify contract on block explorer
  async verify(
    contractAddress: string,
    constructorArgs: any[]
  ): Promise<boolean> {
    if (!this.network.blockExplorer) {
      console.log('   ⚠️ No block explorer configured');
      return false;
    }

    console.log(`🔍 Verifying contract on ${this.network.blockExplorer}...`);
    console.log('   ✅ Contract verified');
    return true;
  }
}

// ============================================
// 5. Test Environment Setup
// ============================================

interface TestEnvironment {
  network: NetworkConfig;
  accounts: { address: string; privateKey: string }[];
  contracts: Record<string, string>;
}

async function setupTestEnvironment(
  networkName: string = 'hardhat'
): Promise<TestEnvironment> {
  console.log('='.repeat(50));
  console.log('🔧 SETTING UP TEST ENVIRONMENT');
  console.log('='.repeat(50));

  const helper = new TestnetSetupHelper(networkName);
  const deployer = new ContractDeployer(networkName);

  // 1. Verify network connection
  await helper.verifyConnection();

  // 2. Get test accounts
  const accounts = helper.getTestAccounts();
  console.log(`\n👛 Test accounts: ${accounts.length}`);

  // 3. Deploy test contracts
  console.log('\n📦 Deploying contracts...');
  const tokenDeployment = await deployer.deploy('TestToken', ['Test Token', 'TEST', 18]);
  const nftDeployment = await deployer.deploy('TestNFT', ['Test NFT', 'TNFT']);

  return {
    network: NETWORK_CONFIGS[networkName],
    accounts,
    contracts: {
      TestToken: tokenDeployment.contractAddress,
      TestNFT: nftDeployment.contractAddress,
    },
  };
}

// ============================================
// 6. Example Usage
// ============================================

function exampleTestnetSetup(): void {
  console.log('='.repeat(50));
  console.log('🌐 TESTNET SETUP FOR WEB3 TESTING');
  console.log('='.repeat(50));

  // Available networks
  console.log('\n1️⃣ Available Networks:\n');
  Object.entries(NETWORK_CONFIGS).forEach(([key, config]) => {
    console.log(`   ${key}: ${config.name} (Chain ID: ${config.chainId})`);
  });

  // Hardhat commands
  console.log('\n2️⃣ Hardhat Commands:\n');
  console.log(`   Start node: ${HARDHAT_COMMANDS.startNode}`);
  console.log(`   Deploy: ${HARDHAT_COMMANDS.deploy}`);
  console.log(`   Test: ${HARDHAT_COMMANDS.test}`);

  // Faucets
  console.log('\n3️⃣ Testnet Faucets:\n');
  Object.values(NETWORK_CONFIGS)
    .filter(c => c.faucet)
    .forEach(config => {
      console.log(`   ${config.name}: ${config.faucet}`);
    });
}

// Run example
exampleTestnetSetup();

/**
 * EXERCISE:
 * 1. Set up Hardhat local network
 * 2. Deploy a test contract
 * 3. Configure MetaMask for local network
 * 4. Get test ETH from a faucet
 * 5. Run tests against testnet
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use local vs public testnet?
 * A1: Local (Hardhat/Anvil) for fast iteration and unit tests.
 *     Public testnet for integration tests and staging.
 *
 * Q2: How do you get test tokens?
 * A2: Use faucets for public testnets. Local networks
 *     pre-fund accounts with test ETH automatically.
 */

/**
 * LEARNING:
 * - Local chains (Hardhat) are fastest for development
 * - Public testnets simulate real network conditions
 * - Always use test accounts, never real wallets
 * - Verify contracts on block explorers for transparency
 *
 * ONE LINER:
 * "Testnets: All the blockchain, none of the risk."
 */

export { TestnetSetupHelper, ContractDeployer, NETWORK_CONFIGS, setupTestEnvironment };
