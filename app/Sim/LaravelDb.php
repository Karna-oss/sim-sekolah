<?php
declare(strict_types=1);

namespace App\Sim;

use Illuminate\Support\Facades\DB as LaravelDatabase;

/** Adapter untuk koneksi database Laravel. */
final class LaravelDb implements Db
{
    public function all(string $sql, array $bind = []): array
    {
        return array_map(fn ($r) => (array) $r, LaravelDatabase::select($sql, $bind));
    }

    public function run(string $sql, array $bind = []): void
    {
        LaravelDatabase::statement($sql, $bind);
    }

    public function transaction(callable $fn): mixed
    {
        return LaravelDatabase::transaction($fn);
    }
}
