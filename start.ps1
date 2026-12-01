$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$url = 'http://localhost:4173'
$response = $null
try {
    $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2
} catch {
    $node = Get-Command node.exe -ErrorAction SilentlyContinue
    if (-not $node) {
        Write-Host 'Node.js kurulu değil. Node.js 22 veya daha yeni bir sürüm yükleyip bu dosyayı tekrar çalıştır.' -ForegroundColor Red
        exit 1
    }
    Start-Process -FilePath $node.Source -ArgumentList 'server/local.mjs' -WorkingDirectory $root -WindowStyle Hidden
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        Start-Sleep -Milliseconds 500
        try {
            $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2
            break
        } catch { }
    }
}
if (-not $response -or $response.StatusCode -ne 200) {
    Write-Host 'Oyun sunucusu başlayamadı. Node.js kurulumunu kontrol et.' -ForegroundColor Red
    exit 1
}
Start-Process $url
