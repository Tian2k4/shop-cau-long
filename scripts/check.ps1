[CmdletBinding()]
param(
    [switch]$CheckHttp,
    [string]$BaseUrl = 'http://127.0.0.1:8000',
    [string]$Filter
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$appRoot = Join-Path $projectRoot 'app-web'
$phpPath = 'D:\xampp\php\php.exe'
if (-not (Test-Path -LiteralPath $phpPath)) {
    $phpCommand = Get-Command php -ErrorAction SilentlyContinue
    if (-not $phpCommand) { throw 'PHP not found. Install PHP or add it to PATH.' }
    $phpPath = $phpCommand.Source
}

if (-not (Test-Path -LiteralPath (Join-Path $appRoot 'vendor/autoload.php'))) {
    throw 'Missing vendor/autoload.php. Run bootstrap.ps1 before validation.'
}
if (-not (Test-Path -LiteralPath (Join-Path $appRoot 'composer.lock'))) {
    throw 'Missing composer.lock. Complete bootstrap.ps1 before validation.'
}

Push-Location -LiteralPath $appRoot
try {
    $sourcePaths = @('app', 'config', 'database', 'routes', 'tests')
    $phpFiles = @(Get-ChildItem -LiteralPath $sourcePaths -Filter '*.php' -File -Recurse)
    $phpFiles += @(Get-Item -LiteralPath 'artisan', 'public/index.php', 'bootstrap/app.php', 'bootstrap/providers.php')
    foreach ($phpFile in $phpFiles) {
        $lintOutput = & $phpPath -l $phpFile.FullName
        if ($LASTEXITCODE -ne 0) { throw "PHP syntax failed: $($phpFile.FullName)`n$lintOutput" }
    }
    Write-Host "PASS: PHP syntax ($($phpFiles.Count) files)."

    $composerPath = Join-Path $projectRoot '.tools/composer.phar'
    if (Test-Path -LiteralPath $composerPath) {
        & $phpPath $composerPath validate --no-check-publish
    } else {
        $composerCommand = Get-Command composer -ErrorAction SilentlyContinue
        if (-not $composerCommand) { throw 'Composer not found. Run bootstrap.ps1 first.' }
        & $composerCommand.Source validate --no-check-publish
    }
    if ($LASTEXITCODE -ne 0) { throw 'Composer validation failed.' }

    $sqliteArgs = @()
    $sqliteModules = @(& $phpPath -m)
    if ($sqliteModules -notcontains 'pdo_sqlite') { $sqliteArgs += @('-d', 'extension=pdo_sqlite') }
    if ($sqliteModules -notcontains 'sqlite3') { $sqliteArgs += @('-d', 'extension=sqlite3') }

    if ($sqliteArgs.Count -gt 0) {
        $probeModules = @(& $phpPath @sqliteArgs -m)
        if ($LASTEXITCODE -eq 0 -and ($probeModules -contains 'pdo_sqlite') -and ($probeModules -contains 'sqlite3')) {
            $testArgs = $sqliteArgs + @('vendor/phpunit/phpunit/phpunit')
            if ($Filter) { $testArgs += @('--filter', $Filter) }
        } else {
            $testArgs = @('artisan', 'test')
            if ($Filter) { $testArgs += @('--filter', $Filter) }
        }
    } else {
        $testArgs = @('artisan', 'test')
        if ($Filter) { $testArgs += @('--filter', $Filter) }
    }
    $testOutput = @(& $phpPath @testArgs)
    $testExitCode = $LASTEXITCODE
    $testOutput | Write-Output
    if ($testOutput -match 'No tests (found|executed)|"tests"\s*:\s*0\b') {
        throw 'No tests were executed. Check the test filter.'
    }
    if ($testExitCode -ne 0) { throw 'Laravel tests failed.' }

    & (Join-Path $PSScriptRoot 'notes-index.ps1') -Check

    if ($CheckHttp) {
        $requestUri = [Uri]($BaseUrl.TrimEnd('/') + '/')
        if ($requestUri.Scheme -notin @('http', 'https') -or -not $requestUri.IsLoopback) {
            throw 'HTTP validation only accepts a loopback URL (localhost/127.0.0.1/[::1]).'
        }
        $response = Invoke-WebRequest -Uri $requestUri -UseBasicParsing -TimeoutSec 15 -MaximumRedirection 0
        $html = [System.Text.Encoding]::UTF8.GetString($response.RawContentStream.ToArray())
        # Unicode escapes keep this script readable by Windows PowerShell 5.1 without a UTF-8 BOM.
        $expectedHeading = [regex]::Unescape('<h1>Shop b\u00E1n \u0111\u1ED3 c\u1EA7u l\u00F4ng \u00B7 Nh\u00F3m 6767</h1>')
        if ([int]$response.StatusCode -ne 200 -or -not $html.Contains($expectedHeading)) {
            throw 'Welcome page failed: expected HTTP 200 and the Shop ban do cau long / Nhom 6767 heading.'
        }
        Write-Host 'PASS: HTTP 200 and expected welcome heading.'
    }
    Write-Host 'PASS: All requested checks completed.'
} finally {
    Pop-Location
}
