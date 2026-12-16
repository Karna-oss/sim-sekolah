<?php
declare(strict_types=1);

namespace App\Sim;

/** Memuat akun dan data induk (siswa, guru, kelas) ke tabel. Dipakai seeder dan uji. */
final class SimSeed
{
    public static function accounts(Db $db, string $accountsJson): int
    {
        $o = json_decode($accountsJson);
        $n = 0;
        $db->transaction(function () use ($db, $o, &$n) {
            $have = array_column($db->all('SELECT akey FROM sim_accounts'), 'akey', 'akey');
            foreach ($o as $k => $a) {
                if (isset($have[$k])) {
                    $db->run('UPDATE sim_accounts SET role = ?, username = ?, nama = ?, branch = ?, ref = ?, password_hash = ? WHERE akey = ?',
                        [$a->r, $a->u, $a->n, $a->b ?? null, $a->ref ?? null, $a->h, $k]);
                } else {
                    $db->run(
                        'INSERT INTO sim_accounts (akey, role, username, nama, branch, ref, password_hash, is_off, is_new) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0)',
                        [$k, $a->r, $a->u, $a->n, $a->b ?? null, $a->ref ?? null, $a->h]
                    );
                }
                $n++;
            }
        });
        return $n;
    }

    /** @return array{0:int,1:int,2:int} jumlah siswa, guru, kelas */
    public static function master(Db $db, string $dataJson): array
    {
        $d = json_decode($dataJson, true);
        $ns = $ng = $nk = 0;
        $db->transaction(function () use ($db, $d, &$ns, &$ng, &$nk) {
            $hk = array_column($db->all('SELECT kelas FROM sim_classes'), 'kelas', 'kelas');
            $hg = array_column($db->all('SELECT id FROM sim_teachers'), 'id', 'id');
            $hs = array_column($db->all('SELECT nis FROM sim_students'), 'nis', 'nis');
            $js = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES;
            foreach ($d['kelas'] as $k) {
                if (isset($hk[$k['kelas']])) $db->run('UPDATE sim_classes SET wali_id = ?, ruang = ? WHERE kelas = ?', [$k['wali'] ?? null, $k['ruang'] ?? null, $k['kelas']]);
                else $db->run('INSERT INTO sim_classes (kelas, wali_id, ruang) VALUES (?, ?, ?)', [$k['kelas'], $k['wali'] ?? null, $k['ruang'] ?? null]);
                $nk++;
            }
            foreach ($d['guru'] as $g) {
                if (isset($hg[$g['id']])) $db->run('UPDATE sim_teachers SET nama = ?, nip = ?, data = ? WHERE id = ?', [$g['nama'], $g['nip'] ?? null, json_encode($g, $js), $g['id']]);
                else $db->run('INSERT INTO sim_teachers (id, nama, nip, is_extra, data) VALUES (?, ?, ?, 0, ?)', [$g['id'], $g['nama'], $g['nip'] ?? null, json_encode($g, $js)]);
                $ng++;
            }
            foreach ($d['siswa'] as $s) {
                if (isset($hs[$s['nis']])) $db->run('UPDATE sim_students SET nama = ?, kelas = ?, nik = ?, data = ? WHERE nis = ?', [$s['nama'], $s['kelas'], $s['nik'] ?? null, json_encode($s, $js), $s['nis']]);
                else $db->run('INSERT INTO sim_students (nis, nama, kelas, nik, is_extra, data) VALUES (?, ?, ?, ?, 0, ?)', [$s['nis'], $s['nama'], $s['kelas'], $s['nik'] ?? null, json_encode($s, $js)]);
                $ns++;
            }
        });
        return [$ns, $ng, $nk];
    }
}
