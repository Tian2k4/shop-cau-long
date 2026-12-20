<?php

namespace Tests\Feature;

use Tests\TestCase;

class HealthCorsTest extends TestCase
{
    public function test_health_allows_a_local_react_origin_without_credentials(): void
    {
        $origin = 'http://127.0.0.1:5173';

        $this->getJson('/api/health', ['Origin' => $origin])
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', $origin)
            ->assertHeaderMissing('Access-Control-Allow-Credentials');
    }

    public function test_health_preflight_allows_a_local_react_get(): void
    {
        $origin = 'http://localhost:5173';

        $this->options('/api/health', [], [
            'Origin' => $origin,
            'Access-Control-Request-Method' => 'GET',
        ])->assertNoContent()
            ->assertHeader('Access-Control-Allow-Origin', $origin)
            ->assertHeader('Access-Control-Allow-Methods', 'GET, HEAD');
    }

    public function test_health_does_not_grant_browser_access_to_an_unlisted_origin(): void
    {
        $this->getJson('/api/health', ['Origin' => 'https://example.invalid'])
            ->assertOk()
            ->assertHeaderMissing('Access-Control-Allow-Origin');
    }
}
