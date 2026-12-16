#!/usr/bin/env bash
# Jalankan di server dari folder proyek setelah menimpa berkas baru:  bash deploy/update.sh
set -euo pipefail
composer install --no-dev --optimize-autoloader --no-interaction
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
chown -R www-data:www-data storage bootstrap/cache database
echo "Selesai."
