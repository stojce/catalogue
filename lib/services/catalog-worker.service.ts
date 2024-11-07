import { Product } from '@/types/product';

export interface CatalogGenerationJob {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  totalProducts: number;
  processedProducts: number;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class CatalogWorkerService {
  private static jobs = new Map<string, CatalogGenerationJob>();

  static createJob(id: string, totalProducts: number): CatalogGenerationJob {
    const job: CatalogGenerationJob = {
      id,
      status: 'pending',
      progress: 0,
      totalProducts,
      processedProducts: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.jobs.set(id, job);
    return job;
  }

  static getJob(jobId: string): CatalogGenerationJob | undefined {
    return this.jobs.get(jobId);
  }

  static updateProgress(jobId: string, processedCount: number): CatalogGenerationJob {
    const job = this.jobs.get(jobId);
    if (!job) {
      throw new Error(`Job ${jobId} not found`);
    }

    job.processedProducts = processedCount;
    job.progress = Math.round((processedCount / job.totalProducts) * 100);
    job.updatedAt = new Date();

    // Update status based on progress
    if (processedCount === job.totalProducts && job.status !== 'failed') {
      job.status = 'completed';
    } else if (job.status === 'pending') {
      job.status = 'processing';
    }

    this.jobs.set(jobId, job);
    return job;
  }

  static markFailed(jobId: string, errorMessage: string): CatalogGenerationJob {
    const job = this.jobs.get(jobId);
    if (!job) {
      throw new Error(`Job ${jobId} not found`);
    }

    job.status = 'failed';
    job.error = errorMessage;
    job.updatedAt = new Date();

    this.jobs.set(jobId, job);
    return job;
  }

  static async processProduct(product: Product): Promise<Product> {
    // Process the product using existing services
    const { processProductWithAI } = await import('./product-processing.service');
    return processProductWithAI(product);
  }

  static async processBatch(products: Product[]): Promise<Product[]> {
    // Process all products in the batch
    const results = [];
    for (const product of products) {
      try {
        const processedProduct = await this.processProduct(product);
        results.push(processedProduct);
      } catch (error) {
        console.error('Error processing product:', error);
        // Return original product if processing fails
        results.push(product);
      }
    }
    return results;
  }
}
