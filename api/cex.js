const UPSTREAM_BASE = "https://app.alfastore.co.id/prd/api/cex/";

const ALLOWED = new Set(["getPlu"]);

function json(res, status, body) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.end(JSON.stringify(body));
}

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return json(res, 405, { error: "Method not allowed" });
  }

  const testKey = process.env.CEX_TEST_KEY;
  if (!testKey) {
    return json(res, 503, {
      error: "Test proxy is not configured.",
      detail: "Set CEX_TEST_KEY in Vercel Environment Variables."
    });
  }

  const suppliedKey = req.headers["x-cekstok-test-key"];
  if (!safeEqual(String(suppliedKey || ""), testKey)) {
    return json(res, 401, { error: "Unauthorized test request." });
  }

  const endpoint = String(req.query.endpoint || "");
  if (!ALLOWED.has(endpoint)) {
    return json(res, 400, { error: "Endpoint not allowed. This test only supports getPlu." });
  }

  const plu = String(req.query.plu || "").trim();
  if (!/^[0-9]{1,18}$/.test(plu)) {
    return json(res, 400, { error: "PLU must contain 1–18 digits." });
  }

  const url = new URL(endpoint + "/", UPSTREAM_BASE);
  url.searchParams.set("storeId", "P263");
  url.searchParams.set("plu", plu);

  const headers = { "Accept": "application/json" };

  // Optional: set these only if the official API documentation confirms the header.
  const authHeaderName = process.env.CEX_AUTH_HEADER_NAME;
  const authHeaderValue = process.env.CEX_AUTH_HEADER_VALUE;
  if (authHeaderName && authHeaderValue) {
    if (!/^[A-Za-z0-9-]{1,64}$/.test(authHeaderName)) {
      return json(res, 500, { error: "Invalid CEX_AUTH_HEADER_NAME configuration." });
    }
    headers[authHeaderName] = authHeaderValue;
  }

  try {
    const upstream = await fetch(url.toString(), {
      method: "GET",
      headers,
      redirect: "manual"
    });

    const raw = await upstream.text();
    let data;
    try { data = JSON.parse(raw); }
    catch { data = { raw: raw.slice(0, 4000) }; }

    return json(res, upstream.status, {
      ok: upstream.ok,
      storeId: "P263",
      endpoint,
      plu,
      upstreamStatus: upstream.status,
      data
    });
  } catch (error) {
    return json(res, 502, {
      error: "Could not reach CHECK EXPIRED upstream API.",
      detail: String(error && error.message ? error.message : error)
    });
  }
}
