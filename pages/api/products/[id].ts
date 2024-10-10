import { NextApiRequest, NextApiResponse } from 'next';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  tags: string[];
  image: string;
  stock: number;
  rating: number;
}

const mockProducts: Product[] = [
  {
    id: 'prod-001',
    name: 'Wireless Bluetooth Headphones',
    description: 'High-quality wireless headphones with noise cancellation',
    price: 89.99,
    category: 'Electronics',
    tags: ['audio', 'wireless', 'bluetooth'],
    image: '/images/headphones.jpg',
    stock: 25,
    rating: 4.5,
  },
  {
    id: 'prod-002',
    name: 'Organic Cotton T-Shirt',
    description: 'Comfortable eco-friendly t-shirt made from organic cotton',
    price: 24.99,
    category: 'Clothing',
    tags: ['organic', 'sustainable', 'cotton'],
    image: '/images/tshirt.jpg',
    stock: 42,
    rating: 4.2,
  },
];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method, query } = req;
  const { id } = query;

  const product = mockProducts.find(p => p.id === id);

  switch (method) {
    case 'GET':
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      res.status(200).json(product);
      break;
    default:
      res.setHeader('Allow', ['GET']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}