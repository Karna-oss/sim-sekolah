# SIM SMA Swaspana

Website sekolah yang menggabungkan **portal publik** dan **Sistem Informasi Manajemen (SIM)** dalam satu proyek. Dibangun dengan Laravel dan SQLite.

> **Seluruh data adalah fiktif.** Siswa, guru, alumni, keuangan, dan foto prestasi dibuat untuk uji coba. Tidak ada data orang sungguhan. Proyek ini dibuat sebagai bahan Praktik Kerja Lapangan (PKL).

## Fitur

### Portal publik (tanpa login)
- Beranda dengan layanan digital, pengumuman, dan berita
- Profil sekolah: visi misi, sejarah, struktur organisasi, daftar guru dan TU, komite, sarana prasarana
- Kurikulum Merdeka, peraturan akademik, kalender pendidikan
- Kesiswaan: OSIS, ekstrakurikuler, prestasi siswa, data siswa, peraturan sekolah
- Layanan: pembayaran digital, PPDB, portal orang tua, kantin cashless, perpustakaan, ujian online, e-rapor, keuangan, survei dan pemilihan OSIS, inventaris, BK, helpdesk
- Tracer alumni dan pencarian global (siswa, guru, alumni)
- Halaman **Keuangan** menampilkan persentase pembayaran SPP yang dihitung langsung dari data, sehingga berubah ketika pengelola memperbarui data

### SIM (perlu login)

| Peran | Yang bisa dilakukan |
| --- | --- |
| Siswa | Lihat e-rapor dan tagihan sendiri, ikut ujian online, isi survei, memilih Ketua OSIS |
| Guru | Input nilai mata pelajaran, lihat kelas yang diampu, data wali kelas |
| Pengelola (maks. 4) | Akademik dan e-rapor, keuangan, ujian dan survei, atau konten, sesuai bagiannya |
| Petugas inventaris | Daftar aset, per ruangan, mutasi, peminjaman, pemeliharaan |
| Admin | Semua modul, manajemen akun, log aktivitas |

Hak akses dijaga di server. Data yang dikirim ke pengunjung umum sudah disaring (nilai, hasil ujian, dan log tidak ikut terkirim), dan suara OSIS serta jawaban survei disamarkan.

## Teknologi

- PHP 8.3 dan Laravel
- SQLite (13 tabel `sim_*`)
- HTML, CSS, dan JavaScript murni untuk tampilan (tanpa framework front-end)
- Laravel Herd untuk pengembangan di Windows

## Pemasangan

Prasyarat: [Laravel Herd](https://herd.laravel.com) (sudah membawa PHP dan Composer).

```bash
# 1. Buat proyek Laravel baru
cd C:\Users\NAMA\Herd
composer create-project laravel/laravel sim-sekolah

# 2. Salin berkas proyek ini ke dalam folder sim-sekolah (timpa jika ditanya)

# 3. Pastikan .env memakai SQLite
#    DB_CONNECTION=sqlite

# 4. Buat tabel dan isi data
cd sim-sekolah
php artisan migrate:fresh
php artisan db:seed --class=SimSeeder
```

Hasil seeder yang benar: `Dimuat: 840 siswa, 211 guru, 24 kelas, 1062 akun`.

Buka `http://sim-sekolah.test`, lalu masuk lewat menu login.

### Akun demo

| Peran | Username | Kata sandi |
| --- | --- | --- |
| Admin | `admin` | `admin` |
| Pengelola keuangan | `keuangan` | `keuangan` |
| Guru | `GR-001` | `tegar` |
| Siswa | `Alvin Nugroho` | `alvin` |

Aturan kata sandi akun demo: siswa dan guru memakai nama depan huruf kecil, sedangkan admin, pengelola, dan petugas inventaris memakai username.

> **Peringatan:** kata sandi ini sengaja dibuat sederhana hanya untuk demo. Ganti semuanya dengan kata sandi acak sebelum dipakai di server yang bisa diakses publik.

## Struktur proyek

```
app/Sim/                 Inti aplikasi (SimCore, penyimpanan, seeder)
app/Http/Controllers/    SimController (pintu API)
app/Http/Middleware/     SecureHeaders
database/migrations/     Migrasi 13 tabel
database/seeders/        SimSeeder
database/seed/           Data akun awal (hash bcrypt)
routes/web.php           Rute halaman dan /sim-api
public/                  sim.html, app.js, sistem.js, admin.js, content.js, prestasi.js, data.json
deploy/                  Contoh konfigurasi Nginx, .env produksi, skrip update
```

## Publikasi

Panduan hosting di server Ubuntu (Nginx, PHP-FPM, sertifikat HTTPS dengan Certbot) ada di folder `deploy/` dan berkas `PANDUAN-LARAVEL.md`.

Sebelum dipakai sungguhan, selesaikan dulu:
- Mengganti kata sandi bawaan
- Memakai data dan izin yang sah dari sekolah
- Memindahkan pencarian data pribadi (NIK) ke balik login
- Cadangan database berkala dan integrasi pembayaran sungguhan

## Lisensi

Belum ditentukan. Tambahkan berkas `LICENSE` sesuai kebutuhan (misalnya MIT) sebelum repositori dibuat publik.
