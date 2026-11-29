# Cek Stok P263 — integrasi CHECK EXPIRED (probe baca)

## Status
Proyek ini menambahkan UI uji pencarian PLU dan rak serta backend Vercel serverless
yang hanya meneruskan permintaan GET ke endpoint yang diizinkan. Ini adalah
kerangka integrasi, BUKAN koneksi yang sudah aktif. Secara default endpoint
backend mengembalikan HTTP 503 sampai pemilik sistem memberi metode akses API
yang disetujui dan variabel lingkungan dikonfigurasi.

## Temuan statis dari APK yang tersedia
Base URL: `https://app.alfastore.co.id/prd/api/cex/`

Path yang terlihat:
- `getPlu/`
- `get_product_detail/`
- `get_product_list/`
- `get_rack_subdept/`
- `item_by_rak/`
- `getExpired/`
- `item_expired/`

String query yang tertanam:
- `storeId=`
- `&plu=`
- `&rack=`

Skema lokal yang ditemukan mencakup `plu`, `barcode`, `descp`, `planogram`,
`on_hand`, `subdept`, `tgl_exp_terdekat`, `hari_remain`, dan `store_id`.
APK juga memuat string `/prd/api/sis/login/`, tetapi format login, HTTP method,
header, token/session, serta struktur respons belum dapat dipastikan dari
pemeriksaan string statis. Tidak boleh menganggap endpoint login sebagai API
yang boleh dipanggil dengan kredensial aplikasi.

Satu percobaan membuka endpoint daftar produk tanpa autentikasi melalui browser
alat tidak berhasil diakses. Karena itu tidak ada bukti bahwa endpoint dapat
diakses publik.

## Cara mengaktifkan setelah mendapat izin akses API
Di Vercel → Project → Settings → Environment Variables, tambahkan:

- `CEX_API_ENABLED` = `true`
- `CEX_AUTH_HEADER_NAME` = nama header resmi yang didokumentasikan oleh pemilik API
- `CEX_AUTH_HEADER_VALUE` = nilai kredensial integrasi resmi yang diberikan pengelola

Jika pemilik API secara eksplisit menyatakan endpoint baca tidak membutuhkan
autentikasi, gunakan `CEX_ALLOW_ANONYMOUS_READ=true` sebagai pengganti dua
variabel header. Jangan mengaktifkan opsi ini hanya berdasarkan tebakan.

Jangan gunakan NIK/password login aplikasi sebagai `CEX_AUTH_HEADER_VALUE`.
Jangan menyimpan password, cookie sesi aplikasi, atau token pengguna di frontend.
Jangan melakukan bypass certificate pinning, reverse-engineer session rahasia,
atau mengakses data toko tanpa izin.

Setelah env var resmi tersedia, redeploy Vercel. UI menyediakan uji GET:
- `getPlu/?storeId=P263&plu=...`
- `item_by_rak/?storeId=P263&rack=...`

Catatan: GET dan nama parameter disusun dari string URL/query yang ditemukan
dalam APK; HTTP method dan kebutuhan parameter masih harus dikonfirmasi oleh
pengelola API. Proxy dibatasi hanya ke GET dan endpoint allowlist. Respons
ditampilkan mentah untuk inspeksi karena skema JSON belum diketahui.

## Deploy
- Root Directory: `.`
- Framework Preset: Other
- Build Command: kosong
- Output Directory: `.`
- Deploy ulang setelah upload.

## Keamanan
Endpoint proxy ini hanya mengizinkan endpoint baca yang ada di allowlist,
memaksa `storeId=P263`, memvalidasi input, tidak meneruskan header browser,
dan tidak menulis rahasia ke log. Jangan menambahkan endpoint update/delete
sebelum ada otorisasi dan kontrak API tertulis.
