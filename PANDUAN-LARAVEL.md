# SIM SMA Swaspana - versi Laravel (tahap 2: tabel nyata + persiapan hosting)

Lapisan ini ditimpa di atas proyek Laravel 12 baru bernama `sim-sekolah`. Database: SQLite (bawaan).

## Pasang lokal (PowerShell)
    cd C:\Users\r3asu\Herd
    composer create-project "laravel/laravel:~12.0" sim-sekolah
    # ekstrak zip ini ke C:\Users\r3asu\Herd\sim-sekolah, pilih "Replace the files"
    cd sim-sekolah
    php artisan migrate:fresh
    php artisan db:seed --class=SimSeeder
    # buka http://sim-sekolah.test   (atau http://sim-sekolah.test/sim untuk langsung ke login)

## Tabel
sim_students, sim_teachers, sim_classes (data induk); sim_accounts, sim_sessions;
sim_payments, sim_grades, sim_report_notes, sim_exam_results, sim_survey_responses, sim_votes, sim_logs;
sim_settings (keuangan, jadwal ujian, survei, berita, inventaris).

## Hosting dan HTTPS
Lihat folder deploy/ dan bagian G pada dokumen tutorial.
