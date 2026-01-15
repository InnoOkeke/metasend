import { User, PendingTransfer, Contact, TransferNotification, Gift, TipJar, Tip, PaymentRequest, Invoice, BillPayment } from "../types/database";
import { TransferRecord } from "../types/transfers";

export class InMemoryDatabase {
  private users: Map<string, User> = new Map();
  private usersByEmail: Map<string, User> = new Map();
  private pendingTransfers: Map<string, PendingTransfer> = new Map();
  private contacts: Map<string, Contact[]> = new Map();
  private notifications: Map<string, TransferNotification[]> = new Map();
  private transferHistory: TransferRecord[] = [];

  private gifts: Map<string, Gift> = new Map();
  private tipJars: Map<string, TipJar> = new Map();
  private tips: Map<string, Tip> = new Map();
  private paymentRequests: Map<string, PaymentRequest> = new Map();
  private invoices: Map<string, Invoice> = new Map();

  async createUser(user: User): Promise<User> {
    this.users.set(user.userId, user);
    this.usersByEmail.set(user.email.toLowerCase(), user);
    return user;
  }

  async getUserById(userId: string): Promise<User | null> {
    return this.users.get(userId) || null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.usersByEmail.get(email.toLowerCase()) || null;
  }

  async getUserByWalletAddress(walletAddress: string): Promise<User | null> {
    const lowerWallet = walletAddress.toLowerCase();
    for (const user of this.users.values()) {
      if (user.wallets?.base?.toLowerCase() === lowerWallet) {
        return user;
      }
    }
    return null;
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<User | null> {
    const user = this.users.get(userId);
    if (!user) return null;
    const updated = { ...user, ...updates };
    this.users.set(userId, updated);
    this.usersByEmail.set(updated.email.toLowerCase(), updated);
    return updated;
  }

  async searchUsersByEmail(query: string, limit = 10): Promise<User[]> {
    const results: User[] = [];
    const lowerQuery = query.toLowerCase();
    for (const user of this.users.values()) {
      if (user.email.toLowerCase().includes(lowerQuery)) {
        results.push(user);
        if (results.length >= limit) break;
      }
    }
    return results;
  }

  async createPendingTransfer(transfer: PendingTransfer): Promise<PendingTransfer> {
    this.pendingTransfers.set(transfer.transferId, transfer);
    return transfer;
  }

  async getPendingTransferById(transferId: string): Promise<PendingTransfer | null> {
    return this.pendingTransfers.get(transferId) || null;
  }

  async getPendingTransfersByRecipientEmail(email: string): Promise<PendingTransfer[]> {
    return Array.from(this.pendingTransfers.values()).filter(
      (t) => t.recipientEmail.toLowerCase() === email.toLowerCase() && t.status === "pending"
    );
  }

  async getPendingTransfersBySender(senderUserId: string): Promise<PendingTransfer[]> {
    return Array.from(this.pendingTransfers.values()).filter((t) => t.senderUserId === senderUserId);
  }

  async updatePendingTransfer(transferId: string, updates: Partial<PendingTransfer>): Promise<PendingTransfer | null> {
    const transfer = this.pendingTransfers.get(transferId);
    if (!transfer) return null;
    const updated = { ...transfer, ...updates };
    this.pendingTransfers.set(transferId, updated);
    return updated;
  }

  async getExpiredPendingTransfers(): Promise<PendingTransfer[]> {
    const now = new Date().toISOString();
    return Array.from(this.pendingTransfers.values()).filter((t) => t.status === "pending" && t.expiresAt < now);
  }

  async getExpiringPendingTransfers(hoursUntilExpiry: number): Promise<PendingTransfer[]> {
    const threshold = new Date(Date.now() + hoursUntilExpiry * 60 * 60 * 1000).toISOString();
    const now = new Date().toISOString();
    return Array.from(this.pendingTransfers.values()).filter(
      (t) => t.status === "pending" && t.expiresAt > now && t.expiresAt <= threshold
    );
  }

  async addContact(contact: Contact): Promise<Contact> {
    const userContacts = this.contacts.get(contact.userId) || [];
    const existingIndex = userContacts.findIndex((c) => c.recipientEmail === contact.recipientEmail);
    if (existingIndex >= 0) {
      userContacts[existingIndex] = contact;
    } else {
      userContacts.push(contact);
    }
    this.contacts.set(contact.userId, userContacts);
    return contact;
  }

  async getRecentContacts(userId: string, limit = 10): Promise<Contact[]> {
    const userContacts = this.contacts.get(userId) || [];
    return userContacts.sort((a, b) => b.lastSentAt.localeCompare(a.lastSentAt)).slice(0, limit);
  }

  async getFavoriteContacts(userId: string): Promise<Contact[]> {
    const userContacts = this.contacts.get(userId) || [];
    return userContacts.filter((c) => c.favorite).sort((a, b) => b.lastSentAt.localeCompare(a.lastSentAt));
  }

  async createNotification(notification: TransferNotification): Promise<TransferNotification> {
    const userNotifications = this.notifications.get(notification.userId) || [];
    userNotifications.unshift(notification);
    this.notifications.set(notification.userId, userNotifications);
    return notification;
  }

  async getNotifications(userId: string, limit = 50): Promise<TransferNotification[]> {
    const userNotifications = this.notifications.get(userId) || [];
    return userNotifications.slice(0, limit);
  }

  async markNotificationAsRead(notificationId: string, userId: string): Promise<boolean> {
    const userNotifications = this.notifications.get(userId) || [];
    const notification = userNotifications.find((n) => n.notificationId === notificationId);
    if (notification) {
      notification.read = true;
      return true;
    }
    return false;
  }

  async saveTransferRecord(record: TransferRecord): Promise<void> {
    this.transferHistory.unshift(record);
  }

  async listTransferRecords(filter: { senderWallet?: string; senderUserId?: string; limit?: number } = {}): Promise<TransferRecord[]> {
    const { senderWallet, senderUserId, limit = 50 } = filter;
    return this.transferHistory
      .filter((record) => {
        if (senderWallet && record.senderWallet.toLowerCase() !== senderWallet.toLowerCase()) {
          return false;
        }
        if (senderUserId && record.intent.senderUserId !== senderUserId) {
          return false;
        }
        return true;
      })
      .slice(0, limit);
  }

  // Gifts
  async createGift(gift: Gift): Promise<Gift> {
    this.gifts.set(gift.giftId, gift);
    return gift;
  }
  async getGiftById(giftId: string): Promise<Gift | null> {
    return this.gifts.get(giftId) || null;
  }
  async updateGift(giftId: string, updates: Partial<Gift>): Promise<Gift | null> {
    const gift = this.gifts.get(giftId);
    if (!gift) return null;
    const updated = { ...gift, ...updates };
    this.gifts.set(giftId, updated);
    return updated;
  }
  async getGiftsBySender(userId: string): Promise<Gift[]> {
    return Array.from(this.gifts.values()).filter(g => g.senderUserId === userId);
  }
  async getGiftsByRecipient(email: string): Promise<Gift[]> {
    return Array.from(this.gifts.values()).filter(g => g.recipientEmail.toLowerCase() === email.toLowerCase());
  }

  // Tip Jars
  async createTipJar(jar: TipJar): Promise<TipJar> {
    this.tipJars.set(jar.jarId, jar);
    return jar;
  }
  async getTipJarById(jarId: string): Promise<TipJar | null> {
    return this.tipJars.get(jarId) || null;
  }
  async getTipJarByUsername(username: string): Promise<TipJar | null> {
    return Array.from(this.tipJars.values()).find(j => j.username?.toLowerCase() === username.toLowerCase()) || null;
  }
  async getTipJarsByCreator(userId: string): Promise<TipJar[]> {
    return Array.from(this.tipJars.values()).filter(j => j.creatorUserId === userId);
  }
  async updateTipJar(jarId: string, updates: Partial<TipJar>): Promise<TipJar | null> {
    const jar = this.tipJars.get(jarId);
    if (!jar) return null;
    const updated = { ...jar, ...updates };
    this.tipJars.set(jarId, updated);
    return updated;
  }

  // Tips
  async createTip(tip: Tip): Promise<Tip> {
    this.tips.set(tip.tipId, tip);
    return tip;
  }
  async getTipsByJar(jarId: string): Promise<Tip[]> {
    return Array.from(this.tips.values()).filter(t => t.jarId === jarId);
  }
  async getTipsByTipper(userId: string): Promise<Tip[]> {
    return Array.from(this.tips.values()).filter(t => t.tipperUserId === userId);
  }

  // Payment Requests
  async createPaymentRequest(req: PaymentRequest): Promise<PaymentRequest> {
    this.paymentRequests.set(req.requestId, req);
    return req;
  }
  async getPaymentRequestById(requestId: string): Promise<PaymentRequest | null> {
    return this.paymentRequests.get(requestId) || null;
  }
  async getPaymentRequestsByCreator(userId: string): Promise<PaymentRequest[]> {
    return Array.from(this.paymentRequests.values()).filter(r => r.creatorUserId === userId);
  }
  async getPaymentRequestsByPayer(email: string): Promise<PaymentRequest[]> {
    return Array.from(this.paymentRequests.values()).filter(r => r.payerEmail?.toLowerCase() === email.toLowerCase());
  }
  async updatePaymentRequest(requestId: string, updates: Partial<PaymentRequest>): Promise<PaymentRequest | null> {
    const req = this.paymentRequests.get(requestId);
    if (!req) return null;
    const updated = { ...req, ...updates };
    this.paymentRequests.set(requestId, updated);
    return updated;
  }

  // Invoices
  async createInvoice(invoice: Invoice): Promise<Invoice> {
    this.invoices.set(invoice.invoiceId, invoice);
    return invoice;
  }
  async getInvoiceById(invoiceId: string): Promise<Invoice | null> {
    return this.invoices.get(invoiceId) || null;
  }
  async getInvoiceByNumber(number: string, creatorId: string): Promise<Invoice | null> {
    return Array.from(this.invoices.values()).find(i => i.invoiceNumber === number && i.creatorUserId === creatorId) || null;
  }
  async getInvoicesByCreator(userId: string): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).filter(i => i.creatorUserId === userId);
  }
  async getInvoicesByClient(email: string): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).filter(i => i.clientEmail.toLowerCase() === email.toLowerCase());
  }
  async updateInvoice(invoiceId: string, updates: Partial<Invoice>): Promise<Invoice | null> {
    const inv = this.invoices.get(invoiceId);
    if (!inv) return null;
    const updated = { ...inv, ...updates };
    this.invoices.set(invoiceId, updated);
    return updated;
  }

  // Bills
  private billPayments: Map<string, BillPayment> = new Map();

  async createBillPayment(payment: BillPayment): Promise<BillPayment> {
    this.billPayments.set(payment.billId, payment);
    return payment;
  }
