<#
.SYNOPSIS
    Paimon's Ledger - Wish History link extractor

.DESCRIPTION
    Finds the temporary Wish History link that Genshin Impact saves in its
    web cache when you open Wish History in-game, and copies it to your
    clipboard so you can paste it into Paimon's Ledger.

    What it reads:   the game's log file and web cache files on disk (read-only).
    What it never does: read game memory, touch the running game process,
    send keystrokes, or contact any server. Nothing is uploaded.

    Works for both Global and China (YuanShen) clients automatically.

.NOTES
    Run it from Windows PowerShell (Windows often blocks right-click -> "Run with
    PowerShell" for downloaded scripts; Bypass below applies to this one run only):
        powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\Downloads\get-wish-url.ps1"
#>

# Read a file even while the game has it open, without locking or changing it.
# The game's built-in browser keeps its cache files open with delete access, so we
# must allow Read, Write and Delete sharing (the same way the desktop app reads it).
function Read-SharedBytes([string]$Path) {
    $tmp = $null
    try {
        $stream = [System.IO.File]::Open($Path, 'Open', 'Read', 'ReadWrite, Delete')
    } catch {
        # Fallback: read a temporary copy instead (deleted again below)
        $tmp = Join-Path $env:TEMP ('paimons-ledger-' + [guid]::NewGuid().ToString() + '.tmp')
        try {
            Copy-Item -LiteralPath $Path -Destination $tmp -ErrorAction Stop
            $stream = [System.IO.File]::Open($tmp, 'Open', 'Read', 'ReadWrite, Delete')
        } catch {
            throw "Genshin Impact is locking its cache file. Close the game (your link stays valid for 24 hours), then run this again."
        }
    }
    try {
        $buffer = New-Object System.IO.MemoryStream
        $stream.CopyTo($buffer)
        # Leading comma keeps PowerShell from unrolling the byte array
        , $buffer.ToArray()
    } finally {
        $stream.Dispose()
        if ($tmp) { Remove-Item -LiteralPath $tmp -ErrorAction SilentlyContinue }
    }
}

Write-Host ""
Write-Host "Paimon's Ledger - Wish History link extractor" -ForegroundColor Cyan
Write-Host ""

try {
    # 1. Find the game's log in any miHoYo folder (Global and China clients), newest first
    $miHoYo = Join-Path $env:USERPROFILE 'AppData\LocalLow\miHoYo'
    $logs = Get-ChildItem -LiteralPath $miHoYo -Directory -ErrorAction SilentlyContinue |
        ForEach-Object { Join-Path $_.FullName 'output_log.txt' } |
        Where-Object { Test-Path -LiteralPath $_ } |
        Get-Item |
        Sort-Object LastWriteTime -Descending

    # 2. The log mentions the game's install folder; take it from a single line
    $gameData = $null
    foreach ($log in $logs) {
        $text = [System.Text.Encoding]::UTF8.GetString((Read-SharedBytes $log.FullName))
        $hit = [regex]::Match($text, '([A-Za-z]:/[^\r\n]*?/(?:GenshinImpact_Data|YuanShen_Data))')
        if ($hit.Success) {
            $gameData = $hit.Groups[1].Value
            break
        }
    }
    if (-not $gameData) {
        throw "Could not find Genshin Impact. Start the game, open Wish History, then run this again."
    }

    # 3. Newest web cache file written by the in-game Wish History page
    $cache = Get-ChildItem -LiteralPath (Join-Path $gameData 'webCaches') -Recurse -Filter 'data_2' -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending |
        Select-Object -First 1
    if (-not $cache) {
        throw "No Wish History cache found. Open Wish History in-game, wait for it to load, then run this again."
    }

    # 4. Pull the most recent Wish History link out of the cache
    $raw = [System.Text.Encoding]::ASCII.GetString((Read-SharedBytes $cache.FullName))
    $links = [regex]::Matches($raw, 'https://[^\s\x00"''<>]+/gacha_info/api/getGachaLog\?[^\s\x00"''<>]+')
    if ($links.Count -eq 0) {
        throw "No Wish History link found. Links expire after 24 hours: open Wish History in-game again, then run this again."
    }

    Set-Clipboard -Value $links[$links.Count - 1].Value
    Write-Host "Done! Your Wish History link is copied to the clipboard." -ForegroundColor Green
    Write-Host "Go back to Paimon's Ledger and paste it into the Import tab." -ForegroundColor Green
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Yellow
}

Write-Host ""
Read-Host "Press Enter to close"
