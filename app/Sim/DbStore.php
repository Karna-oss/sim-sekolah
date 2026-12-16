<?php
declare(strict_types=1);

namespace App\Sim;

/**
 * Penyimpanan SimCore di database relasional.
 * accounts -> sim_accounts, sessions -> sim_sessions, state -> tabel data
 * (sim_payments, sim_grades, sim_votes, ...), sys.* -> sim_settings.
 */
final class DbStore implements Store
{
    private StateRepo $repo;
    /** @var array<string,string> cuplikan JSON hasil baca terakhir, per blok */
    private array $snap = [];
    private ?\stdClass $stateSnap = null;

    public function __construct(private Db $db, private string $lockPath)
    {
        $this->repo = new StateRepo($db);
    }

    public function rd(string $name, mixed $default): mixed
    {
        switch ($name) {
            case 'accounts':
                $o = new \stdClass();
                foreach ($this->db->all('SELECT akey, role, username, nama, branch, ref, password_hash, is_off, is_new FROM sim_accounts') as $r) {
                    $a = ['r' => $r['role'], 'u' => $r['username'], 'n' => $r['nama'], 'h' => $r['password_hash']];
                    if ($r['branch'] !== null) $a['b'] = $r['branch'];
                    if ($r['ref'] !== null) $a['ref'] = $r['ref'];
                    if ((int) $r['is_off']) $a['off'] = true;
                    if ((int) $r['is_new']) $a['new'] = true;
                    $o->{$r['akey']} = (object) $a;
                }
                $this->snap[$name] = json_encode($o);
                return $o;

            case 'sessions':
                $o = new \stdClass();
                foreach ($this->db->all('SELECT token, account_key, expires_at FROM sim_sessions') as $r) {
                    $o->{$r['token']} = (object) ['k' => $r['account_key'], 'exp' => (int) $r['expires_at']];
                }
                $this->snap[$name] = json_encode($o);
                return $o;

            case 'state':
                $s = $this->repo->load();
                $this->stateSnap = json_decode(json_encode($s));
                return $s;

            default: // sys.* (secret, throttle)
                $r = $this->db->all('SELECT data FROM sim_settings WHERE name = ?', ['sys.' . $name]);
                if (!$r) return $default;
                $j = json_decode((string) $r[0]['data']);
                return $j ?? $default;
        }
    }

    public function wr(string $name, mixed $data): void
    {
        switch ($name) {
            case 'accounts':
                $old = json_decode($this->snap[$name] ?? json_encode($this->rd($name, new \stdClass())));
                $this->db->transaction(function () use ($data, $old) {
                    foreach ($data as $k => $a) {
                        $same = isset($old->$k) && json_encode($old->$k) === json_encode($a);
                        if ($same) continue;
                        if (isset($old->$k)) {
                            // UPDATE, bukan hapus lalu isi: menghapus akun ikut menghapus sesinya
                            $this->db->run(
                                'UPDATE sim_accounts SET role = ?, username = ?, nama = ?, branch = ?, ref = ?, password_hash = ?, is_off = ?, is_new = ? WHERE akey = ?',
                                [$a->r, $a->u, $a->n, $a->b ?? null, $a->ref ?? null, $a->h, !empty($a->off) ? 1 : 0, !empty($a->new) ? 1 : 0, $k]
                            );
                        } else {
                            $this->db->run(
                                'INSERT INTO sim_accounts (akey, role, username, nama, branch, ref, password_hash, is_off, is_new) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                                [$k, $a->r, $a->u, $a->n, $a->b ?? null, $a->ref ?? null, $a->h, !empty($a->off) ? 1 : 0, !empty($a->new) ? 1 : 0]
                            );
                        }
                    }
                });
                $this->snap[$name] = json_encode($data);
                return;

            case 'sessions':
                $old = json_decode($this->snap[$name] ?? json_encode($this->rd($name, new \stdClass())));
                $this->db->transaction(function () use ($data, $old) {
                    foreach ($old as $t => $_) {
                        if (!isset($data->$t)) $this->db->run('DELETE FROM sim_sessions WHERE token = ?', [$t]);
                    }
                    foreach ($data as $t => $v) {
                        if (isset($old->$t)) continue;
                        $this->db->run('INSERT INTO sim_sessions (token, account_key, expires_at) VALUES (?, ?, ?)', [$t, $v->k, (int) $v->exp]);
                    }
                });
                $this->snap[$name] = json_encode($data);
                return;

            case 'state':
                $old = $this->stateSnap ?? $this->repo->load();
                $this->repo->save($data, $old);
                $this->stateSnap = json_decode(json_encode($data));
                return;

            default:
                $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
                $this->db->transaction(function () use ($name, $json) {
                    $this->db->run('DELETE FROM sim_settings WHERE name = ?', ['sys.' . $name]);
                    $this->db->run('INSERT INTO sim_settings (name, data) VALUES (?, ?)', ['sys.' . $name, $json]);
                });
        }
    }

    public function lock(): callable
    {
        if (!is_dir(dirname($this->lockPath))) @mkdir(dirname($this->lockPath), 0775, true);
        $h = fopen($this->lockPath, 'c');
        flock($h, LOCK_EX);
        return function () use ($h) { flock($h, LOCK_UN); fclose($h); };
    }
}
