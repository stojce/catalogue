import type { NextApiRequest, NextApiResponse } from 'next';
import { CatalogExportService } from '../../../lib/services/catalog-export.service';
import { Product } from '../../../types/product';
import { ProductService } from '../../../lib/services/product-processing.service';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get query parameters
    const {
      format = 'csv',
      includePricing = 'true',
      includeCategories = 'true',
      includeTags = 'true'
    } = req.query;

    // Validate format
    const validFormats = ['csv', 'json', 'excel'];
    if (!validFormats.includes(format as string)) {
      return res.status(400).json({ error: 'Invalid format. Supported formats: csv, json, excel' });
    }

    // Convert string booleans to actual booleans
    const options = {
      format: format as 'csv' | 'json' | 'excel',
      includePricing: includePricing === 'true',
      includeCategories: includeCategories === 'true',
      includeTags: includeTags === 'true'
    };

    // Fetch all products
    const productService = new ProductService();
    const products = await productService.getAllProducts();

    // Export catalog
    const exportResult = await CatalogExportService.exportCatalog(products, options);

    // Set appropriate headers based on format
    let contentType;
    switch (options.format) {
      case 'csv':
        contentType = 'text/csv';
        break;
      case 'json':
        contentType = 'application/json';
        break;
      case 'excel':
        contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        break;
      default:
        contentType = 'application/octet-stream';
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${exportResult.filename}"`);
    
    res.send(exportResult.data);
  } catch (error: any) {
    console.error('Catalog export failed:', error);
    res.status(500).json({ error: 'Failed to export catalog', details: error.message });
  }
}

// This is needed to disable Next.js default body parsing for file downloads
export const config = {
  api: {
    responseLimit: false,
  },
};