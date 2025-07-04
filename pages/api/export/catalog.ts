import { NextApiRequest, NextApiResponse } from 'next';
import { CatalogExportService } from '../../../lib/services/catalog-export.service';
import { getProducts } from '../../api/products';

const catalogExportService = new CatalogExportService();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { format, filters, options } = req.body;
    
    // Get all products based on filters
    const products = await getProducts(filters);
    
    if (!products || products.length === 0) {
      return res.status(404).json({ error: 'No products found to export' });
    }

    // Validate format
    const supportedFormats = ['json', 'csv', 'xml', 'pdf'] as const;
    if (!supportedFormats.includes(format)) {
      return res.status(400).json({ error: 'Invalid export format' });
    }

    // Export the catalog
    const buffer = await catalogExportService.exportProducts(products, {
      format,
      includeImages: options?.includeImages ?? true,
      includePricing: options?.includePricing ?? true,
      includeCategories: options?.includeCategories ?? true,
    });

    // Set appropriate content type and disposition
    let contentType = 'application/octet-stream';
    let fileName = `catalog.${format}`;
    
    switch (format) {
      case 'json':
        contentType = 'application/json';
        break;
      case 'csv':
        contentType = 'text/csv';
        break;
      case 'xml':
        contentType = 'application/xml';
        break;
      case 'pdf':
        contentType = 'application/pdf';
        break;
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
    res.setHeader('Content-Length', buffer.length);
    
    res.send(buffer);
  } catch (error) {
    console.error('Catalog export error:', error);
    res.status(500).json({ error: 'Failed to export catalog' });
  }
}
