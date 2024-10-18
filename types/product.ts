export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category?: string;
  tags: string[];
  images: string[];
  inventory: number;
  status: 'active' | 'inactive' | 'out-of-stock';
  createdAt: string;
  updatedAt: string;
}