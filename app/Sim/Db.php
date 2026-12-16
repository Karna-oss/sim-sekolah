<?php
declare(strict_types=1);

namespace App\Sim;

/** Akses SQL minimal agar logika penyimpanan sama di Laravel dan di uji PDO. */
interface Db
{
    /** @return list<array<string,mixed>> */
    public function all(string $sql, array $bind = []): array;

    public function run(string $sql, array $bind = []): void;

    public function transaction(callable $fn): mixed;
}
