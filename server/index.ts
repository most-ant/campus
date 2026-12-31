import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '../src/lib/database.types.js';

dotenv.config({ path: '.env.local' });
dotenv.config();

const app = express();
const port = Number(process.env.API_PORT || 3001);
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

app.disable('x-powered-by');
app.use(express.json({ limit: '8kb' }));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', momoCheckoutEnabled: false });
});

app.post('/api/payments/momo/initiate', async (request: Request, response: Response, next: NextFunction) => {
  if (!supabaseUrl || !supabaseAnonKey) {
    response.status(503).json({ error: 'Payment service is not configured. No payment was initiated.' });
    return;
  }

  const authorization = request.header('authorization') || '';
  const accessToken = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!accessToken) {
    response.status(401).json({ error: 'Sign in is required before requesting checkout.' });
    return;
  }

  const listingId = request.body?.listingId;
  if (typeof listingId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(listingId)) {
    response.status(400).json({ error: 'A valid listingId is required.' });
    return;
  }

  const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });

  try {
    const { data: authData, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !authData.user) {
      response.status(401).json({ error: 'Your sign-in session is invalid or expired.' });
      return;
    }

    const { data: listing, error: listingError } = await supabase
      .from('listings')
      .select('id, seller_id, price_rwf, status')
      .eq('id', listingId)
      .maybeSingle();
    if (listingError) throw listingError;
    if (!listing) {
      response.status(404).json({ error: 'Listing was not found or is no longer available.' });
      return;
    }
    if (listing.seller_id === authData.user.id) {
      response.status(403).json({ error: 'You cannot purchase your own listing.' });
      return;
    }
    if (listing.status !== 'available') {
      response.status(409).json({ error: 'This listing is no longer available.' });
      return;
    }

    response.status(503).json({
      error: 'MTN collection, callback verification, escrow, and refunds are not implemented yet. No payment was initiated.',
    });
  } catch (error) {
    next(error);
  }
});

app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
  console.error('API request failed:', error);
  response.status(500).json({ error: 'The API request could not be completed.' });
});

app.listen(port, () => {
  console.log(`CampusTrade API listening on port ${port}. MoMo checkout remains disabled.`);
});
