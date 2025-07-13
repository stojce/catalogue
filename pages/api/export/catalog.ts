import { NextApiRequest, NextApiResponse } from 'next';
import { CatalogExportService } from '../../../lib/services/catalog-export.service';
import { Product } from '../../../types/product';

// This would typically come from a database or external API
const getProducts = async (): Promise<Product[]> => {
  // Simulated product fetch - in real implementation this would query the database
  return [];
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { format = 'json', includePricing, includeCategories, includeMetadata } = req.query;

    const validFormats = ['csv', 'json', 'excel'];
    if (!validFormats.includes(format as string)) {
      return res.status(400).json({ error: 'Invalid format. Supported formats: csv, json, excel' });
    }

    const products = await getProducts();

    const options = {
      format: format as 'csv' | 'json' | 'excel',
      includePricing: includePricing === 'true',
      includeCategories: includeCategories === 'true',
      includeMetadata: includeMetadata === 'true',
    };

    const exportedData = await CatalogExportService.exportCatalog(products, options);

    // Set appropriate content type and disposition header
    let contentType: string;
    let filename: string;
    
    switch (format) {
      case 'csv':
        contentType = 'text/csv';
        filename = 'catalog.csv';
        break;
      case 'json':
        contentType = 'application/json';
        filename = 'catalog.json';
        break;
      case 'excel':
        contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        filename = 'catalog.xlsx';
        break;
      default:
        contentType = 'application/json';
        filename = 'catalog.json';
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    
    res.send(exportedData);
  } catch (error) {
    console.error('Catalog export error:', error);
    res.status(500).json({ error: 'Failed to export catalog' });
  }
}