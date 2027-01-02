<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Contracts\Provider;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_with_username_and_receive_a_bearer_token(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'New Player',
            'username' => 'new-player',
            'email' => 'new-player@example.test',
            'password' => 'Long-test-password-123',
            'password_confirmation' => 'Long-test-password-123',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.username', 'new-player')
            ->assertJsonPath('user.role', 'user')
            ->assertJsonPath('user.avatar', null)
            ->assertJsonPath('token_type', 'Bearer')
            ->assertJsonStructure(['access_token']);

        $this->assertDatabaseHas('users', ['username' => 'new-player', 'role' => 'user']);
        $this->assertNotSame('Long-test-password-123', User::where('username', 'new-player')->value('password'));
    }

    public function test_user_can_login_by_username_and_invalid_password_is_rejected(): void
    {
        User::factory()->create(['username' => 'hang', 'password' => 'correct-password']);

        $this->postJson('/api/v1/auth/login', [
            'username' => 'hang',
            'password' => 'incorrect-password',
        ])->assertUnauthorized();

        $this->postJson('/api/v1/auth/login', [
            'username' => 'HANG',
            'password' => 'correct-password',
        ])->assertOk()->assertJsonPath('user.username', 'hang')->assertJsonStructure(['access_token']);
    }

    public function test_current_user_can_read_and_revoke_their_bearer_session(): void
    {
        $user = User::factory()->create(['username' => 'member']);
        $token = $user->createToken('test')->plainTextToken;

        $this->withToken($token)->getJson('/api/v1/auth/me')
            ->assertOk()->assertJsonPath('user.username', 'member');

        $this->withToken($token)->postJson('/api/v1/auth/logout')->assertOk();

        Auth::forgetGuards();
        $this->withToken($token)->getJson('/api/v1/auth/me')->assertUnauthorized();
    }

    public function test_admin_route_requires_authentication_and_admin_role(): void
    {
        $this->getJson('/api/v1/admin/session')->assertUnauthorized();
        $this->get('/api/v1/admin/session')->assertUnauthorized()->assertJsonPath('message', 'Unauthenticated.');

        $memberToken = User::factory()->create(['role' => 'user'])->createToken('test')->plainTextToken;
        $this->withToken($memberToken)->getJson('/api/v1/admin/session')->assertForbidden();

        $adminToken = User::factory()->create(['role' => 'admin'])->createToken('test')->plainTextToken;
        Auth::forgetGuards();
        $this->withToken($adminToken)->getJson('/api/v1/admin/session')->assertOk()->assertJsonPath('user.role', 'admin');
    }

    public function test_unconfigured_social_provider_returns_to_the_frontend_with_a_safe_error(): void
    {
        $this->get('/api/v1/auth/oauth/google/redirect')
            ->assertRedirect('http://127.0.0.1:5173/oauth/callback?error=provider_not_configured');
    }

    public function test_google_callback_creates_a_regular_user_and_returns_a_bearer_token(): void
    {
        config([
            'services.google.client_id' => 'test-client',
            'services.google.client_secret' => 'test-secret',
        ]);

        $provider = \Mockery::mock(Provider::class);
        $provider->shouldReceive('user')->once()->andReturn(SocialiteUser::fake([
            'id' => 'google-user-42',
            'name' => 'OAuth Player',
            'email' => 'oauth-player@example.test',
        ]));
        Socialite::shouldReceive('driver')->once()->with('google')->andReturn($provider);

        $this->get('/api/v1/auth/oauth/google/callback')
            ->assertRedirectContains('/oauth/callback?token=');

        $this->assertDatabaseHas('users', [
            'email' => 'oauth-player@example.test',
            'role' => 'user',
            'provider' => 'google',
            'provider_id' => 'google-user-42',
        ]);
    }

    public function test_register_rejects_duplicates_and_prevents_role_escalation(): void
    {
        User::factory()->create(['username' => 'taken-user', 'email' => 'taken@example.test']);

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Duplicate User',
            'username' => 'TAKEN-USER',
            'email' => 'TAKEN@example.test',
            'password' => 'Long-test-password-123',
            'password_confirmation' => 'Long-test-password-123',
        ])->assertUnprocessable()->assertJsonValidationErrors(['username', 'email']);

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Email As Username',
            'username' => 'player@example.test',
            'email' => 'player@example.test',
            'password' => 'Long-test-password-123',
            'password_confirmation' => 'Long-test-password-123',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['username'])
            ->assertJsonPath('errors.username.0', 'Tên người dùng chỉ gồm chữ không dấu, số, dấu gạch ngang (-) hoặc gạch dưới (_), không dùng email.');

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Normal Buyer',
            'username' => 'buyer-one',
            'email' => 'BUYER@example.test',
            'password' => 'Long-test-password-123',
            'password_confirmation' => 'Long-test-password-123',
            'role' => 'admin',
        ])->assertCreated()
            ->assertJsonPath('user.email', 'buyer@example.test')
            ->assertJsonPath('user.role', 'user');
    }

    public function test_oauth_only_user_cannot_login_with_password(): void
    {
        User::factory()->create([
            'username' => 'google-only',
            'password' => null,
            'provider' => 'google',
            'provider_id' => 'google-99',
        ]);

        $this->postJson('/api/v1/auth/login', [
            'username' => 'google-only',
            'password' => 'any-password',
        ])->assertUnauthorized();
    }

    public function test_facebook_callback_creates_user_with_avatar_and_returns_bearer_token(): void
    {
        config([
            'services.facebook.client_id' => 'fb-client',
            'services.facebook.client_secret' => 'fb-secret',
        ]);

        $provider = \Mockery::mock(Provider::class);
        $provider->shouldReceive('user')->once()->andReturn(SocialiteUser::fake([
            'id' => 'fb-user-7',
            'name' => 'FB Player',
            'email' => 'FB-Player@example.test',
            'avatar' => 'https://example.test/avatars/fb-player.png',
        ]));
        Socialite::shouldReceive('driver')->once()->with('facebook')->andReturn($provider);

        $this->get('/api/v1/auth/oauth/facebook/callback')
            ->assertRedirectContains('/oauth/callback?token=');

        $this->assertDatabaseHas('users', [
            'email' => 'fb-player@example.test',
            'role' => 'user',
            'provider' => 'facebook',
            'provider_id' => 'fb-user-7',
            'avatar' => 'https://example.test/avatars/fb-player.png',
        ]);
    }

    public function test_oauth_cancel_redirects_safely_without_creating_a_user(): void
    {
        config([
            'services.google.client_id' => 'test-client',
            'services.google.client_secret' => 'test-secret',
        ]);

        $this->get('/api/v1/auth/oauth/google/callback?error=access_denied')
            ->assertRedirect('http://127.0.0.1:5173/oauth/callback?error=oauth_cancelled');

        $this->assertDatabaseCount('users', 0);
    }

    public function test_oauth_callback_does_not_silently_link_existing_email_account(): void
    {
        config([
            'services.google.client_id' => 'test-client',
            'services.google.client_secret' => 'test-secret',
        ]);

        $existing = User::factory()->create([
            'email' => 'existing@example.test',
            'provider' => null,
            'provider_id' => null,
        ]);

        $provider = \Mockery::mock(Provider::class);
        $provider->shouldReceive('user')->once()->andReturn(SocialiteUser::fake([
            'id' => 'google-evil-1',
            'name' => 'Collision Attempt',
            'email' => 'EXISTING@example.test',
        ]));
        Socialite::shouldReceive('driver')->once()->with('google')->andReturn($provider);

        $this->get('/api/v1/auth/oauth/google/callback')
            ->assertRedirect('http://127.0.0.1:5173/oauth/callback?error=account_link_required');

        $existing->refresh();
        $this->assertNull($existing->provider);
        $this->assertNull($existing->provider_id);
    }

    public function test_facebook_cancel_and_unsupported_provider_are_handled_safely(): void
    {
        config([
            'services.facebook.client_id' => 'fb-client',
            'services.facebook.client_secret' => 'fb-secret',
        ]);

        $this->get('/api/v1/auth/oauth/facebook/callback?error=access_denied')
            ->assertRedirect('http://127.0.0.1:5173/oauth/callback?error=oauth_cancelled');

        $this->get('/api/v1/auth/oauth/unknown/redirect')->assertNotFound();
    }

    public function test_oauth_callback_sanitizes_avatar_and_updates_returning_user_without_duplicates(): void
    {
        config([
            'services.google.client_id' => 'test-client',
            'services.google.client_secret' => 'test-secret',
        ]);

        $existing = User::factory()->create([
            'email' => 'returner@example.test',
            'password' => null,
            'role' => 'user',
            'provider' => 'google',
            'provider_id' => 'google-returner-1',
            'avatar' => null,
        ]);

        $firstProvider = \Mockery::mock(Provider::class);
        $firstProvider->shouldReceive('user')->once()->andReturn(SocialiteUser::fake([
            'id' => 'google-returner-1',
            'name' => 'Returner',
            'email' => 'returner@example.test',
            'avatar' => 'https://example.test/avatars/new.png',
        ]));

        $badAvatarProvider = \Mockery::mock(Provider::class);
        $badAvatarProvider->shouldReceive('user')->once()->andReturn(SocialiteUser::fake([
            'id' => 'google-bad-avatar',
            'name' => 'Bad Avatar',
            'email' => 'bad-avatar@example.test',
            'avatar' => 'javascript:alert(1)',
        ]));

        $noEmailProvider = \Mockery::mock(Provider::class);
        $noEmailProvider->shouldReceive('user')->once()->andReturn(SocialiteUser::fake([
            'id' => 'google-no-email',
            'name' => 'No Email',
            'email' => '',
        ]));

        Socialite::shouldReceive('driver')->times(3)->with('google')
            ->andReturn($firstProvider, $badAvatarProvider, $noEmailProvider);

        $this->get('/api/v1/auth/oauth/google/callback')
            ->assertRedirectContains('/oauth/callback?token=');
        $this->assertSame('https://example.test/avatars/new.png', $existing->fresh()->avatar);
        $this->assertSame(1, User::query()->where('email', 'returner@example.test')->count());

        $this->get('/api/v1/auth/oauth/google/callback')
            ->assertRedirectContains('/oauth/callback?token=');
        $this->assertNull(User::query()->where('email', 'bad-avatar@example.test')->value('avatar'));

        $this->get('/api/v1/auth/oauth/google/callback')
            ->assertRedirect('http://127.0.0.1:5173/oauth/callback?error=verified_email_required');
    }
}
