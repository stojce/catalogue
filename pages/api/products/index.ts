import { NextApiRequest, NextApiResponse } from 'next';
import { validateEnv } from '../../../lib/utils/env-validator';

// Validate environment on API startup
validateEnv();

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  // Implementation would go here
  res.status(200).json({ message: 'Products endpoint' });
}
