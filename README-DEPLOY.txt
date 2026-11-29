# Cek Stok – uji API CHECK EXPIRED (P263)

Paket ini menambahkan proxy Vercel untuk **uji baca saja** endpoint `getPlu`.
Proxy membatasi endpoint, menetapkan `storeId=P263`, dan mewajibkan kunci tes
yang disimpan di Environment Variables Vercel.

## Penting

- URL upstream berasal dari string yang ditemukan di APK:
  `https://app.alfastore.co.id/prd/api/cex/getPlu/`
- Bentuk parameter `storeId` dan `plu` berasal dari petunjuk string APK.
- Metode GET dan kebutuhan header autentikasi upstream belum terverifikasi
  melalui dokumentasi resmi. Implementasi ini menguji GET sebagai percobaan,
  bukan klaim bahwa itulah protokol resmi.
- Header `Api-Key` ditemukan sebagai nama header di APK, tetapi nilainya
  belum teridentifikasi. Jangan mengisi nilai tebakan atau password akun.
- Proxy tidak menulis/mengubah data di CHECK EXPIRED.

## Deploy

1. Ekstrak isi ZIP ke root project Vercel `cekstok` (gabungkan folder `api`
   dengan project yang sudah ada; jangan hapus file PWA).
2. Deploy ulang.
3. Di Vercel > Project `cekstok` > Settings > Environment Variables, tambahkan:
   - `CEX_TEST_KEY` = buat nilai acak panjang khusus untuk pengujian.
   - `CEX_AUTH_HEADER_NAME` dan `CEX_AUTH_HEADER_VALUE` = **opsional**;
     hanya isi jika format dan nilai autentikasi upstream sudah resmi diketahui.
4. Redeploy setelah mengubah Environment Variables.

Jangan masukkan `CEX_TEST_KEY` ke JavaScript frontend, HTML, Git repository,
atau chat. Simpan di password manager.

## Periksa status

Buka:

`https://cekstok-one.vercel.app/api/health`

Status `testKeyConfigured: true` berarti kunci tes sudah terpasang.
`upstreamAuthConfigured: false` berarti belum ada kredensial upstream resmi.

## Uji PLU 415860

Gunakan terminal lokal atau Postman. Ganti `ISI_KUNCI_TES` dengan nilai
`CEX_TEST_KEY` yang dibuat di Vercel:

```bash
curl -i \
  -H "x-cekstok-test-key: ISI_KUNCI_TES" \
  "https://cekstok-one.vercel.app/api/cex?endpoint=getPlu&plu=415860"
```

Respons HTTP dari upstream akan diteruskan sebagai `upstreamStatus`.
Jika server CHECK EXPIRED menolak permintaan, hasil itu membantu mengidentifikasi
bahwa masih ada kebutuhan autentikasi/header tambahan. Jangan membagikan
nilai kunci tes maupun kredensial upstream.
