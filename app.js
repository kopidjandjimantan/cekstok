const pluInput = document.querySelector("#plu");
const keyInput = document.querySelector("#testKey");
const searchButton = document.querySelector("#search");
const statusBox = document.querySelector("#status");
const resultBox = document.querySelector("#result");

function showStatus(text, kind="info") {
  statusBox.textContent = text;
  statusBox.dataset.kind = kind;
}
searchButton.addEventListener("click", async () => {
  const plu = pluInput.value.trim();
  const key = keyInput.value;
  if (!/^[0-9]{1,18}$/.test(plu)) {
    showStatus("PLU harus berupa angka (1–18 digit).", "error");
    pluInput.focus(); return;
  }
  if (!key) {
    showStatus("Masukkan CEX_TEST_KEY dari Environment Variables Vercel.", "error");
    keyInput.focus(); return;
  }
  searchButton.disabled = true;
  resultBox.classList.remove("empty");
  resultBox.textContent = "Menghubungi server...";
  showStatus("Permintaan sedang diproses…");
  try {
    const url = `/api/cex?endpoint=getPlu&plu=${encodeURIComponent(plu)}`;
    const response = await fetch(url, {
      method: "GET",
      headers: { "x-cekstok-test-key": key, "Accept": "application/json" },
      cache: "no-store"
    });
    const body = await response.text();
    let parsed;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    resultBox.textContent = typeof parsed === "string" ? parsed : JSON.stringify(parsed, null, 2);
    showStatus(`Respons diterima: HTTP ${response.status}.`, response.ok ? "success" : "error");
  } catch (error) {
    resultBox.textContent = String(error);
    showStatus("Tidak dapat menghubungi proxy Vercel.", "error");
  } finally {
    searchButton.disabled = false;
  }
});
pluInput.addEventListener("keydown", e => { if (e.key === "Enter") searchButton.click(); });
