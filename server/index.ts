import express from 'express';
import type { NextFunction, Request, Response } from 'express';

const app = express();
const port = Number(process.env.API_PORT || 3001);

app.disable('x-powered-by');

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
  console.error('API request failed:', error);
  response.status(500).json({ error: 'The API request could not be completed.' });
});

app.listen(port, () => {
  console.log(`CampusTrade API listening on port ${port}.`);
});
