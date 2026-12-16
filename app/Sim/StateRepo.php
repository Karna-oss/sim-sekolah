<?php
declare(strict_types=1);

namespace App\Sim;

/**
 * Menyimpan "state" bersama ke tabel nyata dan membacanya kembali sebagai objek
 * yang bentuknya sama dengan yang dipakai SimCore dan tampilan.
 */
final class StateRepo
{
    private const SETTINGS = ['keu', 'ujian', 'survei', 'news', 'inv'];

    public function __construct(private Db $db) {}

    public function load(): \stdClass
    {
        $s = new \stdClass();

        foreach ($this->db->all("SELECT name, data FROM sim_settings WHERE name NOT LIKE 'sys.%'") as $r) {
            $v = json_decode((string) $r['data']);
            if ($v !== null) $s->{$r['name']} = $v;
        }
        foreach ($this->db->all('SELECT nis, idx, paid FROM sim_payments') as $r) {
            $s->bayar ??= new \stdClass();
            $nis = (string) $r['nis'];
            $s->bayar->$nis ??= new \stdClass();
            $s->bayar->$nis->{(string) $r['idx']} = (bool) $r['paid'];
        }
        foreach ($this->db->all('SELECT nis, subject, score FROM sim_grades') as $r) {
            $s->nilai ??= new \stdClass();
            $nis = (string) $r['nis'];
            $s->nilai->$nis ??= new \stdClass();
            $s->nilai->$nis->{(string) $r['subject']} = $r['score'] + 0;
        }
        foreach ($this->db->all('SELECT nis, note FROM sim_report_notes') as $r) {
            $s->rapor ??= new \stdClass();
            $s->rapor->catatan ??= new \stdClass();
            $s->rapor->catatan->{(string) $r['nis']} = (string) $r['note'];
        }
        foreach ($this->db->all('SELECT nis, exam_id, data FROM sim_exam_results') as $r) {
            $s->hasil ??= new \stdClass();
            $s->hasil->{$r['nis'] . '|' . $r['exam_id']} = json_decode((string) $r['data']);
        }
        foreach ($this->db->all('SELECT nis, data FROM sim_survey_responses') as $r) {
            $s->surveiResp ??= new \stdClass();
            $s->surveiResp->{(string) $r['nis']} = json_decode((string) $r['data']);
        }
        foreach ($this->db->all('SELECT nis, candidate FROM sim_votes') as $r) {
            $s->osis ??= new \stdClass();
            $s->osis->votes ??= new \stdClass();
            $s->osis->votes->{(string) $r['nis']} = (int) $r['candidate'];
        }
        $log = [];
        foreach ($this->db->all('SELECT t, actor, message FROM sim_logs ORDER BY t DESC, id DESC LIMIT 300') as $r) {
            $log[] = (object) ['t' => (int) $r['t'], 'u' => (string) $r['actor'], 'm' => (string) $r['message']];
        }
        if ($log) $s->log = $log;

        foreach ([['sim_students', 'extraSiswa', 'nis'], ['sim_teachers', 'extraGuru', 'id']] as [$tbl, $key, $pk]) {
            $rows = [];
            foreach ($this->db->all("SELECT data FROM $tbl WHERE is_extra = 1 ORDER BY $pk") as $r) {
                $rows[] = json_decode((string) $r['data']);
            }
            if ($rows) $s->$key = $rows;
        }
        return $s;
    }

