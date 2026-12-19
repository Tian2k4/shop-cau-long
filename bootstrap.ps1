$ErrorActionPreference = 'Stop'

if (-not (Get-Command php -ErrorAction SilentlyContinue)) {
    $xamppPhp = 'D:\xampp\php'
    if (Test-Path -LiteralPath (Join-Path $xamppPhp 'php.exe')) {
        $env:Path = "$xamppPhp;$env:Path"
    }
}

if (-not (Get-Command php -ErrorAction SilentlyContinue)) {
    throw 'PHP was not found. Install PHP and add it to PATH.'
}
$portableComposer = Join-Path $PSScriptRoot '.tools\composer.phar'
$hasPortableComposer = Test-Path -LiteralPath $portableComposer
if (-not $hasPortableComposer -and -not (Get-Command composer -ErrorAction SilentlyContinue)) {
    throw 'Composer was not found. Install it and add it to PATH.'
}

$composerPhpArgs = @()
if ($hasPortableComposer) {
    php --ri zip *> $null
    if ($LASTEXITCODE -ne 0) {
        php -d extension=zip --ri zip *> $null
        if ($LASTEXITCODE -eq 0) {
            $composerPhpArgs = @('-d', 'extension=zip')
        }
    }
}

Push-Location -LiteralPath (Join-Path $PSScriptRoot 'app-web')
try {
    if ($hasPortableComposer) {
        php @composerPhpArgs $portableComposer install --no-interaction --prefer-dist
    } else {
        composer install --no-interaction --prefer-dist
    }
    if ($LASTEXITCODE -ne 0) { throw 'Composer install failed.' }

    if (-not (Test-Path -LiteralPath '.env')) {
        Copy-Item -LiteralPath '.env.example' -Destination '.env'
    }

    if (Select-String -LiteralPath '.env' -Pattern '^APP_KEY=\s*$' -Quiet) {
        php artisan key:generate
        if ($LASTEXITCODE -ne 0) { throw 'Laravel could not generate the application key.' }
    }

    $usesSqlite = Select-String -LiteralPath '.env' -Pattern '^\s*DB_CONNECTION\s*=\s*["'']?sqlite["'']?\s*(?:#.*)?$' -Quiet
    if ($usesSqlite -and -not (Test-Path -LiteralPath 'database/database.sqlite')) {
        New-Item -ItemType File -Path 'database/database.sqlite' | Out-Null
    }
} finally {
    Pop-Location
}
