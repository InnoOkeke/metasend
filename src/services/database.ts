import prismaDatabase from "./PrismaDatabase";
import { InMemoryDatabase } from "./database.shared";

// Determine if we are using a real database or in-memory
// For now, if DATABASE_URL is present, we assume Prisma/Postgres
const useRealDb = Boolean(process.env.DATABASE_URL);

const inMemoryInstance = new InMemoryDatabase();

export const db = useRealDb ? prismaDatabase : inMemoryInstance;

export const getDatabase = async () => (useRealDb ? prismaDatabase : inMemoryInstance);
