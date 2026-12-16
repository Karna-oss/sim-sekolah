<?php
declare(strict_types=1);

namespace App\Sim;

/**
 * Inti API SIM SMA Swaspana: login, sesi, state bersama, izin per peran.
 * Dipakai oleh api.php (paket Herd tanpa Laravel) dan oleh SimController (Laravel).
 */
final class SimCore
{
    public const MAX_PENGELOLA = 4;
    public const SESSION_TTL = 43200;

    public function __construct(private Store $db) {}

    /** @return array{0:array,1:int} [payload, httpStatus] */
    public function handle(string $a, array $get, ?object $body, string $ip): array
    {
        try {
            return [$this->route($a, $get, $body, $ip), 200];
        } catch (Halt $h) {
            return [$h->payload, $h->status];
        }
    }

    private function fail(string $m, int $code = 400): never
    {
        throw new Halt(['ok' => false, 'error' => $m], $code);
    }

    private function bget(?object $b, string $k, mixed $d = null): mixed
    {
        return ($b !== null && isset($b->$k)) ? $b->$k : $d;
    }

    /* ---------- rahasia, akun, sesi ---------- */
    private function secret(): string
    {
        $s = $this->db->rd('secret', null);
        if (!is_string($s) || $s === '') {
            $s = bin2hex(random_bytes(24));
            $this->db->wr('secret', $s);
        }
        return $s;
    }

    private function anon(string $nis): string
    {
        return substr(hash_hmac('sha256', $nis, $this->secret()), 0, 12);
    }

    private function accounts(): object
    {
        $a = $this->db->rd('accounts', null);
        return is_object($a) ? $a : new \stdClass();
    }

    private function akey(object $a): string
    {
        return $a->r . ':' . $a->u;
    }

    private function pubacc(object $a): array
    {
        $o = ['r' => $a->r, 'u' => $a->u, 'n' => $a->n];
        if (isset($a->b)) $o['b'] = $a->b;
        if (isset($a->ref)) $o['ref'] = $a->ref;
        return $o;
    }

    private function findAcc(object $accs, string $id): ?object
    {
        $id = mb_strtolower(trim($id));
        if ($id === '') return null;
        $hit = null;
        foreach ($accs as $a) {
            $n = mb_strtolower($a->n);
            if (mb_strtolower($a->u) === $id || $n === $id) {
                $hit = $a;
            } elseif ($a->r === 'guru' && trim(explode(',', $n)[0]) === $id && $hit === null) {
                $hit = $a;
            }
        }
        return $hit;
    }

    private function throttle(string $id, bool $fail, string $ip): void
    {
        $k = hash('sha256', $ip . '|' . mb_strtolower($id));
        $un = $this->db->lock();
        try {
            $t = $this->db->rd('throttle', new \stdClass());
            if (!is_object($t)) $t = new \stdClass();
            $now = time();
            foreach ($t as $kk => $v) {
                if ($v->until < $now) unset($t->$kk);
            }
            if ($fail) {
                $e = $t->$k ?? (object)['n' => 0, 'until' => $now + 600];
                $e->n++;
                $e->until = $now + 600;
                $t->$k = $e;
                $this->db->wr('throttle', $t);
            } elseif (isset($t->$k) && $t->$k->n >= 8) {
                $this->fail('Terlalu banyak percobaan. Coba lagi 10 menit lagi.', 429);
            }
        } finally {
            $un();
        }
    }

    private function newSession(object $a): string
    {
        $tok = bin2hex(random_bytes(20));
        $un = $this->db->lock();
        try {
            $s = $this->db->rd('sessions', new \stdClass());
            if (!is_object($s)) $s = new \stdClass();
            $now = time();
            foreach ($s as $k => $v) {
                if ($v->exp < $now) unset($s->$k);
            }
            $s->$tok = (object)['k' => $this->akey($a), 'exp' => $now + self::SESSION_TTL];
            $this->db->wr('sessions', $s);
        } finally {
            $un();
        }
        return $tok;
    }

    private function auth(?string $tok): ?object
    {
        if (!$tok) return null;
        $s = $this->db->rd('sessions', new \stdClass());
        if (!is_object($s) || !isset($s->$tok) || $s->$tok->exp < time()) return null;
        $accs = $this->accounts();
        $k = $s->$tok->k;
        if (!isset($accs->$k) || !empty($accs->$k->off)) return null;
        return $accs->$k;
    }

    private function need(?string $tok): object
    {
        $a = $this->auth($tok);
        if (!$a) $this->fail('Sesi berakhir. Masuk lagi.', 401);
        return $a;
    }

    /* ---------- state bersama ---------- */
    private function st(): object
    {
        $s = $this->db->rd('state', null);
        return is_object($s) ? $s : new \stdClass();
    }

