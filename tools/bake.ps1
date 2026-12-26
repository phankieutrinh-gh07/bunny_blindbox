# Máy chủ nhỏ cho xưởng nướng hình: phục vụ thư mục game và ghi ảnh .webp do bake.html gửi về vào assets/ hoặc icons/.
param([int]$Port = 8130)
$root = Split-Path $PSScriptRoot; $types = @{ html='text/html; charset=utf-8'; js='text/javascript; charset=utf-8'; css='text/css; charset=utf-8'; json='application/json'; svg='image/svg+xml'; webp='image/webp'; png='image/png'; jpg='image/jpeg'; woff2='font/woff2' }
$l = New-Object Net.HttpListener; $l.Prefixes.Add("http://localhost:$Port/"); $l.Start(); "http://localhost:$Port/tools/bake.html"
while ($l.IsListening) {
  $c = $l.GetContext(); $r = $c.Response
  try {
    $rel = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/')); $f = [IO.Path]::GetFullPath((Join-Path $root $rel))
    if (-not $f.StartsWith($root + '\')) { $r.StatusCode = 403 }
    elseif ($c.Request.HttpMethod -eq 'POST') {
      if ($rel -notmatch '^((assets|icons|logo)/[\w/-]+\.(webp|png|jpg)|js/art-data\.js)$') { $r.StatusCode = 403 } else {
        New-Item -ItemType Directory -Force (Split-Path $f) | Out-Null
        $m = New-Object IO.MemoryStream; $c.Request.InputStream.CopyTo($m); [IO.File]::WriteAllBytes($f, $m.ToArray()) } }
    elseif (Test-Path $f -PathType Leaf) { $b = [IO.File]::ReadAllBytes($f); $r.ContentType = $types[[IO.Path]::GetExtension($f).TrimStart('.')]; $r.Headers['Cache-Control'] = 'no-store'; $r.OutputStream.Write($b, 0, $b.Length) }
    else { $r.StatusCode = 404 }
  } catch { $r.StatusCode = 500 } finally { try { $r.Close() } catch { } }
}