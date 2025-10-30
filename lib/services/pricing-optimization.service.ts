import { Product } from '../types/product';

interface MarketTrendData {
  categoryAveragePrice: number;
  demandLevel: 'high' | 'medium' | 'low';
  seasonalAdjustment: number;
}

interface PricingStrategy {
  baseMultiplier: number;
  demandMultiplier: number;
  competitiveFactor: number;
  maxPriceChangePercent: number;
}

export class PricingOptimizationService {
  private readonly defaultStrategy: PricingStrategy = {
    baseMultiplier: 1.0,
    demandMultiplier: 1.2,
    competitiveFactor: 0.95,
    maxPriceChangePercent: 0.2,
  };

  async optimizeProductPrices(products: Product[]): Promise<Product[]> {
    const optimizedProducts = [];
    
    for (const product of products) {
      try {
        const optimizedProduct = await this.optimizeSingleProduct(product);
        optimizedProducts.push(optimizedProduct);
      } catch (error) {
        console.error(`Failed to optimize price for product ${product.id}:`, error);
        // Return original product if optimization fails
        optimizedProducts.push(product);
      }
    }
    
    return optimizedProducts;
  }

  private async optimizeSingleProduct(product: Product): Promise<Product> {
    const trendData = await this.fetchMarketTrends(product.categoryId);
    const currentPrice = product.price;
    
    const optimizedPrice = this.calculateOptimizedPrice(
      currentPrice,
      trendData,
      this.defaultStrategy
    );
    
    return {
      ...product,
      price: optimizedPrice,
      pricingHistory: [
        ...(product.pricingHistory || []),
        {
          previousPrice: currentPrice,
          optimizedPrice,
          timestamp: new Date().toISOString(),
          reason: 'AI-driven pricing optimization',
        },
      ],
    };
  }

  private async fetchMarketTrends(categoryId: string): Promise<MarketTrendData> {
    // Simulate API call to get market trends
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          categoryAveragePrice: Math.random() * 100 + 50,
          demandLevel: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)] as 'high' | 'medium' | 'low',
          seasonalAdjustment: Math.random() > 0.5 ? 1.1 : 0.9,
        });
      }, 100);
    });
  }

  private calculateOptimizedPrice(
    currentPrice: number,
    trendData: MarketTrendData,
    strategy: PricingStrategy
  ): number {
    let calculatedPrice = currentPrice;
    
    // Adjust based on category average
    if (trendData.categoryAveragePrice) {
      const priceRatio = currentPrice / trendData.categoryAveragePrice;
      calculatedPrice *= (priceRatio < 1 ? 1.05 : 0.95);
    }
    
    // Adjust based on demand
    switch (trendData.demandLevel) {
      case 'high':
        calculatedPrice *= strategy.demandMultiplier;
        break;
      case 'low':
        calculatedPrice *= 0.8;
        break;
    }
    
    // Apply seasonal adjustment
    calculatedPrice *= trendData.seasonalAdjustment;
    
    // Apply competitive factor
    calculatedPrice *= strategy.competitiveFactor;
    
    // Ensure max price change constraint
    const maxIncrease = currentPrice * (1 + strategy.maxPriceChangePercent);
    const maxDecrease = currentPrice * (1 - strategy.maxPriceChangePercent);
    
    calculatedPrice = Math.min(calculatedPrice, maxIncrease);
    calculatedPrice = Math.max(calculatedPrice, maxDecrease);
    
    return parseFloat(calculatedPrice.toFixed(2));
  }
}