    /** Tulis perubahan $new relatif terhadap $old (hasil load() sebelumnya). */
    public function save(\stdClass $new, \stdClass $old): void
    {
        $this->db->transaction(function () use ($new, $old) {
            $this->saveExtras($new, $old);
            $nisKnown = array_column($this->db->all('SELECT nis FROM sim_students'), 'nis', 'nis');

            // pengaturan berupa dokumen JSON
            foreach (self::SETTINGS as $k) $this->setting($k, $new->$k ?? null, $old->$k ?? null);
            $oc = $this->stripKey($old->osis ?? null, 'votes');
            $nc = $this->stripKey($new->osis ?? null, 'votes');
            $this->setting('osis', $nc, $oc);
            $or = $this->stripKey($old->rapor ?? null, 'catatan');
            $nr = $this->stripKey($new->rapor ?? null, 'catatan');
            $this->setting('rapor', $nr, $or);

            // pembayaran
            $this->diffRows($this->flat2($old->bayar ?? null), $this->flat2($new->bayar ?? null), $nisKnown,
                fn ($a, $b) => $this->db->run('DELETE FROM sim_payments WHERE nis = ? AND idx = ?', [$a, (int) $b]),
                fn ($a, $b, $v) => $this->db->run('INSERT INTO sim_payments (nis, idx, paid) VALUES (?, ?, ?)', [$a, (int) $b, $v ? 1 : 0]));
            // nilai
            $this->diffRows($this->flat2($old->nilai ?? null), $this->flat2($new->nilai ?? null), $nisKnown,
                fn ($a, $b) => $this->db->run('DELETE FROM sim_grades WHERE nis = ? AND subject = ?', [$a, $b]),
                fn ($a, $b, $v) => $this->db->run('INSERT INTO sim_grades (nis, subject, score) VALUES (?, ?, ?)', [$a, $b, (int) round((float) $v)]));
            // catatan rapor
            $this->diffRows($this->flat1($old->rapor->catatan ?? null), $this->flat1($new->rapor->catatan ?? null), $nisKnown,
                fn ($a) => $this->db->run('DELETE FROM sim_report_notes WHERE nis = ?', [$a]),
                fn ($a, $v) => $this->db->run('INSERT INTO sim_report_notes (nis, note) VALUES (?, ?)', [$a, (string) $v]));
            // hasil ujian: kunci "nis|idujian"
            $this->diffRows($this->flat1($old->hasil ?? null, true), $this->flat1($new->hasil ?? null, true), null,
                function ($k) { [$n, $e] = explode('|', $k, 2); $this->db->run('DELETE FROM sim_exam_results WHERE nis = ? AND exam_id = ?', [$n, $e]); },
                function ($k, $v) use ($nisKnown) {
                    [$n, $e] = explode('|', $k, 2);
                    if (!isset($nisKnown[$n])) return;
                    $this->db->run('INSERT INTO sim_exam_results (nis, exam_id, data) VALUES (?, ?, ?)', [$n, $e, $v]);
                });
            // jawaban survei
            $this->diffRows($this->flat1($old->surveiResp ?? null, true), $this->flat1($new->surveiResp ?? null, true), $nisKnown,
                fn ($a) => $this->db->run('DELETE FROM sim_survey_responses WHERE nis = ?', [$a]),
                fn ($a, $v) => $this->db->run('INSERT INTO sim_survey_responses (nis, data) VALUES (?, ?)', [$a, $v]));
            // suara OSIS
            $this->diffRows($this->flat1($old->osis->votes ?? null), $this->flat1($new->osis->votes ?? null), $nisKnown,
                fn ($a) => $this->db->run('DELETE FROM sim_votes WHERE nis = ?', [$a]),
                fn ($a, $v) => $this->db->run('INSERT INTO sim_votes (nis, candidate) VALUES (?, ?)', [$a, (int) $v]));

            $this->saveLog($new, $old);
        });
    }

    /* ---------- bantuan ---------- */
    private function stripKey(?\stdClass $o, string $k): ?\stdClass
    {
        if ($o === null) return null;
        $c = clone $o;
        unset($c->$k);
        return count((array) $c) ? $c : null;
    }

