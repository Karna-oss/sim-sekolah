<?php
declare(strict_types=1);

namespace App\Sim;

/** Dilempar untuk menghentikan permintaan dengan respons tertentu. */
final class Halt extends \RuntimeException
{
    public function __construct(public array $payload, public int $status = 200)
    {
        parent::__construct('halt');
    }
}
