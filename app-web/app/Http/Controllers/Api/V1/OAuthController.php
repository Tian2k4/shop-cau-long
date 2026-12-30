<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

class OAuthController extends Controller
{
    public function redirect(string $provider): RedirectResponse
    {
        if (! $this->providerIsConfigured($provider)) {
            return $this->frontendRedirect(['error' => 'provider_not_configured']);
        }

        return Socialite::driver($provider)->redirect();
    }

    public function callback(Request $request, string $provider): RedirectResponse
    {
        if (! $this->providerIsConfigured($provider)) {
            return $this->frontendRedirect(['error' => 'provider_not_configured']);
        }

        if ($request->filled('error')) {
            return $this->frontendRedirect(['error' => 'oauth_cancelled']);
        }

        try {
            $socialUser = Socialite::driver($provider)->user();
            $providerId = (string) $socialUser->getId();
            $rawEmail = $socialUser->getEmail();
            $email = is_string($rawEmail) ? Str::lower(trim($rawEmail)) : '';
            $avatar = $this->sanitizeAvatar($socialUser->getAvatar());

            if ($providerId === '' || $email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
                return $this->frontendRedirect(['error' => 'verified_email_required']);
            }

            $user = User::query()
                ->where('provider', $provider)
                ->where('provider_id', $providerId)
                ->first();

            if (! $user) {
                if (User::query()->where('email', $email)->exists()) {
                    return $this->frontendRedirect(['error' => 'account_link_required']);
                }

                $user = User::create([
                    'name' => $socialUser->getName() ?: Str::before($email, '@'),
                    'username' => $this->availableUsername($email),
                    'email' => $email,
                    'password' => null,
                    'role' => 'user',
                    'provider' => $provider,
                    'provider_id' => $providerId,
                    'avatar' => $avatar,
                ]);
            } elseif ($avatar !== null && $user->avatar !== $avatar) {
                $user->forceFill(['avatar' => $avatar])->save();
            }

            $token = $user->createToken('shop-web')->plainTextToken;

            return $this->frontendRedirect(['token' => $token]);
        } catch (Throwable) {
            return $this->frontendRedirect(['error' => 'oauth_failed']);
        }
    }

    private function providerIsConfigured(string $provider): bool
    {
        return in_array($provider, ['google', 'facebook'], true)
            && filled(config("services.$provider.client_id"))
            && filled(config("services.$provider.client_secret"));
    }

    private function availableUsername(string $email): string
    {
        $base = Str::limit(Str::slug(Str::before($email, '@')) ?: 'user', 32, '');
        $username = $base;
        $suffix = 1;

        while (User::query()->where('username', $username)->exists()) {
            $username = Str::limit($base, 32 - strlen((string) $suffix) - 1, '').'-'.$suffix++;
        }

        return $username;
    }

    private function sanitizeAvatar(mixed $avatar): ?string
    {
        if (! is_string($avatar)) {
            return null;
        }

        $trimmed = trim($avatar);
        if ($trimmed === '' || strlen($trimmed) > 2048 || ! filter_var($trimmed, FILTER_VALIDATE_URL)) {
            return null;
        }

        $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));

        return in_array($scheme, ['http', 'https'], true) ? $trimmed : null;
    }

    /** @param array<string, string> $query */
    private function frontendRedirect(array $query): RedirectResponse
    {
        return redirect()->away(rtrim((string) config('app.frontend_url', 'http://127.0.0.1:5173'), '/')
            .'/oauth/callback?'.http_build_query($query));
    }
}
