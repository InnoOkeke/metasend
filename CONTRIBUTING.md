# Contributing to MetaSend

Thank you for your interest in contributing to MetaSend! This guide will help you get started with contributing to this gasless USDC transfer mobile app built on Base with Coinbase Smart Wallet integration.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Architecture](#project-architecture)
- [How to Contribute](#how-to-contribute)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Commit Message Guidelines](#commit-message-guidelines)
- [Pull Request Process](#pull-request-process)
- [Security](#security)

## Code of Conduct

This project is committed to providing a welcoming and inclusive experience for everyone. We expect all contributors to:

- Be respectful and constructive in all interactions
- Focus on what's best for the community and users
- Accept constructive criticism gracefully
- Prioritize user security and financial safety

## Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Git**
- **Coinbase Developer Platform (CDP) Account** - Required for Smart Wallet and Paymaster
- **Base Mainnet/Testnet Access** - For testing onchain functionality

### Fork and Clone

1. Fork the repository on GitHub
2. Clone your fork locally:

```bash
git clone https://github.com/YOUR_USERNAME/metasend.git
cd metasend
```

3. Add the upstream remote:

```bash
git remote add upstream https://github.com/InnoOkeke/metasend.git
```

## Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

Fill in the required environment variables:

```env
# Coinbase Developer Platform (Required for Smart Wallet + Paymaster)
CDP_API_KEY=your_cdp_api_key_here
CDP_API_SECRET=your_cdp_api_secret_here

# Email Service (for notifications)
EMAIL_SERVICE_API_KEY=your_email_service_key
EMAIL_FROM=noreply@metasend.app

# Database (development uses in-memory, production uses external DB)
DATABASE_URL=your_database_url

# Base Network Configuration
BASE_RPC_URL=https://mainnet.base.org
BASE_SEPOLIA_RPC_URL=https://sepolia.base.org

# Escrow Contract Addresses
ESCROW_CONTRACT_MAINNET=0x...
ESCROW_CONTRACT_SEPOLIA=0x...
```

**Getting CDP Credentials:**
1. Sign up at [Coinbase Developer Platform](https://www.coinbase.com/developer-platform)
2. Create a new project
3. Generate API keys for Smart Wallet and Paymaster
4. Enable Base mainnet and/or testnet access

### 3. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000` (or your configured port).

## Project Architecture

### Directory Structure

```
metasend/
├── src/
│   ├── components/          # React Native components
│   ├── services/            # Core business logic
│   │   ├── UserDirectoryService.ts
│   │   ├── EscrowService.ts
│   │   ├── PendingTransferService.ts
│   │   ├── UnifiedSendService.ts
│   │   ├── EmailNotificationService.ts
│   │   └── BackgroundTaskService.ts
│   ├── hooks/               # Custom React hooks
│   ├── utils/               # Utility functions
│   ├── types/               # TypeScript type definitions
│   ├── contracts/           # Smart contract ABIs
│   └── config/              # Configuration files
├── tests/                   # Test suites
├── docs/                    # Additional documentation
└── scripts/                 # Build and deployment scripts
```

### Key Technologies

- **Coinbase Smart Wallet**: Embedded wallet with OAuth authentication
- **ERC-4337 Account Abstraction**: UserOperations for gasless transactions
- **Coinbase Paymaster**: Sponsored transaction fees
- **Base L2**: Fast, low-cost transactions
- **Shared Escrow Contract**: On-chain pending transfer storage

## How to Contribute

### Areas Where Help is Needed

#### 1. Smart Contract Improvements
- Security audits of escrow contract
- Gas optimization for UserOperations
- Multi-signature support for large transfers
- Time-locked withdrawals

#### 2. Wallet & Authentication
- Additional wallet provider support (MetaMask, Rainbow, etc.)
- Biometric authentication
- Social recovery options
- Session management improvements

#### 3. Cross-Chain Support
- Solana integration
- Tron network support
- Bridge integrations for cross-chain transfers
- Multi-chain balance aggregation

#### 4. User Experience
- Transaction history with filtering
- Push notifications
- QR code scanning for addresses
- Contact import from phone/email

#### 5. Backend & Infrastructure
- Production database adapters (Firestore, Supabase, PostgreSQL)
- Rate limiting and DDoS protection
- Email deliverability improvements
- Background job monitoring

#### 6. Testing & Quality
- Unit test coverage improvements
- Integration tests for on-chain flows
- End-to-end testing
- Security testing

### Finding Issues

- Check [GitHub Issues](https://github.com/InnoOkeke/metasend/issues) for open tasks
- Look for issues labeled `good first issue` or `help wanted`
- Comment on an issue before starting work to avoid duplication

## Coding Standards

### TypeScript Guidelines

- Use strict TypeScript configuration
- Define interfaces for all data structures
- Avoid `any` types - use proper typing
- Use optional chaining (`?.`) and nullish coalescing (`??`)

```typescript
// Good
interface TransferRequest {
  recipientEmail: string;
  amount: string; // USDC amount as string to avoid floating point issues
  chainId: number;
}

async function createTransfer(request: TransferRequest): Promise<TransferResult> {
  const user = await userDirectory.findByEmail(request.recipientEmail);
  return {
    success: true,
    transferId: user?.walletAddress ?? null,
  };
}

// Avoid
function createTransfer(data: any) {
  return fetch('/api/transfer', data);
}
```

### Smart Wallet & Paymaster Integration

- Always validate UserOperation structure before submission
- Handle Paymaster errors gracefully with fallback to user-paid gas
- Implement proper retry logic for failed transactions
- Log all on-chain interactions for debugging

```typescript
// Example: Safe UserOperation creation
async function createUserOperation(
  to: string,
  value: bigint,
  data: string
): Promise<UserOperation> {
  const op = await smartWallet.buildUserOperation({
    target: to,
    value,
    data,
  });
  
  // Validate Paymaster sponsorship
  const paymasterData = await paymaster.getPaymasterData(op);
  if (!paymasterData) {
    throw new Error('Paymaster unavailable - transaction would require gas');
  }
  
  return { ...op, paymasterData };
}
```

### Security Best Practices

- Never commit private keys or API secrets
- Validate all email inputs
- Sanitize user-provided data before storage
- Implement rate limiting on sensitive endpoints
- Use Content Security Policy headers

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Testing On-Chain Functionality

Since MetaSend interacts with Base mainnet for real USDC transfers:

1. **Use Base Sepolia for development:**
   - Switch your CDP project to testnet mode
   - Use testnet USDC from [Base Sepolia Faucet](https://www.coinbase.com/faucets/base-sepolia-faucet)
   - Deploy test versions of escrow contracts

2. **Mock external services:**
   ```typescript
   // Mock Paymaster for unit tests
   jest.mock('../services/PaymasterService', () => ({
     getPaymasterData: jest.fn().mockResolvedValue({
       paymasterAndData: '0x...',
       preVerificationGas: '0x...',
     }),
   }));
   ```

3. **Integration testing:**
   - Use a dedicated test wallet with small amounts
   - Test on Base Sepolia before mainnet
   - Verify email notifications in test environment

### Manual Testing Checklist

Before submitting PRs that affect on-chain functionality:

- [ ] Test on Base Sepolia first
- [ ] Verify gasless transactions work
- [ ] Test email notifications
- [ ] Verify escrow claim flow
- [ ] Test refund after expiry
- [ ] Check error handling for insufficient funds
- [ ] Verify recipient onboarding flow

## Commit Message Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, semicolons)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Build process, dependencies

Scopes:
- `wallet`: Smart wallet integration
- `paymaster`: Paymaster service
- `escrow`: Escrow contract interactions
- `email`: Email notification service
- `ui`: User interface components
- `auth`: Authentication

Examples:
```
feat(wallet): add MetaMask wallet support

fix(paymaster): handle sponsorship failures gracefully

docs: update CDP setup instructions

test(escrow): add unit tests for claim flow
```

## Pull Request Process

1. **Create a feature branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** following our coding standards

3. **Write or update tests** as needed

4. **Update documentation** if your changes affect usage

5. **Commit with conventional commit messages**

6. **Push to your fork:**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Open a Pull Request** against the `main` branch

### PR Requirements

- [ ] Description explains what changed and why
- [ ] All tests pass
- [ ] Code follows TypeScript style guidelines
- [ ] Documentation updated if needed
- [ ] No secrets or API keys committed
- [ ] Tested on Base Sepolia (for on-chain changes)

### PR Review Process

- Maintainers will review within 48-72 hours
- Address review comments promptly
- Squash commits if requested
- Ensure CI checks pass before merging

## Security

### Reporting Vulnerabilities

If you discover a security vulnerability:

1. **DO NOT** open a public issue
2. Email security concerns to: [security@metasend.app](mailto:security@metasend.app)
3. Include detailed reproduction steps
4. Allow 72 hours for initial response
5. We will coordinate disclosure timeline with you

### Security Considerations

This app handles real money (USDC). All contributors must:

- Understand ERC-4337 Account Abstraction basics
- Be familiar with smart contract security
- Never test with mainnet funds without explicit permission
- Report any suspicious activity immediately

## Questions?

- Open a [GitHub Discussion](https://github.com/InnoOkeke/metasend/discussions)
- Join our community chat (link TBD)
- Email: [dev@metasend.app](mailto:dev@metasend.app)

## License

By contributing to MetaSend, you agree that your contributions will be licensed under the MIT License.

---

Thank you for helping make MetaSend better! 🚀
