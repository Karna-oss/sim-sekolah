<?php
declare(strict_types=1);

namespace App\Sim;

/** Adapter PDO (dipakai untuk pengujian tanpa Laravel). */
final class PdoDb implements Db
{
    public function __construct(private \PDO $pdo)
    {
        $this->pdo->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
    }

    public function all(string $sql, array $bind = []): array
    {
        $st = $this->pdo->prepare($sql);
        $st->execute($bind);
        return $st->fetchAll(\PDO::FETCH_ASSOC);
    }

    public function run(string $sql, array $bind = []): void
    {
        $this->pdo->prepare($sql)->execute($bind);
    }

    public function transaction(callable $fn): mixed
    {
        $this->pdo->beginTransaction();
        try {
            $r = $fn();
            $this->pdo->commit();
            return $r;
        } catch (\Throwable $e) {
            $this->pdo->rollBack();
            throw $e;
        }
    }
}