    private function getp(object $root, array $path): mixed
    {
        $n = $root;
        foreach ($path as $p) {
            if (!is_object($n) || !property_exists($n, $p)) return null;
            $n = $n->$p;
        }
        return $n;
    }

    private function hasp(object $root, array $path): bool
    {
        $n = $root;
        foreach ($path as $p) {
            if (!is_object($n) || !property_exists($n, $p)) return false;
            $n = $n->$p;
        }
        return true;
    }

    private function setp(object $root, array $path, mixed $val, bool $del): void
    {
        $n = $root;
        $last = array_pop($path);
        foreach ($path as $p) {
            if (!isset($n->$p) || !is_object($n->$p)) {
                if ($del) return;
                $n->$p = new \stdClass();
            }
            $n = $n->$p;
        }
        if ($del) unset($n->$last); else $n->$last = $val;
    }

    private function leaves(mixed $v, array $path, array &$out): void
    {
        if (is_object($v)) {
            foreach ($v as $k => $x) $this->leaves($x, array_merge($path, [(string)$k]), $out);
            return;
        }
        $out[] = [$path, $v];
    }

    private function clonej(mixed $o): mixed
    {
        return json_decode(json_encode($o));
    }

    private function canWrite(object $a, array $p, mixed $val, object $before): bool
    {
        $top = $p[0];
        if (in_array($top, ['pins', 'off', 'newAcc'], true)) return false;
        if ($top === 'log') return false;
        if ($a->r === 'admin') return true;
        if ($a->r === 'pengelola') {
            $m = ['akademik' => ['rapor', 'nilai'], 'keuangan' => ['keu', 'bayar'], 'ujian' => ['ujian', 'survei', 'osis'], 'konten' => ['news']];
            return in_array($top, $m[$a->b ?? ''] ?? [], true);
        }
        if ($a->r === 'inventaris') return $top === 'inv';
        if ($a->r === 'guru') {
            if ($top !== 'nilai' || count($p) < 3) return false;
            return is_numeric($val) && $val >= 0 && $val <= 100;
        }
        if ($a->r === 'siswa') {
            $nis = $a->u;
            if ($top === 'hasil') {
                return count($p) >= 2 && str_starts_with($p[1], $nis . '|') && !$this->hasp($before, array_slice($p, 0, 2));
            }
            if ($top === 'surveiResp') {
                return count($p) >= 2 && $p[1] === $nis && !$this->hasp($before, ['surveiResp', $nis]);
            }
            if ($top === 'osis') {
                if (count($p) < 3 || $p[1] !== 'votes' || $p[2] !== $nis) return false;
                $buka = $this->getp($before, ['osis', 'buka']);
                return $buka !== false && !$this->hasp($before, ['osis', 'votes', $nis]) && is_numeric($val);
            }
            return false;
        }
        return false;
    }

    private function applyPatch(object $a, object $patch): array
    {
        $un = $this->db->lock();
        try {
            $S = $this->st();
            $before = $this->clonej($S);
            $L = [];
            $this->leaves($patch, [], $L);
            $ok = 0;
            $no = 0;
            foreach ($L as $i => [$p, $v]) {
                if ($p[0] === 'log' && count($p) === 1) {
                    if (is_array($v)) {
                        $cur = isset($S->log) && is_array($S->log) ? $S->log : [];
                        $seen = [];
                        foreach ($cur as $e) $seen[($e->t ?? 0) . '|' . ($e->m ?? '')] = 1;
                        foreach ($v as $e) {
                            if (!is_object($e) || !isset($e->t, $e->m)) continue;
                            $kk = $e->t . '|' . $e->m;
                            if (isset($seen[$kk])) continue;
                            $seen[$kk] = 1;
                            $cur[] = (object)['t' => (int)$e->t, 'u' => $a->n, 'm' => mb_substr((string)$e->m, 0, 200)];
                        }
                        usort($cur, fn($x, $y) => $y->t <=> $x->t);
                        $S->log = array_slice($cur, 0, 300);
                        $ok++;
                    }
                    unset($L[$i]);
                }
            }
            foreach ($L as [$p, $v]) {
                $del = ($v === null);
                if ($del && $a->r === 'admin' && count($p) === 3 && $p[0] === 'osis' && $p[1] === 'votes') {
                    $b = $this->getp($S, ['osis', 'votes']);
                    if (is_object($b)) foreach ($b as $real => $_) {
                        if ($this->anon((string)$real) === $p[2]) { $p[2] = (string)$real; break; }
                    }
                } elseif ($del && $a->r === 'admin' && count($p) >= 2 && $p[0] === 'surveiResp') {
                    $b = $this->getp($S, ['surveiResp']);
                    if (is_object($b)) foreach ($b as $real => $_) {
                        if ($this->anon((string)$real) === $p[1]) { $p[1] = (string)$real; break; }
                    }
                }
                if (!$this->canWrite($a, $p, $v, $before)) { $no++; continue; }
                $this->setp($S, $p, $v, $del);
                $ok++;
            }
            $this->db->wr('state', $S);
        } finally {
            $un();
        }
        return [$ok, $no];
    }

