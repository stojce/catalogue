export interface EnvironmentConfig {
  DATABASE_URL: string;
  OPENAI_API_KEY: string;
  PRICING_API_KEY: string;
  CATALOG_FEED_URL: string;
  AWS_ACCESS_KEY_ID: string;
  AWS_SECRET_ACCESS_KEY: string;
  S3_BUCKET_NAME: string;
}

export function validateEnvironment(): EnvironmentConfig {
  const requiredEnvVars = [
    'DATABASE_URL',
    'OPENAI_API_KEY',
    'PRICING_API_KEY',
    'CATALOG_FEED_URL',
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'S3_BUCKET_NAME',
  ];

  const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

  if (missingEnvVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
  }

  return {
    DATABASE_URL: process.env.DATABASE_URL!,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY!,
    PRICING_API_KEY: process.env.PRICING_API_KEY!,
    CATALOG_FEED_URL: process.env.CATALOG_FEED_URL!,
    AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID!,
    AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY!,
    S3_BUCKET_NAME: process.env.S3_BUCKET_NAME!,
  };
}
