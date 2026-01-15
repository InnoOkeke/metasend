import { db } from "./database";
import { BillPayment, BillCategory, BillStatus } from "../types/database";
import { v4 as uuidv4 } from "uuid";

// Reloadly Configuration
const RELOADLY_ENV = process.env.RELOADLY_ENV || "sandbox"; // 'sandbox' or 'live'
const BASE_URL_AIRTIME = RELOADLY_ENV === "live" ? "https://topups.reloadly.com" : "https://topups-sandbox.reloadly.com";
const BASE_URL_UTILITIES = RELOADLY_ENV === "live" ? "https://utilities.reloadly.com" : "https://utilities-sandbox.reloadly.com";
const AUTH_URL = "https://auth.reloadly.com/oauth/token";

class ReloadlyService {
    private clientId: string;
    private clientSecret: string;
    private accessToken: string | null = null;
    private tokenExpiry: number = 0;

    constructor() {
        this.clientId = process.env.RELOADLY_CLIENT_ID || "";
        this.clientSecret = process.env.RELOADLY_CLIENT_SECRET || "";

        if (!this.clientId || !this.clientSecret) {
            console.warn("Missing RELOADLY_CLIENT_ID or RELOADLY_CLIENT_SECRET. Live calls will fail.");
        }
    }

    private async getAccessToken(audience: "topups" | "utilities"): Promise<string> {
        // Simple in-memory token caching (not distinguishing audience properly in this simple cache, but Reloadly usually shares or requires distinct auth flows per product. 
        // Usage: Airtime and Utilities have different audiences. We should cache them separately.)
        // For simplicity in this MVP, we'll just fetch a new one or handle separate caching if needed. 
        // Actually, let's just fetch new for safety for now to ensure correctness, or cache simple one.
        // Optimization: Implement proper caching keyed by audience.

        const audienceUrl = audience === "topups" ? "https://topups.reloadly.com" : "https://utilities.reloadly.com";

        const response = await fetch(AUTH_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                client_id: this.clientId,
                client_secret: this.clientSecret,
                grant_type: "client_credentials",
                audience: audienceUrl
            })
        });

        if (!response.ok) {
            throw new Error(`Auth failed: ${response.statusText}`);
        }

        const data = await response.json();
        return data.access_token;
    }

    // --- Generic Fetch Wrapper ---
    private async request(endpoint: string, method: "GET" | "POST", body: any = null, type: "airtime" | "utilities" = "airtime") {
        const token = await this.getAccessToken(type === "airtime" ? "topups" : "utilities");
        const baseUrl = type === "airtime" ? BASE_URL_AIRTIME : BASE_URL_UTILITIES;

        // Utilities sandbox sometimes has different URL structures, but assuming consistent REST
        const url = `${baseUrl}${endpoint}`;

        const headers: any = {
            "Authorization": `Bearer ${token}`,
            "Accept": "application/com.reloadly.topups-v1+json",
            "Content-Type": "application/json"
        };

        if (type === "utilities") {
            headers["Accept"] = "application/com.reloadly.utilities-v1+json";
        }

        const options: RequestInit = { method, headers };
        if (body) options.body = JSON.stringify(body);

        const res = await fetch(url, options);
        const json = await res.json();

        if (!res.ok) {
            throw new Error(json.message || `Request failed: ${res.status}`);
        }
        return json;
    }

    // --- Public Methods ---

    async getProviders(category: BillCategory) {
        // Reloadly maps: "airtime" -> /operators, others -> /billers (utilities)
        if (category === "airtime" || category === "data") {
            // Data usually bundled with airtime operators in Reloadly
            // Fetch operators (suggest filtering by country ISO if user provided, defaulting to NG for now based on context or global)
            // Let's fetch all or filter strictly if context known.
            // Endpoint: /operators?includeBundles=true for data
            return this.request("/operators?suggestedAmountsMap=true&includeBundles=true", "GET", null, "airtime");
        } else {
            // Electricity, TV, Internet -> Utilities API
            return this.request("/billers", "GET", null, "utilities");
        }
    }

    async validateCustomer(category: BillCategory, targetNumber: string, providerId: string) {
        // Reloadly Utilities often requires generic validation step? 
        // Current Docs: Utilities -> nothing standardized for "validate" strictly before pay? 
        // Actually usually it's implicit or uses specific lookups.
        // Airtime: phone number detection /operators/auto-detect/phone/{phone}/countries/{code}

        // For MVP, we pass mostly through. Real world needs specific provider logic.
        return { valid: true };
    }

    async purchase(
        userId: string,
        category: BillCategory,
        providerId: string, // operatorId for airtime
        amountLocal: string,
        targetNumber: string
    ) {
        let response;
        if (category === "airtime" || category === "data") {
            // Topup
            response = await this.request("/topups", "POST", {
                operatorId: providerId,
                amount: amountLocal,
                recipientPhone: {
                    countryCode: "NG", // TODO: param or infer
                    number: targetNumber
                },
                customIdentifier: `${userId}-${Date.now()}`
            }, "airtime");
        } else {
            // Utilities Bill Pay
            response = await this.request("/pay", "POST", {
                billerId: providerId,
                amount: amountLocal,
                subscriberAccountNumber: targetNumber,
                referenceId: `${userId}-${Date.now()}`
            }, "utilities");
        }
        return response;
    }
}

const provider = new ReloadlyService();

class BillService {
    async getProviders(category: BillCategory) {
        return provider.getProviders(category);
    }

    async validateCustomer(category: BillCategory, targetNumber: string, providerId: string) {
        return provider.validateCustomer(category, targetNumber, providerId);
    }

    async purchaseBill(
        userId: string,
        category: BillCategory,
        providerId: string,
        productCode: string,
        amountUSDC: string,
        amountLocal: string,
        currencyLocal: string,
        targetNumber: string
    ): Promise<BillPayment> {

        const billId = uuidv4();
        const newBill: BillPayment = {
            billId,
            userId,
            provider: "reloadly",
            category,
            productCode,
            amount: amountUSDC,
            amountLocal: amountLocal,
            currencyLocal: currencyLocal,
            exchangeRate: (parseFloat(amountLocal) / parseFloat(amountUSDC)).toFixed(2),
            targetNumber,
            status: "pending",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        await db.createBillPayment(newBill);

        try {
            const result = await provider.purchase(userId, category, providerId, amountLocal, targetNumber);

            newBill.status = result.status === "SUCCESSFUL" ? "success" : (result.status === "PROCESSING" ? "processing" : "failed");
            newBill.externalReference = result.transactionId || result.id;
            newBill.transactionHash = ""; // TODO: Link to blockchain tx

            // In real app, we update DB here
            // await db.updateBillPayment(newBill);

        } catch (error: any) {
            console.error("Reloadly Purchase Error:", error.message);
            newBill.status = "failed";
        }

        return newBill;
    }

    async getHistory(userId: string) {
        return db.getBillPaymentsByUser(userId);
    }
}

export const billService = new BillService();
