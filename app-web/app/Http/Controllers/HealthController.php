<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use PDOException;

class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        try {
            DB::select('select 1');
        } catch (PDOException) {
            return response()->json(['status' => 'degraded', 'database' => 'unavailable'], 503);
        }

        return response()->json(['status' => 'ok', 'database' => 'connected']);
    }
}
