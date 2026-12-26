# Gói cả game thành một file HTML duy nhất: ảnh, font, CSS và JavaScript nhúng sẵn bên trong.
# Chạy: powershell -ExecutionPolicy Bypass -File tools\dong-goi.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$utf8 = New-Object Text.UTF8Encoding $false
function Read-Text($p) { [IO.File]::ReadAllText((Join-Path $root $p)) }
$mime = @{ '.mp3' = 'audio/mpeg'; '.m4a' = 'audio/mp4'; '.wav' = 'audio/wav'; '.ogg' = 'audio/ogg'; '.webp' = 'image/webp'; '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.woff2' = 'font/woff2' }
function Get-Data($p) { 'data:' + $mime[[IO.Path]::GetExtension($p)] + ';base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $root $p))) }

$html = Read-Text 'index.html'
$html = $html -replace '(<!-- Có địa chỉ web[^>]*-->|<meta (property="og:|name="twitter:)[^>]*>)\r?\n', '' -replace '<link rel="manifest"[^>]*>\r?\n', '' -replace '<link rel="apple-touch-icon"[^>]*>\r?\n', '' -replace '<script src="js/pwa.js"></script>\r?\n', ''
$html = $html.Replace('icons/icon-192.png', (Get-Data 'icons/icon-192.png')).Replace('assets/ui/logo.webp', (Get-Data 'assets/ui/logo.webp'))
$html = [regex]::Replace($html, '<link rel="stylesheet" href="([^"]+)">', { param($m)
  $css = [regex]::Replace((Read-Text $m.Groups[1].Value), 'url\(\.\./([^)]+)\)', { param($q) 'url(' + (Get-Data $q.Groups[1].Value) + ')' })
  "<style>`n$css</style>" })
$list = [regex]::Matches((Read-Text 'js/art-data.js'), '"([a-zA-Z0-9_]+/[a-zA-Z0-9_]+)"') | ForEach-Object { "assets/$($_.Groups[1].Value).webp" } | Where-Object { $_ -notmatch 'ui/logo' }
# Nhạc và tiếng riêng: lấy đúng những file có ghi trong js/sounds.js (bỏ qua dòng mẫu đang để sau //)
$code = [regex]::Replace((Read-Text 'js/sounds.js'), '(?s)/\*.*?\*/|//[^\r\n]*', '')
$sounds = @([regex]::Matches($code, '[''"]([^''"\r\n]+\.(mp3|m4a|wav|ogg))[''"]') | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique)
$lost = @($sounds | Where-Object { -not (Test-Path -LiteralPath (Join-Path $root "assets/sound/$_") -PathType Leaf) })
if ($lost) { throw "Chưa có file trong assets/sound: $($lost -join ', '). Chép file vào hoặc sửa lại tên trong js/sounds.js" }
$list = @($list) + @($sounds | ForEach-Object { "assets/sound/$_" })
$inline = 'BO.INLINE = {' + (($list | ForEach-Object { '"' + $_ + '":"' + (Get-Data $_) + '"' }) -join ",`n") + '};'
$html = [regex]::Replace($html, '<script src="(js/[^"]+)"></script>', { param($m)
  $js = (Read-Text $m.Groups[1].Value).Replace('</script', '<\/script'); if ($m.Groups[1].Value -eq 'js/art-data.js') { $js += "`n$inline`nBO.IMAGES = BO.IMAGES.filter(p => BO.INLINE[p]);" }
  "<script>`n$js`n</script>" })
$left = [regex]::Matches($html, '(src|href)="(?!data:|\$)[^"#]+"') | ForEach-Object Value
if ($left) { throw "Còn tham chiếu ra ngoài: $($left -join ', ')" }
$out = Join-Path $root 'Bunny-Blind-Bag.html'
[IO.File]::WriteAllText($out, $html, $utf8)
"$out  $([Math]::Round((Get-Item $out).Length / 1MB, 2)) MB, $($list.Count - $sounds.Count) ảnh, $($sounds.Count) file nhạc"