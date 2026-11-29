# Cek Stok P263 — update integrasi

## Kondisi aplikasi
- PWA statis untuk Vercel (Framework Preset: Other).
- Pencatatan dan riwayat masih lokal di browser (`localStorage`).
- OCR screenshot berjalan di perangkat melalui Tesseract.js CDN.
- Store ID yang disiapkan: `P263`.
- Belum ada koneksi live ke layanan CHECK EXPIRED.

## Endpoint yang teridentifikasi dari APK
Base URL:
`https://app.alfastore.co.id/prd/api/cex/`

Path yang terlihat pada APK:
- `get_product_list/`
- `get_product_detail/`
- `getPlu/`
- `get_rack_subdept/`
- `get_umur_product/`
- `item_by_rak/`
- `getExpired/`
- `item_expired/`
- `expiredReason/`
- `lewat_rh/`
- `mendekati_rh/`
- `partial_so_schedule/`
- `tgl_expose/`
- `UpdExpired/`
- `DelCekExpired/`
- `putExpired/`

APK juga memuat `/prd/api/sis/login/` dan endpoint status toko.
Temuan ini berasal dari pemeriksaan statis string APK. Ini TIDAK membuktikan
metode HTTP, parameter lengkap, format JSON, maupun mekanisme autentikasi.

## Mengaktifkan integrasi live
Sebelum menulis konektor API, diperlukan dokumentasi/izin integrasi dari pemilik
sistem atau kontrak API resmi yang menjelaskan:
1. metode login dan alur token/session;
2. header yang diwajibkan dan masa berlaku token;
3. metode HTTP dan parameter untuk setiap endpoint;
4. contoh respons sukses dan gagal (hapus data pribadi/rahasia);
5. batas penggunaan dan izin akses untuk Store ID P263.

Jangan menyimpan NIK, password, cookie, atau token di `app.js`, HTML, atau
variabel frontend. Jika integrasi disetujui, autentikasi dan pemanggilan API
harus dilakukan dari backend/serverless function dengan secret Vercel
Environment Variables. Jangan mencoba melewati autentikasi aplikasi.

## Deployment Vercel
- Root Directory: folder proyek ini.
- Framework Preset: Other.
- Build Command: kosong.
- Output Directory: `.`.
- Deploy ulang setelah upload.
- Setelah deploy, tutup aplikasi/PWA lalu buka ulang. Jika cache lama masih
  muncul, lakukan hard refresh atau hapus data situs di browser.

## Perubahan pada update ini
- Menghapus service worker duplikat; aplikasi hanya mendaftarkan `sw.js`.
- Mengganti strategi cache dan menaikkan versi cache agar deployment baru
  tidak terus tertahan oleh cache lama.
- Menambahkan status integrasi agar aplikasi tidak memberi kesan bahwa data
  live sudah tersambung.
- Tidak memasukkan kredensial login ke dalam proyek.