    private function view(object $S, ?object $a): array
    {
        $o = $this->clonej($S);
        foreach (['nilai', 'hasil', 'log', 'pins', 'off', 'newAcc'] as $k) unset($o->$k);
        if (isset($o->rapor) && is_object($o->rapor)) unset($o->rapor->catatan);
        if (isset($o->osis->votes) && is_object($o->osis->votes)) {
            $v = new \stdClass();
            foreach ($o->osis->votes as $k => $x) $v->{$this->anon((string)$k)} = $x;
            $o->osis->votes = $v;
        }
        if (isset($o->surveiResp) && is_object($o->surveiResp)) {
            $v = new \stdClass();
            foreach ($o->surveiResp as $k => $x) $v->{$this->anon((string)$k)} = $x;
            $o->surveiResp = $v;
        }
        $me = null;
        if ($a) {
            $r = $a->r;
            $b = $a->b ?? '';
            $seeAll = $r === 'admin' || ($r === 'pengelola' && $b === 'akademik') || $r === 'guru';
            if ($seeAll) {
                if (isset($S->nilai)) $o->nilai = $this->clonej($S->nilai);
                if (isset($S->rapor->catatan)) $o->rapor->catatan = $this->clonej($S->rapor->catatan);
            }
            if ($r === 'admin' || $r === 'guru' || ($r === 'pengelola' && $b === 'ujian')) {
                if (isset($S->hasil)) $o->hasil = $this->clonej($S->hasil);
            }
            if ($r === 'siswa') {
                $nis = $a->u;
                if (isset($S->nilai->$nis)) { $o->nilai = new \stdClass(); $o->nilai->$nis = $this->clonej($S->nilai->$nis); }
                if (isset($S->rapor->catatan->$nis)) { $o->rapor->catatan = new \stdClass(); $o->rapor->catatan->$nis = $S->rapor->catatan->$nis; }
                if (isset($S->hasil)) {
                    $o->hasil = new \stdClass();
                    foreach ($S->hasil as $k => $x) if (str_starts_with((string)$k, $nis . '|')) $o->hasil->$k = $this->clonej($x);
                }
                $me = ['k' => $this->anon($nis)];
            }
            if ($r === 'admin') {
                $accs = $this->accounts();
                $off = new \stdClass();
                $new = [];
                foreach ($accs as $k => $x) {
                    if (!empty($x->off)) $off->$k = true;
                    if (!empty($x->new)) $new[] = $this->pubacc($x);
                }
                $o->off = $off;
                $o->newAcc = $new;
                if (isset($S->log)) $o->log = $this->clonej($S->log);
            }
        }
        return ['state' => $o, 'me' => $me];
    }

    /* ---------- rute ---------- */
    private function route(string $A, array $get, ?object $body, string $ip): array
    {
        switch ($A) {
            case 'ping':
                return ['ok' => true, 'server' => true];

            case 'state':
                $a = $this->auth($get['t'] ?? null);
                $v = $this->view($this->st(), $a);
                return ['ok' => true, 'auth' => (bool)$a, 'state' => $v['state'], 'me' => $v['me']];

            case 'login':
                $id = (string)$this->bget($body, 'id', '');
                $pin = (string)$this->bget($body, 'pin', '');
                $this->throttle($id, false, $ip);
                $a = $this->findAcc($this->accounts(), $id);
                if (!$a || !password_verify($pin, $a->h)) {
                    $this->throttle($id, true, $ip);
                    $this->fail('Nama/username atau PIN salah.', 401);
                }
                if (!empty($a->off)) $this->fail('Akun ini dinonaktifkan. Hubungi admin.', 403);
                return ['ok' => true, 't' => $this->newSession($a), 'acc' => $this->pubacc($a)];

            case 'logout':
                $t = (string)$this->bget($body, 't', '');
                $un = $this->db->lock();
                try {
                    $s = $this->db->rd('sessions', new \stdClass());
                    if (is_object($s)) { unset($s->$t); $this->db->wr('sessions', $s); }
                } finally { $un(); }
                return ['ok' => true];

            case 'verify':
                $a = $this->need((string)$this->bget($body, 't', ''));
                $okName = mb_strtolower(trim((string)$this->bget($body, 'name', ''))) === mb_strtolower($a->n);
                if (!$okName || !password_verify((string)$this->bget($body, 'pin', ''), $a->h)) {
                    $this->fail('Nama atau PIN tidak cocok dengan akun yang sedang masuk.', 403);
                }
                return ['ok' => true];

            case 'chpin':
                $a = $this->need((string)$this->bget($body, 't', ''));
                $new = (string)$this->bget($body, 'new', '');
                if (!password_verify((string)$this->bget($body, 'old', ''), $a->h)) $this->fail('PIN lama salah.', 403);
                if (strlen($new) < 6 || strlen($new) > 12) $this->fail('PIN baru 6 sampai 12 karakter.');
                $un = $this->db->lock();
                try {
                    $accs = $this->accounts();
                    $k = $this->akey($a);
                    $accs->$k->h = password_hash($new, PASSWORD_DEFAULT);
                    $this->db->wr('accounts', $accs);
                } finally { $un(); }
                return ['ok' => true];

            case 'acct':
                return $this->acct($body);

            case 'save':
                $a = $this->need((string)$this->bget($body, 't', ''));
                $p = $this->bget($body, 'patch');
                if (!is_object($p)) $this->fail('Patch tidak valid');
                [$ok, $no] = $this->applyPatch($a, $p);
                return ['ok' => true, 'applied' => $ok, 'rejected' => $no];
        }
        $this->fail('Endpoint tidak dikenal', 404);
    }

