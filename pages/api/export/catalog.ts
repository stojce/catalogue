import { NextApiRequest, NextApiResponse } from 'next';
import { CatalogExportService } from '../../../lib/services/catalog-export.service';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { format = 'json', category } = req.query;
  
  try {
    const exportService = new CatalogExportService();
    let products;
    
    if (category) {
      products = await exportService.exportByCategory(category as string, format as string);
    } else {
      products = await exportService.exportAll(format as string);
    }
    
    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=catalog.${format}`);
      return res.status(200).send(products);
    }
    
    res.setHeader('Content-Type', 'application/json');
    return res.status(200).json({ products });
  } catch (error) {
    console.error('Catalog export error:', error);
    return res.status(500).json({ error: 'Failed to export catalog' });
  }
}
