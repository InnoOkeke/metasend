import express from "express";
import { billService } from "../src/services/BillService";
import { BillCategory } from "../src/types/database";

const router = express.Router();

// GET /api/bills/providers?category=airtime
router.get("/providers", async (req, res) => {
    try {
        const category = req.query.category as BillCategory;
        if (!category) {
            res.status(400).json({ error: "Category is required" });
            return;
        }
        const providers = await billService.getProviders(category);
        res.json(providers);
    } catch (error) {
        console.error("Error fetching providers:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// POST /api/bills/validate
router.post("/validate", async (req, res) => {
    try {
        const { category, targetNumber, providerId } = req.body;
        const result = await billService.validateCustomer(category, targetNumber, providerId);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: "Validation failed" });
    }
});

// POST /api/bills/purchase
router.post("/purchase", async (req, res) => {
    try {
        const { userId, category, providerId, productCode, amountUSDC, amountLocal, currencyLocal, targetNumber } = req.body;

        // Basic validation
        if (!userId || !category || !providerId || !amountUSDC || !targetNumber) {
            res.status(400).json({ error: "Missing required fields" });
            return;
        }

        const bill = await billService.purchaseBill(
            userId,
            category,
            providerId,
            productCode,
            amountUSDC,
            amountLocal,
            currencyLocal,
            targetNumber
        );

        res.json(bill);
    } catch (error) {
        console.error("Purchase error:", error);
        res.status(500).json({ error: "Purchase failed" });
    }
});

// GET /api/bills/history/:userId
router.get("/history/:userId", async (req, res) => {
    try {
        const { userId } = req.params;
        const history = await billService.getHistory(userId);
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: "Could not fetch history" });
    }
});

export default router;
