/**
 * Validates required environment variables
 * Throws error if required variables are missing
 */
export function validateEnv() {
  const requiredEnvVars: string[] = [];

  // Only validate in production
  if (process.env.NODE_ENV === "production") {
    requiredEnvVars.push("NEXT_PUBLIC_API_URL");
  }

  const missingVars: string[] = [];

  for (const varName of requiredEnvVars) {
    if (!process.env[varName]) {
      missingVars.push(varName);
    }
  }

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(", ")}`,
    );
  }
}

// Export validated environment variables
export const env = {
  API_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000",
  NODE_ENV: process.env.NODE_ENV || "development",
} as const;

