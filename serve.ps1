# Local server for the game. Listens on localhost only. Press Ctrl+C to stop.
# Usage: powershell -ExecutionPolicy Bypass -File .\serve.ps1
param([int]$Port = 8124, [switch]$NoOpen)
$root = [IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\') + '\'
$types = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.json'='application/json; charset=utf-8'; '.png'='image/png'; '.webp'='image/webp'; '.jpg'='image/jpeg'; '.svg'='image/svg+xml'; '.woff2'='font/woff2'; '.txt'='text/plain; charset=utf-8'; '.mp3'='audio/mpeg'; '.m4a'='audio/mp4'; '.wav'='audio/wav'; '.ogg'='audio/ogg' }
$server = New-Object Net.HttpListener
$server.Prefixes.Add("http://localhost:$Port/")
try { $server.Start() } catch { Write-Host "Cannot open port ${Port}. Try: -Port 8130"; exit 1 }
Write-Host "Bunny Blind Bag is running at http://localhost:$Port  (Ctrl+C to stop)"
if (-not $NoOpen) { Start-Process "http://localhost:$Port/" }
try {
  while ($server.IsListening) {
    $wait = $server.BeginGetContext($null, $null)
    while (-not $wait.AsyncWaitHandle.WaitOne(300)) { }   # short waits keep Ctrl+C responsive
    $ctx = $server.EndGetContext($wait); $res = $ctx.Response
    try {
      $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
      if ($rel -eq '' -or $rel.EndsWith('/')) { $rel += 'index.html' }
      $path = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $rel))
      $type = $types[[IO.Path]::GetExtension($path).ToLower()]
      if ($type -and $path.StartsWith($root, 'OrdinalIgnoreCase') -and [IO.File]::Exists($path)) {
        $bytes = [IO.File]::ReadAllBytes($path)
        $res.ContentType = $type; $res.Headers['Cache-Control'] = 'no-cache'
        $res.ContentLength64 = $bytes.Length
        if ($ctx.Request.HttpMethod -ne 'HEAD') { $res.OutputStream.Write($bytes, 0, $bytes.Length) }
      } else { $res.StatusCode = 404 }
    } catch { try { $res.StatusCode = 500 } catch { } } finally { try { $res.Close() } catch { } }
  }
} finally { $server.Close() }
