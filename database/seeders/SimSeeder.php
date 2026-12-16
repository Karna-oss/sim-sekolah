<?php

namespace Database\Seeders;

use App\Sim\LaravelDb;
use App\Sim\SimSeed;
use Illuminate\Database\Seeder;

class SimSeeder extends Seeder
{
    public function run(): void
    {
        $db = new LaravelDb();
        [$s, $g, $k] = SimSeed::master($db, file_get_contents(public_path('data.json')));
        $a = SimSeed::accounts($db, file_get_contents(database_path('seed/accounts.json')));
        $this->command?->info("Dimuat: {$s} siswa, {$g} guru, {$k} kelas, {$a} akun");
    }
}
