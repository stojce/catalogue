interface EnvironmentVariables {
  NEXT_PUBLIC_API_URL: string;
  API_BASE_URL: string;
  DATABASE_URL: string;
  REDIS_URL?: string;
  OPENAI_API_KEY?: string;
  STRIPE_SECRET_KEY?: string;
  CATALOG_PROCESSING_CONCURRENCY: number;
  AI_CATEGORIZATION_ENABLED: boolean;
  DYNAMIC_PRICING_ENABLED: boolean;
  MAX_CATALOG_SIZE: number;
}

export const validateEnvironment = (): EnvironmentVariables => {
  const env = {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || '',
    API_BASE_URL: process.env.API_BASE_URL || '',
    DATABASE_URL: process.env.DATABASE_URL || '',
    REDIS_URL: process.env.REDIS_URL,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
    CATALOG_PROCESSING_CONCURRENCY: parseInt(process.env.CATALOG_PROCESSING_CONCURRENCY || '5'),
    AI_CATEGORIZATION_ENABLED: process.env.AI_CATEGORIZATION_ENABLED === 'true',
    DYNAMIC_PRICING_ENABLED: process.env.DYNAMIC_PRICING_ENABLED === 'true',
    MAX_CATALOG_SIZE: parseInt(process.env.MAX_CATALOG_SIZE || '10000'),
  };

  // Validate required environment variables
  const requiredEnvVars = [
    'NEXT_PUBLIC_API_URL',
    'API_BASE_URL',
    'DATABASE_URL',
  ];

  const missingEnvVars = requiredEnvVars.filter(
    (varName) => !env[varName as keyof EnvironmentVariables]
  );

  if (missingEnvVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingEnvVars.join(', ')}\n` +
      'Please check your .env.local file'
    );
  }

  // Validate numeric values
  if (isNaN(env.CATALOG_PROCESSING_CONCURRENCY) || env.CATALOG_PROCESSING_CONCURRENCY <= 0) {
    throw new Error('CATALOG_PROCESSING_CONCURRENCY must be a positive number');
  }

  if (isNaN(env.MAX_CATALOG_SIZE) || env.MAX_CATALOG_SIZE <= 0) {
    throw new Error('MAX_CATALOG_SIZE must be a positive number');
  }

  return env;
};
