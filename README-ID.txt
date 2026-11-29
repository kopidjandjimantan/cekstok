CEK STOK BARANG — PWA Vercel 0.1.0

Deploy:
1. Gabungkan index.html, style.css, app.js, manifest.webmanifest, sw.js ke root repository GitHub project cekstok.
2. Pertahankan folder api/ yang sudah ada (khususnya api/cex.js dan api/health.js). Jangan menimpa backend dengan file lain.
3. Commit dan push. Vercel akan deploy otomatis.
4. Buka https://cekstok-one.vercel.app.

Fungsi:
- UI pencarian PLU.
- Memanggil /api/cex?endpoint=getPlu&plu=...
- Memasukkan x-cekstok-test-key pada permintaan; kunci tidak disimpan di localStorage atau cookie.
- Bisa ditambahkan ke layar utama Android melalui menu browser > Add to Home screen.

Catatan:
- Frontend ini memerlukan backend api/cex.js yang sudah dibuat sebelumnya.
- Backend hanya mengizinkan getPlu dan menetapkan storeId P263.
- Kunci tes yang dimasukkan di browser tetap dapat terlihat oleh pengguna perangkat saat dipakai; jangan gunakan sebagai autentikasi produksi.
- API upstream CHECK EXPIRED dan autentikasinya belum terverifikasi. Tampilan akan menunjukkan respons server apa adanya.
