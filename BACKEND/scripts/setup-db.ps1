$ErrorActionPreference = 'Stop'

$psql = (Get-Command psql -ErrorAction SilentlyContinue).Source
if (-not $psql) {
    $psql = 'C:\Program Files\PostgreSQL\16\bin\psql.exe'
}
if (-not (Test-Path -LiteralPath $psql)) {
    throw "Could not find psql. Expected it at '$psql'."
}

$apiEnv = Join-Path (Split-Path -Parent $PSScriptRoot) 'apps\api\.env'
if (Test-Path -LiteralPath $apiEnv) {
    throw "'$apiEnv' already exists. Keep it intact and configure DATABASE_URL manually."
}

$providedPassword = $env:EDUCENTRIX_SETUP_PASSWORD
$env:EDUCENTRIX_SETUP_PASSWORD = $null
$securePassword = if ($providedPassword) {
    ConvertTo-SecureString -String $providedPassword -AsPlainText -Force
} else {
    Read-Host 'Enter the postgres password you chose in the installer' -AsSecureString
}
$providedPassword = $null
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)

try {
    $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
    $env:PGPASSWORD = $password

    $databaseExists = & $psql -h localhost -p 4001 -U postgres -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname = 'educentrix_dev';"
    if ($LASTEXITCODE -ne 0) {
        throw 'PostgreSQL login failed. Check the password and confirm the PostgreSQL service is running.'
    }

    if ([string]::IsNullOrWhiteSpace("$databaseExists")) {
        & $psql -h localhost -p 4001 -U postgres -d postgres -c 'CREATE DATABASE educentrix_dev;'
        if ($LASTEXITCODE -ne 0) {
            throw 'Could not create the educentrix_dev database.'
        }
    }

    $encodedPassword = [Uri]::EscapeDataString($password)
    $envContents = "PORT=4000`nDATABASE_URL=postgres://postgres:$encodedPassword@localhost:4001/educentrix_dev`n"
    $utf8NoBom = [System.Text.UTF8Encoding]::new($false)
    [IO.File]::WriteAllText($apiEnv, $envContents, $utf8NoBom)

    Write-Output 'Database educentrix_dev is ready. Connection settings saved to apps/api/.env.'
}
finally {
    $env:PGPASSWORD = $null
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
}
