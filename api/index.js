// Vercel serverless entry: every /api/* request is rewritten here (see vercel.json).
import { handle } from '../server/handler.js';

export default async function apiEntry(req, res) {
  const url = new URL(req.url, 'http://localhost');
  // vercel.json rewrites /api/<path> → /api/index?__path=<path>
  const original = url.searchParams.get('__path');
  return handle(req, res, original ? `/api/${original}` : undefined);
}
