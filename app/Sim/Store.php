<?php
declare(strict_types=1);

namespace App\Sim;

/** Penyimpanan: berkas (paket PHP murni) atau database (Laravel). */
interface Store
{
    /** Baca satu blok data (objek/array hasil json_decode tanpa assoc) atau $default. */
    public function rd(string $name, mixed $default): mixed;

    public function wr(string $name, mixed $data): void;

    /** Kunci eksklusif; kembalikan fungsi pembuka kunci. */
    public function lock(): callable;
}
