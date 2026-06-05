<#
PowerShell setup script for local development.
Usage: run in project root: `.	ools\setup-dev.ps1` or `powershell -ExecutionPolicy Bypass -File .\scripts\setup-dev.ps1`
#>

function Test-Command {
    param($cmd)
    $c = Get-Command $cmd -ErrorAction SilentlyContinue
    return $null -ne $c
}

Write-Host "== LuxPurCRM dev setup script =="

# Check prerequisites
$phpOK = Test-Command php
$composerOK = Test-Command composer
$nodeOK = Test-Command node
$npmOK = Test-Command npm

if (-not $phpOK) { Write-Error "PHP not found in PATH. Install PHP and retry."; exit 1 }
if (-not $composerOK) { Write-Error "Composer not found in PATH. Install Composer and retry."; exit 1 }
if (-not $nodeOK -or -not $npmOK) { Write-Warning "Node/npm not found; frontend steps will be skipped." }

# Copy .env
if (-not (Test-Path .env)) {
    if (Test-Path .env.example) {
        Copy-Item .env.example .env
        Write-Host "Created .env from .env.example"
    } else {
        Write-Warning ".env.example not found — create .env manually."
    }
} else {
    Write-Host ".env already exists — leaving unchanged."
}

# Install PHP deps
Write-Host "Running composer install..."
composer install --no-interaction
if ($LASTEXITCODE -ne 0) { Write-Error "composer install failed"; exit 1 }

# Check GD extension
$gd = & php -r "echo extension_loaded('gd') ? '1' : '0';"
if ($gd -eq '1') { Write-Host "PHP GD extension: present" } else { Write-Warning "PHP GD extension: missing" }

# Optionally install export packages if GD present
if ($gd -eq '1') {
    $ans = Read-Host "Install optional export packages (maatwebsite/excel + barryvdh/laravel-dompdf)? (y/N)"
    if ($ans -eq 'y' -or $ans -eq 'Y') {
        composer require maatwebsite/excel "^3.1" barryvdh/laravel-dompdf --no-interaction
        if ($LASTEXITCODE -ne 0) { Write-Warning "composer require for export packages failed — you can try manually after enabling ext-gd." }
    }
}

# Laravel setup
Write-Host "Generating app key..."
php artisan key:generate

Write-Host "Running migrations..."
php artisan migrate --force

Write-Host "Seeding database..."
php artisan db:seed --class=DatabaseSeeder

# Frontend
if ($nodeOK -and $npmOK) {
    Write-Host "Installing frontend deps and building dev server..."
    Push-Location frontend
+    npm install --legacy-peer-deps
+    Write-Host "Frontend packages installed. Start dev server with: npm run dev"
+    Pop-Location
} else {
    Write-Warning "Skipping frontend install because node/npm not found."
}

Write-Host "Setup complete. Start Laravel dev server: php artisan serve"
Write-Host "Open the frontend dev server (if running): http://localhost:5173 or the URL printed by Vite."
