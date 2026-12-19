<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use PDOException;
use Tests\TestCase;

class HealthTest extends TestCase
{
    public function test_health_succeeds_when_database_answers(): void
    {
        $this->getJson('/api/health')->assertOk()->assertExactJson([
            'status' => 'ok',
            'database' => 'connected',
        ]);
    }

    public function test_health_reports_unavailable_without_exposing_exception(): void
    {
        DB::shouldReceive('select')->once()->with('select 1')
            ->andThrow(new PDOException('internal connection detail'));

        $this->getJson('/api/health')->assertStatus(503)->assertExactJson([
            'status' => 'degraded',
            'database' => 'unavailable',
        ]);
    }
}
