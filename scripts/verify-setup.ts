
import { BASE_CHAIN_ID, BASE_RPC_URL, USDC_TOKEN_ADDRESS } from "../src/config/coinbase";
import { prismaDatabase } from "../src/services/PrismaDatabase";
import { prisma } from "../src/services/PrismaDatabase";

async function verify() {
    console.log("Checking Mainnet Configuration...");
    console.log(`Chain ID: ${BASE_CHAIN_ID} (Expected 8453)`);
    console.log(`RPC URL: ${BASE_RPC_URL}`);
    console.log(`USDC Address: ${USDC_TOKEN_ADDRESS}`);

    if (BASE_CHAIN_ID !== 8453) throw new Error("Chain ID is not Base Mainnet");
    if (!BASE_RPC_URL.includes("mainnet")) throw new Error("RPC URL is not Mainnet");
    if (USDC_TOKEN_ADDRESS !== "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913") throw new Error("USDC Address is incorrect");

    console.log("\nChecking Prisma Configuration...");
    try {
        // Basic connectivity check
        // We don't want to fail if DB is not reachable if user hasn't set .env yet, but we should report it.
        console.log("Attempting to connect to database...");
        await prisma.$connect();
        console.log("✅ Database connected successfully via Prisma");

        // Check if we can run a query
        const count = await prisma.user.count();
        console.log(`✅ User count query successful: ${count} users found`);

    } catch (error) {
        console.error("❌ Database verification failed:", error);
        console.log("NOTE: Ensure DATABASE_URL is set in your .env file with a valid PostgreSQL connection string.");
    } finally {
        await prisma.$disconnect();
    }
}

verify().catch(console.error);