    private function acct(?object $body): array
    {
        $a = $this->need((string)$this->bget($body, 't', ''));
        if ($a->r !== 'admin') $this->fail('Hanya admin.', 403);
        $op = (string)$this->bget($body, 'op', '');
        $un = $this->db->lock();
        try {
            $accs = $this->accounts();
            if ($op === 'create') {
                $n = $this->bget($body, 'acc');
                if (!is_object($n) || !isset($n->r, $n->u, $n->n)) $this->fail('Data akun tidak lengkap');
                $pin = (string)$this->bget($body, 'pin', '');
                if (!in_array($n->r, ['siswa', 'guru', 'inventaris', 'pengelola'], true)) $this->fail('Peran tidak valid');
                if (strlen($pin) < 6) $this->fail('PIN terlalu pendek');
                $nm = mb_strtolower(trim((string)$n->n));
                $unm = mb_strtolower(trim((string)$n->u));
                if ($nm === '' || $unm === '' || !preg_match('/^[A-Za-z0-9._-]{2,40}$/', (string)$n->u)) $this->fail('Username tidak valid');
                $cp = 0;
                foreach ($accs as $x) {
                    if (mb_strtolower($x->u) === $unm || mb_strtolower($x->n) === $nm || mb_strtolower($x->u) === $nm || mb_strtolower($x->n) === $unm) {
                        $this->fail('Nama atau username sudah dipakai');
                    }
                    if ($x->r === 'pengelola') {
                        $cp++;
                        if ($n->r === 'pengelola' && ($x->b ?? '') === ($n->b ?? '-')) $this->fail('Bagian ini sudah punya pengelola');
                    }
                }
                if ($n->r === 'pengelola' && ($cp >= self::MAX_PENGELOLA || !in_array($n->b ?? '', ['akademik', 'keuangan', 'ujian', 'konten'], true))) {
                    $this->fail('Akun pengelola sudah ' . self::MAX_PENGELOLA . ' (batas maksimum)');
                }
                $rec = (object)['r' => $n->r, 'u' => (string)$n->u, 'n' => trim((string)$n->n), 'h' => password_hash($pin, PASSWORD_DEFAULT), 'new' => true];
                if (isset($n->b)) $rec->b = (string)$n->b;
                if (isset($n->ref)) $rec->ref = (string)$n->ref;
                $k = $this->akey($rec);
                $accs->$k = $rec;
                $this->db->wr('accounts', $accs);
                return ['ok' => true, 'acc' => $this->pubacc($rec)];
            }
            $k = (string)$this->bget($body, 'key', '');
            if (!isset($accs->$k)) $this->fail('Akun tidak ditemukan', 404);
            if ($op === 'reset') {
                $pin = (string)$this->bget($body, 'pin', '');
                if (strlen($pin) < 6) $this->fail('PIN terlalu pendek');
                $accs->$k->h = password_hash($pin, PASSWORD_DEFAULT);
                $this->db->wr('accounts', $accs);
                return ['ok' => true];
            }
            if ($op === 'off') {
                if ($accs->$k->r === 'admin') $this->fail('Akun admin tidak dapat dinonaktifkan');
                if ($this->bget($body, 'val')) $accs->$k->off = true; else unset($accs->$k->off);
                $this->db->wr('accounts', $accs);
                return ['ok' => true];
            }
            $this->fail('Operasi tidak dikenal');
        } finally {
            $un();
        }
    }
}
