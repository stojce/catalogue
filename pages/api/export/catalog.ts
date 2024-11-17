import type { NextApiRequest, NextApiResponse } from 'next';
import { Product } from '../../../types/product';
import { CatalogExportService, CatalogExportOptions } from '../../../lib/services/catalog-export.service';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { format, includePricing, includeMetadata, filters } = req.body as CatalogExportOptions;
    
    if (!format || !['json', 'csv', 'xml', 'pdf'].includes(format)) {
      return res.status(400).json({ error: 'Invalid or missing format' });
    }
    
    // Fetch all products from database (placeholder implementation)
    const products: Product[] = await fetchAllProducts();
    
    // Export products using the service
    const blob = await CatalogExportService.exportProducts(products, {
      format,
      includePricing,
      includeMetadata,
      filters,
    });
    
    // Convert blob to buffer and send as response
    const buffer = Buffer.from(await blob.arrayBuffer());
    
    // Set appropriate content type
    const contentTypes: Record<string, string> = {
      json: 'application/json',
      csv: 'text/csv',
      xml: 'application/xml',
      pdf: 'application/pdf',
    };
    
    res.setHeader('Content-Type', contentTypes[format]);
    res.setHeader('Content-Disposition', `attachment; filename=catalog.${format}`);
    res.send(buffer);
  } catch (error) {
    console.error('Error exporting catalog:', error);
    res.status(500).json({ error: 'Failed to export catalog' });
  }
}

// Placeholder function to fetch products
async function fetchAllProducts(): Promise<Product[]> {
  // In a real implementation, this would query the database
  return [];
}