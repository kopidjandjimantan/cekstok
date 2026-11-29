export default function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    ok: true,
    service: "cekstok-p263-secure-test",
    storeId: "P263",
    testKeyConfigured: Boolean(process.env.CEX_TEST_KEY),
    upstreamAuthConfigured: Boolean(
      process.env.CEX_AUTH_HEADER_NAME && process.env.CEX_AUTH_HEADER_VALUE
    )
  });
}