```
  async updatePendingTransfer(transferId: string, updates: Partial<PendingTransfer>): Promise<PendingTransfer | null> {
    const transfer = this.pendingTransfers.get(transferId);
    if (!transfer) return null;
    const updated = { ...transfer, ...updates };
    this.pendingTransfers.set(transferId, updated);
    return updated;
  }

  async getExpiredPendingTransfers(): Promise<PendingTransfer[]> {
    const now = new Date().toISOString();
    return Array.from(this.pendingTransfers.values()).filter((t) => t.status === "pending" && t.expiresAt < now);
  }

  async getExpiringPendingTransfers(hoursUntilExpiry: number): Promise<PendingTransfer[]> {
    const threshold = new Date(Date.now() + hoursUntilExpiry * 60 * 60 * 1000).toISOString();
    const now = new Date().toISOString();
    return Array.from(this.pendingTransfers.values()).filter(
      (t) => t.status === "pending" && t.expiresAt > now && t.expiresAt <= threshold
    );
  }

  async addContact(contact: Contact): Promise<Contact> {
    const userContacts = this.contacts.get(contact.userId) || [];
    const existingIndex = userContacts.findIndex((c) => c.recipientEmail === contact.recipientEmail);
    if (existingIndex >= 0) {
      userContacts[existingIndex] = contact;
    } else {
      userContacts.push(contact);
    }
    this.contacts.set(contact.userId, userContacts);
    return contact;
  }

  async getRecentContacts(userId: string, limit = 10): Promise<Contact[]> {
    const userContacts = this.contacts.get(userId) || [];
    return userContacts.sort((a, b) => b.lastSentAt.localeCompare(a.lastSentAt)).slice(0, limit);
  }

  async getFavoriteContacts(userId: string): Promise<Contact[]> {
    const userContacts = this.contacts.get(userId) || [];
    return userContacts.filter((c) => c.favorite).sort((a, b) => b.lastSentAt.localeCompare(a.lastSentAt));
  }

  async createNotification(notification: TransferNotification): Promise<TransferNotification> {
    const userNotifications = this.notifications.get(notification.userId) || [];
    userNotifications.unshift(notification);
    this.notifications.set(notification.userId, userNotifications);
    return notification;
  }

  async getNotifications(userId: string, limit = 50): Promise<TransferNotification[]> {
    const userNotifications = this.notifications.get(userId) || [];
    return userNotifications.slice(0, limit);
  }

  async markNotificationAsRead(notificationId: string, userId: string): Promise<boolean> {
    const userNotifications = this.notifications.get(userId) || [];
    const notification = userNotifications.find((n) => n.notificationId === notificationId);
    if (notification) {
      notification.read = true;
      return true;
    }
    return false;
  }

  async saveTransferRecord(record: TransferRecord): Promise<void> {
    this.transferHistory.unshift(record);
  }

  async listTransferRecords(filter: { senderWallet?: string; senderUserId?: string; limit?: number } = {}): Promise<TransferRecord[]> {
    const { senderWallet, senderUserId, limit = 50 } = filter;
    return this.transferHistory
      .filter((record) => {
        if (senderWallet && record.senderWallet.toLowerCase() !== senderWallet.toLowerCase()) {
          return false;
        }
        if (senderUserId && record.intent.senderUserId !== senderUserId) {
          return false;
        }
        return true;
      })
      .slice(0, limit);
  }

  // Gifts
  async createGift(gift: Gift): Promise<Gift> {
    this.gifts.set(gift.giftId, gift);
    return gift;
  }
  async getGiftById(giftId: string): Promise<Gift | null> {
    return this.gifts.get(giftId) || null;
  }
  async updateGift(giftId: string, updates: Partial<Gift>): Promise<Gift | null> {
    const gift = this.gifts.get(giftId);
    if (!gift) return null;
    const updated = { ...gift, ...updates };
    this.gifts.set(giftId, updated);
    return updated;
  }
  async getGiftsBySender(userId: string): Promise<Gift[]> {
    return Array.from(this.gifts.values()).filter(g => g.senderUserId === userId);
  }
  async getGiftsByRecipient(email: string): Promise<Gift[]> {
    return Array.from(this.gifts.values()).filter(g => g.recipientEmail.toLowerCase() === email.toLowerCase());
  }

  // Tip Jars
  async createTipJar(jar: TipJar): Promise<TipJar> {
    this.tipJars.set(jar.jarId, jar);
    return jar;
  }
  async getTipJarById(jarId: string): Promise<TipJar | null> {
    return this.tipJars.get(jarId) || null;
  }
  async getTipJarByUsername(username: string): Promise<TipJar | null> {
    return Array.from(this.tipJars.values()).find(j => j.username?.toLowerCase() === username.toLowerCase()) || null;
  }
  async getTipJarsByCreator(userId: string): Promise<TipJar[]> {
    return Array.from(this.tipJars.values()).filter(j => j.creatorUserId === userId);
  }
  async updateTipJar(jarId: string, updates: Partial<TipJar>): Promise<TipJar | null> {
    const jar = this.tipJars.get(jarId);
    if (!jar) return null;
    const updated = { ...jar, ...updates };
    this.tipJars.set(jarId, updated);
    return updated;
  }

  // Tips
  async createTip(tip: Tip): Promise<Tip> {
    this.tips.set(tip.tipId, tip);
    return tip;
  }
  async getTipsByJar(jarId: string): Promise<Tip[]> {
    return Array.from(this.tips.values()).filter(t => t.jarId === jarId);
  }
  async getTipsByTipper(userId: string): Promise<Tip[]> {
    return Array.from(this.tips.values()).filter(t => t.tipperUserId === userId);
  }

  // Payment Requests
  async createPaymentRequest(req: PaymentRequest): Promise<PaymentRequest> {
    this.paymentRequests.set(req.requestId, req);
    return req;
  }
  async getPaymentRequestById(requestId: string): Promise<PaymentRequest | null> {
    return this.paymentRequests.get(requestId) || null;
  }
  async getPaymentRequestsByCreator(userId: string): Promise<PaymentRequest[]> {
    return Array.from(this.paymentRequests.values()).filter(r => r.creatorUserId === userId);
  }
  async getPaymentRequestsByPayer(email: string): Promise<PaymentRequest[]> {
    return Array.from(this.paymentRequests.values()).filter(r => r.payerEmail?.toLowerCase() === email.toLowerCase());
  }
  async updatePaymentRequest(requestId: string, updates: Partial<PaymentRequest>): Promise<PaymentRequest | null> {
    const req = this.paymentRequests.get(requestId);
    if (!req) return null;
    const updated = { ...req, ...updates };
    this.paymentRequests.set(requestId, updated);
    return updated;
  }

  // Invoices
  async createInvoice(invoice: Invoice): Promise<Invoice> {
    this.invoices.set(invoice.invoiceId, invoice);
    return invoice;
  }
  async getInvoiceById(invoiceId: string): Promise<Invoice | null> {
    return this.invoices.get(invoiceId) || null;
  }
  async getInvoiceByNumber(number: string, creatorId: string): Promise<Invoice | null> {
    return Array.from(this.invoices.values()).find(i => i.invoiceNumber === number && i.creatorUserId === creatorId) || null;
  }
  async getInvoicesByCreator(userId: string): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).filter(i => i.creatorUserId === userId);
  }
  async getInvoicesByClient(email: string): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).filter(i => i.clientEmail.toLowerCase() === email.toLowerCase());
  }
  async updateInvoice(invoiceId: string, updates: Partial<Invoice>): Promise<Invoice | null> {
    const inv = this.invoices.get(invoiceId);
    if (!inv) return null;
    const updated = { ...inv, ...updates };
    this.invoices.set(invoiceId, updated);
    return updated;
  }

  // Bills
  private billPayments: Map<string, BillPayment> = new Map();

  async createBillPayment(payment: BillPayment): Promise<BillPayment> {
    this.billPayments.set(payment.billId, payment);
    return payment;
  }

  async getBillPaymentById(billId: string): Promise<BillPayment | null> {
    return this.billPayments.get(billId) || null;
  }

    async getBillPaymentsByUser(userId: string): Promise<BillPayment[]> {
        const results: BillPayment[] = [];
        this.billPayments.forEach(b => {
             if (b.userId === userId) results.push(b);
        });
        return results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    // Cash Reserve
    private cashReserveProfiles = new Map<string, CashReserveProfile>();
    private cashReserveAllocations = new Map<string, CashReserveAllocation>();

    async createCashReserveProfile(profile: CashReserveProfile): Promise<CashReserveProfile> {
        this.cashReserveProfiles.set(profile.userId, profile);
        return profile;
    }

    async getCashReserveProfile(userId: string): Promise<CashReserveProfile | null> {
        return this.cashReserveProfiles.get(userId) || null;
    }

    async updateCashReserveProfile(userId: string, updates: Partial<CashReserveProfile>): Promise<CashReserveProfile | null> {
        const profile = this.cashReserveProfiles.get(userId);
        if (!profile) return null;
        const updated = { ...profile, ...updates, updatedAt: new Date().toISOString() };
        this.cashReserveProfiles.set(userId, updated);
        return updated;
    }

    async createCashReserveAllocation(allocation: CashReserveAllocation): Promise<CashReserveAllocation> {
        this.cashReserveAllocations.set(allocation.allocationId, allocation);
        return allocation;
    }

    async getCashReserveAllocations(userId: string): Promise<CashReserveAllocation[]> {
        const results: CashReserveAllocation[] = [];
        this.cashReserveAllocations.forEach(a => {
            if (a.userId === userId) results.push(a);
        });
        return results;
    }

    async updateCashReserveAllocation(allocationId: string, updates: Partial<CashReserveAllocation>): Promise<CashReserveAllocation | null> {
        const allocation = this.cashReserveAllocations.get(allocationId);
        if (!allocation) return null;
        const updated = { ...allocation, ...updates, updatedAt: new Date().toISOString() };
        this.cashReserveAllocations.set(allocationId, updated);
        return updated;
    }
}
