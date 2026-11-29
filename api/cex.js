// Read-only, allowlisted proxy for CHECK EXPIRED API.
// This function intentionally does not implement or guess the mobile-app login flow.
const ALLOWED = new Set([
  'getPlu',
  'get_product_detail',
  'get_product_list',
  'get_rack_subdept',
  'item_by_rak',
  'getExpired',
  'item_expired'
]);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (process.env.CEX_API_ENABLED !== 'true') {
    return res.status(503).json({
      error: 'CHECK EXPIRED API integration is not enabled.',
      detail: 'Configure the authorized API access method in Vercel Environment Variables first.'
    });
  }

  const endpoint = String(req.query.endpoint || '');
  if (!ALLOWED.has(endpoint)) {
    return res.status(400).json({ error: 'Endpoint is not allowlisted.' });
  }

  const isRack = endpoint === 'item_by_rak';
  const key = isRack ? 'rack' : 'plu';
  const value = String(req.query[key] || '').trim();
  if (!value || value.length > 64) {
    return res.status(400).json({ error: `A valid ${key} parameter is required.` });
  }

  // The store is intentionally fixed to the requested store; clients cannot override it.
  const params = new URLSearchParams({ storeId: 'P263', [key]: value });
  const url = `https://app.alfastore.co.id/prd/api/cex/${endpoint}/?${params.toString()}`;

  const headers = { Accept: 'application/json' };
  const headerName = process.env.CEX_AUTH_HEADER_NAME;
  const headerValue = process.env.CEX_AUTH_HEADER_VALUE;
  if (headerName && headerValue) {
    // Store secrets only in Vercel server-side Environment Variables.
    headers[headerName] = headerValue;
  } else if (process.env.CEX_ALLOW_ANONYMOUS_READ !== 'true') {
    return res.status(503).json({
      error: 'Authorized API authentication is not configured.',
      detail: 'Do not paste account passwords, cookies, or tokens into the website. Configure only an approved API credential server-side.'
    });
  }

  try {
    const upstream = await fetch(url, {
      method: 'GET',
      headers,
      redirect: 'manual',
      signal: AbortSignal.timeout(12000)
    });
    const body = await upstream.text();
    res.status(upstream.status);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'text/plain; charset=utf-8');
    return res.send(body.slice(0, 200000));
  } catch (error) {
    return res.status(502).json({
      error: 'Could not reach CHECK EXPIRED upstream service.',
      detail: 'Network, TLS, or upstream timeout. Sensitive upstream details are not returned.'
    });
  }
};
