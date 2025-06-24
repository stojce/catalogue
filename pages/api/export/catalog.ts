import type { NextApiRequest, NextApiResponse } from 'next';
import { CatalogExportService } from '../../../lib/services/catalog-export.service';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { format = 'json', category, dateRange } = req.query;

  try {
    const service = new CatalogExportService();
    
    if (format === 'csv') {
      const csvData = await service.exportCatalogAsCSV({
        category: Array.isArray(category) ? category[0] : category,
        dateRange: Array.isArray(dateRange) ? dateRange : undefined
      });
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=catalog-${new Date().toISOString().split('T')[0]}.csv`);
      res.send(csvData);
    } else {
      const jsonData = await service.exportCatalogAsJSON({
        category: Array.isArray(category) ? category[0] : category,
        dateRange: Array.isArray(dateRange) ? dateRange : undefined
      });
      
      res.setHeader('Content-Type', 'application/json');
      res.status(200).json(jsonData);
    }
  } catch (error) {
    console.error('Error exporting catalog:', error);
    res.status(500).json({ error: 'Failed to export catalog' });
  }
}
