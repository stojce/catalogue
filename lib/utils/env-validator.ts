interface EnvironmentConfig {
  databaseUrl: string;
  openAiApiKey?: string;
  anthropicApiKey?: string;
  catalogGenerationInterval: number;
  maxConcurrentWorkers: number;
  exportStoragePath: string;
  exportFormats: string[];
  enableAiCategorization: boolean;
  enableDynamicPricing: boolean;
}

export function validateEnvironment(): EnvironmentConfig {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required');
  }

  const catalogGenerationInterval = parseInt(process.env.CATALOG_GENERATION_INTERVAL || '3600000');
  const maxConcurrentWorkers = parseInt(process.env.MAX_CONCURRENT_WORKERS || '5');
  
  const exportFormats = (process.env.EXPORT_FORMATS || 'json,csv,pdf').split(',');
  
  return {
    databaseUrl,
    openAiApiKey: process.env.OPENAI_API_KEY,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    catalogGenerationInterval,
    maxConcurrentWorkers,
    exportStoragePath: process.env.EXPORT_STORAGE_PATH || './exports',
    exportFormats,
    enableAiCategorization: process.env.ENABLE_AI_CATEGORIZATION === 'true',
    enableDynamicPricing: process.env.ENABLE_DYNAMIC_PRICING === 'true',
  };
}