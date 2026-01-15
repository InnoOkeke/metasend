import type { VercelRequest, VercelResponse } from '@vercel/node';
import { db } from '../src/services/database';

/**
 * Health check endpoint to verify Database connection
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const startTime = Date.now();

  try {
    console.log('🏥 Health check started');

    // Check environment variables
    const hasDbUrl = Boolean(process.env.DATABASE_URL);
    const hasApiKey = Boolean(process.env.METASEND_API_KEY);

    if (!hasDbUrl) {
      return res.status(500).json({
        success: false,
        error: 'DATABASE_URL not configured',
        timestamp: new Date().toISOString(),
      });
    }

    // Test Database connection with timeout
    console.log('🔄 Testing Database connection...');
    const dbTest = async () => {
      try {
        // Try to ping the database
        const user = await db.getUserByEmail('test@health.check');
        console.log('✅ Database query successful (user not found is expected)');
        return true;
      } catch (error) {
        console.error('❌ Database query failed:', error);
        throw error;
      }
    };

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Health check timeout after 5 seconds')), 5000)
    );

    await Promise.race([dbTest(), timeoutPromise]);

    const duration = Date.now() - startTime;
    console.log(`✅ Health check passed in ${duration}ms`);

    return res.status(200).json({
      success: true,
      status: 'healthy',
      checks: {
        database: 'connected',
        environment: {
          dbUrl: hasDbUrl ? 'configured' : 'missing',
          apiKey: hasApiKey ? 'configured' : 'missing',
        },
      },
      responseTime: `${duration}ms`,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error('❌ Health check failed:', error);

    return res.status(500).json({
      success: false,
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
      checks: {
        database: 'failed',
        environment: {
          dbUrl: Boolean(process.env.DATABASE_URL) ? 'configured' : 'missing',
          apiKey: Boolean(process.env.METASEND_API_KEY) ? 'configured' : 'missing',
        },
      },
      responseTime: `${duration}ms`,
      timestamp: new Date().toISOString(),
    });
  }
}
