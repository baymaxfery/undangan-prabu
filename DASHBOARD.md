> Panduan ini untuk V7. Setelah V7 terpasang, ikuti [panduan V8](V8.md) untuk login, draf lokal dan statistik terbaru.

# Dashboard pelanggan V7

## Sebelum rilis

1. Cadangkan database Supabase dan uji pada salinan terlebih dahulu. Periksa tabel public.invitations (id, slug unik, status, config), public.rsvps (id, invitation_id, guest_name, attendance, created_at), dan pastikan belum ada undangan dengan slug dashboard. Pindahkan slug tersebut dan perbarui tautan bila diperlukan. Pertahankan kebijakan baca undangan aktif, baca dan kirim RSVP publik, serta upload media versi lama.
2. Di Supabase Authentication aktifkan Email, pendaftaran pengguna baru dan template Magic Link dengan {{ .ConfirmationURL }}. Di URL Configuration izinkan https://undangan-prabu.prabumulihsatu500.workers.dev/dashboard sebagai Redirect URL. Tambahkan URL domain sendiri jika digunakan. Atur Site URL sesuai situs produksi. Untuk pelanggan umum gunakan SMTP yang sudah terverifikasi karena pengirim bawaan Supabase membatasi penerima.
3. Siapkan build Cloudflare dengan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY seperti versi sebelumnya. Jangan masukkan service role key. Jadwalkan jeda publikasi saat menjalankan supabase/migrations/202612220001_dashboard.sql sekali di SQL Editor lalu rilis V7 segera. Migrasi memblokir insert anonim versi lama. Jika rollback, kode lama tidak dapat menerbitkan tanpa penyesuaian izin. Jangan membuka akses update publik.
4. Masuk lewat /dashboard dengan membuka tautan email di browser tempat mengedit. Untuk draf baru, kembali ke tab editor dan tekan Terbitkan lagi. Draf lokal bisa dibaca pengguna lain di profil browser yang sama. Gunakan perangkat pribadi. Saat mengedit undangan terbit, tekan Simpan sebelum meninggalkan halaman karena perubahan tidak disimpan otomatis.
5. Uji dua akun, satu undangan uji, tautan publik tanpa login, perubahan nama, RSVP dan tombol Perbarui. Pastikan akun kedua tidak dapat mengedit atau membaca daftar tamu pertama. Periksa juga unggahan media dan email di domain produksi.

## Menghubungkan undangan lama

Pelanggan harus sudah masuk satu kali. Admin memeriksa bukti kepemilikan secara terpisah dan mencocokkan email terverifikasi di Authentication. Ganti kedua nilai contoh lalu jalankan di SQL Editor hanya untuk undangan yang sudah diverifikasi.

```sql
update public.invitations i set owner_id = u.id
from auth.users u
where i.slug = 'slug-undangan-lama' and i.owner_id is null
and u.email = 'pemilik@example.com' and u.email_confirmed_at is not null
returning i.slug, i.owner_id;
```

Harus muncul tepat satu baris. Jika tidak, periksa akun dan slug. Jangan memberikan akses hanya berdasarkan nama pasangan atau tautan publik.

## Privasi dan statistik

Daftar dan nomor WhatsApp disimpan di invitation_guests dengan RLS. Nama penerima ikut dalam URL pribadi. Tamu dapat meneruskan tautan itu. RSVP dan ucapan tetap tampil di undangan seperti sebelumnya. Ringkasan menghitung setiap kiriman RSVP, termasuk kiriman berulang, tanpa menyamakan nama dengan identitas tamu. Menghapus kontak tidak menghapus RSVP. WhatsApp membuka draf pesan untuk diperiksa dan dikirim manual.
