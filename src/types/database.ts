/**
 * Database type definitions for MetaSend
 * These can be implemented with Firebase, Supabase, MongoDB, etc.
 */

export type ChainType = "base";

export type User = {
  userId: string;
  email: string;
  emailVerified: boolean;
  wallets: {
    base?: string;
  };
  profile: {
    displayName?: string;
    avatar?: string;
  };
  createdAt: string;
  lastLoginAt: string;
};

export type PendingTransferStatus = "pending" | "claimed" | "cancelled" | "expired";

export type PendingTransfer = {
  transferId: string;
  recipientEmail: string;
  senderUserId: string;
  senderEmail: string;
  senderName?: string;

  // Transfer details
  amount: string;
  token: string;
  tokenAddress: string;
  chain: ChainType;
  decimals: number;

  // Status
  status: PendingTransferStatus;

  // Escrow wallet (holds funds)
  escrowAddress?: string;
  escrowPrivateKeyEncrypted?: string;
  transactionHash?: string; // Deprecated legacy field

  // Shared escrow metadata
  escrowTransferId?: string;
  escrowTxHash?: string;
  escrowStatus?: "pending" | "claimed" | "refunded" | "expired";
  recipientHash?: string;
  recipientWallet?: string;
  lastChainSyncAt?: string;

  // Metadata
  message?: string;
  createdAt: string;
  expiresAt: string;
  claimedAt?: string;
  claimedByUserId?: string;
  claimTransactionHash?: string;
};

export type Contact = {
  userId: string;
  recipientEmail: string;
  recipientUserId?: string;
  recipientName?: string;
  lastSentAt: string;
  totalSent: number;
  favorite: boolean;
};

export type TransferNotification = {
  notificationId: string;
  userId: string;
  type: "transfer_received" | "transfer_sent" | "pending_claimed" | "pending_expired" | "invite_sent";
  title: string;
  message: string;
  metadata: Record<string, any>;
  read: boolean;
  createdAt: string;
};

export type PaymentRequestStatus = "pending" | "paid" | "cancelled" | "expired";

export type PaymentRequest = {
  requestId: string;
  creatorUserId: string;
  creatorEmail: string;
  creatorName?: string;

  // Request details
  amount: string;
  token: string;
  chain: ChainType;
  description: string;

  // Payer info
  payerEmail?: string;
  payerUserId?: string;
  payerName?: string;

  // Status
  status: PaymentRequestStatus;

  // Payment info
  paidAt?: string;
  transactionHash?: string;

  // Metadata
  createdAt: string;
  expiresAt?: string;
  metadata?: Record<string, any>;
};

export type TipJarStatus = "active" | "paused" | "closed";

export type TipJar = {
  jarId: string;
  creatorUserId: string;
  creatorEmail: string;
  creatorName?: string;
  creatorAvatar?: string;

  // Jar details
  title: string;
  description?: string;
  username?: string;
  socialLinks?: {
    twitter?: string;
    farcaster?: string;
    instagram?: string;
    website?: string;
  };
  walletAddresses?: {
    base?: string;
  };
  suggestedAmounts: number[]; // e.g., [1, 5, 10, 25]
  acceptedTokens: { token: string; chain: ChainType }[];

  // Status
  status: TipJarStatus;
  totalTipsReceived: number;
  tipCount: number;

  // Metadata
  createdAt: string;
  updatedAt: string;
};

export type Tip = {
  tipId: string;
  jarId: string;

  // Tipper info
  tipperUserId?: string;
  tipperEmail?: string;
  tipperName?: string;
  isAnonymous: boolean;

  // Tip details
  amount: string;
  token: string;
  chain: ChainType;
  message?: string;

  // Transaction
  transactionHash: string;

  // Metadata
  createdAt: string;
};

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

export type InvoiceItem = {
  description: string;
  quantity: number;
  unitPrice: string;
  amount: string;
};

export type Invoice = {
  invoiceId: string;
  invoiceNumber: string;

  // Creator (merchant)
  creatorUserId: string;
  creatorEmail: string;
  creatorName?: string;
  creatorAddress?: string;

  // Client
  clientEmail: string;
  clientUserId?: string;
  clientName?: string;
  clientAddress?: string;

  // Invoice details
  items: InvoiceItem[];
  subtotal: string;
  tax?: string;
  taxRate?: string;
  total: string;
  token: string;
  chain: ChainType;

  // Status
  status: InvoiceStatus;

  // Dates
  issueDate: string;
  dueDate: string;
  paidAt?: string;

  // Payment
  transactionHash?: string;

  // Metadata
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type GiftTheme = "birthday" | "anniversary" | "holiday" | "thank_you" | "congratulations" | "red_envelope" | "custom";
export type GiftStatus = "pending" | "claimed" | "expired" | "cancelled";

export type CryptoGift = {
  giftId: string;

  // Sender
  senderUserId: string;
  senderEmail: string;
  senderName?: string;

  // Recipient
  recipientEmail: string;
  recipientUserId?: string;
  recipientName?: string;

  // Gift details
  amount: string;
  token: string;
  chain: ChainType;
  theme: GiftTheme;
  message?: string;

  // Gift claim code
  giftCode: string; // Format: GIFT-THEME-RANDOM (e.g., GIFT-BDAY-X7K9M2)

  // Link to pending transfer (for unregistered recipients)
  pendingTransferId?: string;

  // Escrow (for unclaimed gifts) - Legacy
  escrowAddress?: string;
  escrowPrivateKeyEncrypted?: string;

  // Status
  status: GiftStatus;

  // Transaction
  transactionHash?: string;
  claimTransactionHash?: string;

  // Dates
  createdAt: string;
  expiresAt?: string;
  claimedAt?: string;
};

export type Gift = CryptoGift;

export type BillCategory = "airtime" | "data" | "electricity" | "tv" | "internet";
export type BillStatus = "pending" | "processing" | "success" | "failed";

export type BillPayment = {
  billId: string;
  userId: string;

  // Provider details
  provider: string; // e.g., "reloadly", "vtpass"
  category: BillCategory;
  productCode: string;

  // Payment details
  amount: string; // USDC amount
  amountLocal: string; // Amount in local currency (e.g., NGN)
  currencyLocal: string;
  exchangeRate: string;

  // Target (phone number, meter number, smartcard number)
  targetNumber: string;

  // Status
  status: BillStatus;
  externalReference?: string;

  transactionHash?: string; // USDC deduction tx

  createdAt: string;
  updatedAt: string;
};

export type CashReserveStrategy = "conservative" | "balanced" | "max_yield";

export type CashReserveProfile = {
  userId: string;
  isEnabled: boolean;
  strategy: CashReserveStrategy;
  minBalanceBuffer: string; // Amount of USDC to keep liquid in main wallet
  totalAllocated: string;
  totalEarnings: string;
  createdAt: string;
  updatedAt: string;
};

export type CashReserveAllocation = {
  allocationId: string;
  userId: string;
  protocol: "aave" | "moonwell" | "compound";
  token: string; // e.g. "USDC"
  amount: string;
  apy: string; // e.g. "0.05" for 5%
  status: "active" | "redeemed";
  earned: string;
  createdAt: string;
  updatedAt: string;
};

