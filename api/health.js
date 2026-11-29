// Deployment health check. Does not contact CHECK EXPIRED or expose secrets.
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  return res.status(200).json({
    ok: true,
    service: 'cekstok-p263-api',
    storeId: 'P263',
    upstreamEnabled: process.env.CEX_API_ENABLED === 'true',
    authConfigured: Boolean(process.env.CEX_AUTH_HEADER_NAME && process.env.CEX_AUTH_HEADER_VALUE),
    regionConfigured: Boolean(process.env.CEX_REGION)
  });
};