    private function setting(string $name, mixed $new, mixed $old): void
    {
        $nj = $new === null ? null : json_encode($new, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $oj = $old === null ? null : json_encode($old, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if ($nj === $oj) return;
        $this->db->run('DELETE FROM sim_settings WHERE name = ?', [$name]);
        if ($nj !== null) $this->db->run('INSERT INTO sim_settings (name, data) VALUES (?, ?)', [$name, $nj]);
    }

    /** objek 2 tingkat -> ["a\x1fb" => nilai] */
    private function flat2(mixed $o): array
    {
        $out = [];
        if (!is_object($o)) return $out;
        foreach ($o as $a => $inner) {
            if (!is_object($inner)) continue;
            foreach ($inner as $b => $v) $out[$a . "\x1f" . $b] = $v;
        }
        return $out;
    }

    /** objek 1 tingkat -> [kunci => nilai]; $json = nilai disimpan sebagai JSON */
    private function flat1(mixed $o, bool $json = false): array
    {
        $out = [];
        if (!is_object($o)) return $out;
        foreach ($o as $k => $v) $out[(string) $k] = $json ? json_encode($v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) : $v;
        return $out;
    }

    /**
     * Bandingkan dua peta datar lalu hapus/tulis baris yang berubah.
     * $del dan $put menerima bagian kunci (dipisah \x1f bila 2 tingkat) lalu nilai.
     */
    private function diffRows(array $old, array $new, ?array $known, callable $del, callable $put): void
    {
        foreach ($old as $k => $v) {
            if (!array_key_exists($k, $new)) $del(...explode("\x1f", (string) $k));
        }
        foreach ($new as $k => $v) {
            if (array_key_exists($k, $old) && $old[$k] === $v) continue;
            $parts = explode("\x1f", (string) $k);
            if ($known !== null && !isset($known[$parts[0]])) continue; // NIS tak dikenal diabaikan
            if (array_key_exists($k, $old)) $del(...$parts);
            $put(...[...$parts, $v]);
        }
    }

    private function saveExtras(\stdClass $new, \stdClass $old): void
    {
        foreach ([['extraSiswa', 'sim_students', 'nis', 'nama'], ['extraGuru', 'sim_teachers', 'id', 'nama']] as [$key, $tbl, $pk, $nm]) {
            $have = [];
            foreach (($old->$key ?? []) as $x) $have[$x->$pk] = 1;
            foreach (($new->$key ?? []) as $x) {
                if (!is_object($x) || !isset($x->$pk) || isset($have[$x->$pk])) continue;
                $ex = $this->db->all("SELECT 1 AS x FROM $tbl WHERE $pk = ?", [(string) $x->$pk]);
                if ($ex) continue;
                $json = json_encode($x, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
                if ($tbl === 'sim_students') {
                    $this->db->run('INSERT INTO sim_students (nis, nama, kelas, nik, is_extra, data) VALUES (?, ?, ?, ?, 1, ?)',
                        [(string) $x->nis, (string) ($x->nama ?? ''), (string) ($x->kelas ?? ''), isset($x->nik) ? (string) $x->nik : null, $json]);
                } else {
                    $this->db->run('INSERT INTO sim_teachers (id, nama, nip, is_extra, data) VALUES (?, ?, ?, 1, ?)',
                        [(string) $x->id, (string) ($x->nama ?? ''), isset($x->nip) ? (string) $x->nip : null, $json]);
                }
            }
        }
    }

    private function saveLog(\stdClass $new, \stdClass $old): void
    {
        $seen = [];
        foreach (($old->log ?? []) as $e) $seen[$e->t . '|' . $e->m] = 1;
        foreach (array_reverse($new->log ?? []) as $e) {
            if (isset($seen[$e->t . '|' . $e->m])) continue;
            $this->db->run('INSERT INTO sim_logs (t, actor, message) VALUES (?, ?, ?)', [(int) $e->t, mb_substr((string) $e->u, 0, 120), mb_substr((string) $e->m, 0, 255)]);
        }
        $ids = array_column($this->db->all('SELECT id FROM sim_logs ORDER BY t DESC, id DESC'), 'id');
        foreach (array_chunk(array_slice($ids, 300), 200) as $chunk) {
            $this->db->run('DELETE FROM sim_logs WHERE id IN (' . implode(',', array_fill(0, count($chunk), '?')) . ')', $chunk);
        }
    }
}
