# Backup and drop `chat_mensajes` table for ViajaMundo (Windows PowerShell)
# Usage: Open PowerShell in project root and run: .\scripts\backup_and_drop_chat_mensajes.ps1

$DB = "db\viajamundo.db"
if (-not (Test-Path $DB)) {
    Write-Error "Database not found: $DB"
    exit 1
}

$backupDir = "db\backups"
if (-not (Test-Path $backupDir)) { New-Item -ItemType Directory -Path $backupDir | Out-Null }

$ts = Get-Date -Format "yyyyMMdd_HHmmss"
$bak = Join-Path $backupDir "viajamundo_$ts.db.bak"
Copy-Item -Path $DB -Destination $bak -Force
Write-Host "Backup created: $bak"

# Try to execute sqlite3 command if available
$sqliteCmd = "sqlite3"
try {
    $null = Get-Command $sqliteCmd -ErrorAction Stop
    Write-Host "Running DROP TABLE via sqlite3..."
    & $sqliteCmd $DB "DROP TABLE IF EXISTS chat_mensajes;" | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Table 'chat_mensajes' dropped (if existed)."
    } else {
        Write-Warning "sqlite3 returned exit code $LASTEXITCODE. Verify the DB state manually."
    }
} catch {
    Write-Warning "sqlite3 not found in PATH. The SQL file was created at scripts/drop_chat_mensajes.sql."
    Write-Host "Run a sqlite client or DB Browser and execute the SQL file after verifying the backup: $bak"
}

Write-Host "Done."