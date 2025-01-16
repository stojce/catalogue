import { Product } from '@/types/product';

interface MarketTrend {
  category: string;
  averagePrice: number;
  priceRange: [number, number];
  demandLevel: 'low' | 'medium' | 'high';
  seasonalAdjustment: number;
}

export class PricingOptimizationService {
  private marketTrends: Map<string, MarketTrend> = new Map();

  constructor() {
    // Initialize with mock market data
    this.initializeMarketData();
  }

  private initializeMarketData(): void {
    // Mock market trend data
    const mockTrends: MarketTrend[] = [
      {
        category: 'electronics',
        averagePrice: 299.99,
        priceRange: [199.99, 500.00],
        demandLevel: 'high',
        seasonalAdjustment: 1.1
      },
      {
        category: 'clothing',
        averagePrice: 49.99,
        priceRange: [19.99, 89.99],
        demandLevel: 'medium',
        seasonalAdjustment: 1.05
      },
      {
        category: 'home',
        averagePrice: 89.99,
        priceRange: [29.99, 200.00],
        demandLevel: 'medium',
        seasonalAdjustment: 1.0
      }
    ];

    mockTrends.forEach(trend => {
      this.marketTrends.set(trend.category, trend);
    });
  }

  public async optimizeProductPrices(products: Product[]): Promise<Product[]> {
    return products.map(product => {
      const optimizedProduct = { ...product };
      optimizedProduct.price = this.calculateOptimalPrice(product);
      optimizedProduct.pricingScore = this.calculatePricingScore(product);
      return optimizedProduct;
    });
  }

  private calculateOptimalPrice(product: Product): number {
    const basePrice = product.originalPrice || product.price;
    
    // Get category-specific market data
    const categoryTrend = this.marketTrends.get(product.category) || {
      averagePrice: 50,
      priceRange: [10, 100],
      demandLevel: 'medium',
      seasonalAdjustment: 1.0
    };

    // Calculate price based on market trends
    let optimizedPrice = basePrice;
    
    // Adjust based on market average
    if (categoryTrend.averagePrice > 0) {
      const marketRatio = basePrice / categoryTrend.averagePrice;
      if (marketRatio < 0.8) {
        // Price is too low, increase it
        optimizedPrice *= 1.1;
      } else if (marketRatio > 1.2) {
        // Price is too high, decrease it
        optimizedPrice *= 0.9;
      }
    }

    // Apply demand-based adjustment
    switch (categoryTrend.demandLevel) {
      case 'high':
        optimizedPrice *= 1.05; // Increase by 5% for high demand
        break;
      case 'low':
        optimizedPrice *= 0.95; // Decrease by 5% for low demand
        break;
    }

    // Apply seasonal adjustment
    optimizedPrice *= categoryTrend.seasonalAdjustment;

    // Ensure price stays within category range
    const [minPrice, maxPrice] = categoryTrend.priceRange;
    optimizedPrice = Math.max(minPrice, Math.min(maxPrice, optimizedPrice));

    return parseFloat(optimizedPrice.toFixed(2));
  }

  private calculatePricingScore(product: Product): number {
    const originalPrice = product.originalPrice || product.price;
    const optimizedPrice = product.price; // This would already be optimized
    
    // Score from 0 to 100 where higher is better pricing optimization
    const efficiency = Math.abs(originalPrice - optimizedPrice) / originalPrice;
    
    // Calculate competitiveness score
    const categoryTrend = this.marketTrends.get(product.category) || { averagePrice: 50 };
    const competitiveness = 1 - Math.abs(product.price - categoryTrend.averagePrice) / categoryTrend.averagePrice;
    
    // Combine scores
    const score = (efficiency * 40 + competitiveness * 60) * 100;
    return Math.max(0, Math.min(100, Math.round(score)));
  }

  public updateMarketTrend(category: string, trend: MarketTrend): void {
    this.marketTrends.set(category, trend);
  }

  public getMarketTrend(category: string): MarketTrend | undefined {
    return this.marketTrends.get(category);
  }
}