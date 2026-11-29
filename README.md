# Cek Stok P263 — paket deploy dan uji API CHECK EXPIRED

Paket ini berisi PWA dan dua fungsi Vercel:
- `/api/health` untuk memastikan deployment backend aktif (tidak menghubungi server CHECK EXPIRED).
- `/api/cex` untuk meneruskan pencarian GET read-only ke endpoint yang diizinkan.

## Status dan batasan
- `storeId` dikunci ke `P263`.
- Endpoint yang diizinkan: `getPlu`, `item_by_rak`, dan endpoint baca lain yang tercantum di `api/cex.js`.
- Integrasi dinonaktifkan secara default.
- Paket ini tidak mengandung kredensial API.
- Metode/parameter endpoint berasal dari pemeriksaan statis APK; autentikasi resmi dan skema respons server masih perlu dikonfirmasi.
- `CEX_REGION` opsional. Isi hanya jika nilai region yang benar sudah dikonfirmasi.

## Deploy ke Vercel
1. Unggah isi folder ini ke repository GitHub yang terhubung ke proyek Vercel `cekstok-one`, atau impor folder sebagai proyek baru.
2. Vercel Project Settings → General: Root Directory `.`; Framework Preset `Other`; Build Command kosong; Output Directory `.`.
3. Deploy.
4. Buka `https://cekstok-one.vercel.app/api/health`. Jika berhasil, akan muncul JSON `ok: true`. Ini hanya menguji deployment, bukan akses API upstream.

## Konfigurasi setelah ada akses API resmi
Di Vercel → Project → Settings → Environment Variables, masukkan:
- `CEX_API_ENABLED` = `true`
- `CEX_AUTH_HEADER_NAME` = nama header resmi dari pengelola API
- `CEX_AUTH_HEADER_VALUE` = kredensial read-only resmi
- `CEX_REGION` = region toko, hanya jika sudah dikonfirmasi

Jangan gunakan NIK/password login aplikasi, cookie sesi, atau kunci rahasia hasil ekstraksi APK sebagai kredensial integrasi. Jangan mengaktifkan akses anonim hanya untuk mencoba-coba. Setelah mengubah Environment Variables, lakukan Redeploy.

## Uji setelah autentikasi resmi dikonfigurasi
PLU:
`https://cekstok-one.vercel.app/api/cex?endpoint=getPlu&plu=415860`

Rak:
`https://cekstok-one.vercel.app/api/cex?endpoint=item_by_rak&rack=KODE_RAK`

Status yang mungkin:
- `200`: server mengirim respons; periksa struktur JSON dan isi data.
- `401` atau `403`: autentikasi/izin ditolak.
- `400`: parameter atau endpoint tidak sesuai.
- `503`: integrasi belum diaktifkan atau autentikasi belum dikonfigurasi.
- `502`: backend tidak dapat menjangkau server upstream.

Jangan membagikan kredensial API di chat atau di kode frontend.
