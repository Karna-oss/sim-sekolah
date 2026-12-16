<?php

namespace App\Http\Controllers;

use App\Sim\DbStore;
use App\Sim\LaravelDb;
use App\Sim\SimCore;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class SimController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $body = null;
        if ($request->isMethod('post')) {
            $raw = $request->getContent();
            if (strlen($raw) > 3_000_000) {
                return response()->json(['ok' => false, 'error' => 'Permintaan terlalu besar'], 413);
            }
            $body = json_decode($raw);
            if (!is_object($body)) {
                return response()->json(['ok' => false, 'error' => 'Format tidak valid'], 400);
            }
        }

        [$payload, $code] = (new SimCore(new DbStore(new LaravelDb(), storage_path('app/sim.lock'))))->handle(
            (string) $request->query('a', ''),
            $request->query(),
            $body,
            (string) $request->ip()
        );

        return response()->json(
            $payload,
            $code,
            ['Cache-Control' => 'no-store'],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
        );
    }
}
