# UndanganPrabu di Cloudflare Workers

Target uji adalah Worker undangan-prabu di workers.dev. Kode ini tidak memindahkan DNS, Supabase, atau file lama. Tautan netlify.app tetap memakai Netlify dan bisa mengonsumsi kredit sampai tamu beralih ke alamat baru.

## Persiapan

1. Gunakan Node.js 24 dan npm. Ekstrak ZIP di folder terpisah lalu jalankan `npm ci`.
2. Di root proyek buat .env.local berisi dua baris berikut. Ganti nilainya dengan URL proyek Supabase lama dan kunci publik anon atau publishable. Keduanya masuk ke JavaScript browser saat build. Jangan pakai service_role atau sb_secret. Jangan commit .env.local.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=KUNCI_PUBLIK
```

3. Jalankan `npm run cf:check` untuk build dan simulasi deploy. Untuk tes lokal jalankan `npm run cf:preview`. Jika memakai Supabase produksi, membuat undangan, mengunggah media, dan mengirim RSVP di halaman tamu benar-benar menulis data produksi. Gunakan proyek uji bila tersedia.
4. Jalankan `npx wrangler login` lewat browser dan cek akun dengan `npx wrangler whoami`. Pastikan Worker undangan-prabu adalah milik proyek ini. Bila mengganti nama, ubah name dan services[0].service di wrangler.jsonc bersamaan.
5. Jalankan `npm run cf:deploy`. Perintah ini memeriksa variabel, membangun ulang dan mengunggah aplikasi ke Cloudflare. Jangan memakai hasil build simulasi. Bila mengatur Workers Builds, gunakan Node 24, masukkan kedua variabel sebagai build variables, gunakan build command npm run lint dan deploy command npm run cf:deploy. Jangan hubungkan branch produksi Netlify untuk uji ini.

## Verifikasi sebelum membagikan link

- Cek halaman utama dan /editor?theme=royal. Buka undangan yang sudah ada di /slug-undangan?to=Budi. Pastikan nama, foto, galeri, dan musik benar.
- Periksa kebijakan akses Supabase dan batas upload. Uji pembuatan slug unik, unggah berkas, dan kirim satu RSVP di data uji. Pastikan hasil muncul setelah reload. Jangan masukkan data tamu asli ke undangan uji.
- Pantau CPU, error dan permintaan di dashboard Workers serta transfer data Supabase. Aset lokal disajikan dari Workers Static Assets. R2 dan Cloudflare Images tidak diperlukan untuk konfigurasi ini.
- Bagikan URL baru setelah lulus uji. Jika ada masalah gunakan kembali URL Netlify. Jangan matikan situs lama selama link lama masih dibutuhkan. DNS domain netlify.app tidak bisa dipindahkan ke Cloudflare.
