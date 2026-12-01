$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$outDir = $PSScriptRoot
$logoPath = Join-Path (Split-Path $PSScriptRoot -Parent | Split-Path -Parent) 'public\quick-group-logo.png'
$ffmpeg = 'C:\Users\azhar\AppData\Local\CapCut\Apps\9.8.0.4213\ffmpeg.exe'
if (-not (Test-Path -LiteralPath $logoPath)) { throw "Logo not found: $logoPath" }
if (-not (Test-Path -LiteralPath $ffmpeg)) { throw 'Local FFmpeg encoder was not found.' }

$W = 1920; $H = 1080
$logo = [System.Drawing.Image]::FromFile($logoPath)
$white = [System.Drawing.Color]::White
$fontTitle = New-Object System.Drawing.Font('Arial', 78, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$fontSub = New-Object System.Drawing.Font('Arial', 34, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$fontSmall = New-Object System.Drawing.Font('Arial', 23, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$fontArabic = New-Object System.Drawing.Font('Segoe UI', 46, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)

function Color-Hex([string]$v, [int]$a = 255) {
  $v = $v.TrimStart('#')
  [System.Drawing.Color]::FromArgb($a, [Convert]::ToInt32($v.Substring(0,2),16), [Convert]::ToInt32($v.Substring(2,2),16), [Convert]::ToInt32($v.Substring(4,2),16))
}

function Draw-FlagBar($g) {
  $g.FillRectangle((New-Object System.Drawing.SolidBrush (Color-Hex '#E5253A')), 0, 0, 22, $H)
  $g.FillRectangle((New-Object System.Drawing.SolidBrush (Color-Hex '#087A45')), 22, 0, 7, $H/3)
  $g.FillRectangle((New-Object System.Drawing.SolidBrush (Color-Hex '#F8F7F2')), 22, $H/3, 7, $H/3)
  $g.FillRectangle((New-Object System.Drawing.SolidBrush (Color-Hex '#15191F')), 22, 2*$H/3, 7, $H/3)
}

function Draw-LogoCard($g) {
  $card = New-Object System.Drawing.Drawing2D.GraphicsPath
  $card.AddArc(74, 58, 28, 28, 180, 90); $card.AddArc(488, 58, 28, 28, 270, 90)
  $card.AddArc(488, 162, 28, 28, 0, 90); $card.AddArc(74, 162, 28, 28, 90, 90); $card.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush (Color-Hex '#FFFFFF' 242)), $card)
  $g.DrawImage($logo, (New-Object System.Drawing.Rectangle(91, 72, 400, 112)))
}

function Draw-Skyline($g, [int]$variant) {
  $baseY = 935
  $g.FillRectangle((New-Object System.Drawing.SolidBrush (Color-Hex '#061225' 180)), 0, 830, $W, 250)
  $buildings = @(
    @(1080,220,112),@(1190,345,90),@(1280,290,80),@(1368,505,70),@(1440,360,95),
    @(1535,700,72),@(1607,330,110),@(1714,465,90),@(1802,255,86),@(1885,370,72),
    @(1010,300,68),@(930,235,70),@(820,315,86)
  )
  foreach ($b in $buildings) {
    $x=[int]$b[0]; $h=[int]$b[1]; $w=[int]$b[2]
    $x = $x - (13 * $variant % 45)
    $top=$baseY-$h
    $body=New-Object System.Drawing.Rectangle($x,$top,$w,$h)
    $g.FillRectangle((New-Object System.Drawing.SolidBrush (Color-Hex '#132B48' 238)), $body)
    $g.DrawRectangle((New-Object System.Drawing.Pen((Color-Hex '#B49A62' 90),2)), $body)
    for($wy=$top+22; $wy -lt $baseY-16; $wy+=31){
      for($wx=$x+12; $wx -lt $x+$w-8; $wx+=23){
        if((($wx+$wy+$variant*17)%5) -ne 0){$g.FillRectangle((New-Object System.Drawing.SolidBrush (Color-Hex '#D5B66E' 120)), $wx,$wy,5,8)}
      }
    }
  }
  # Landmark tower silhouette and spire.
  $tx=1484; $g.FillPolygon((New-Object System.Drawing.SolidBrush (Color-Hex '#1C3858' 245)), @(
    [System.Drawing.Point]::new($tx,935),[System.Drawing.Point]::new(($tx+30),430),[System.Drawing.Point]::new(($tx+44),240),
    [System.Drawing.Point]::new(($tx+52),162),[System.Drawing.Point]::new(($tx+59),92),[System.Drawing.Point]::new(($tx+64),245),
    [System.Drawing.Point]::new(($tx+82),430),[System.Drawing.Point]::new(($tx+103),935)))
  $g.DrawLine((New-Object System.Drawing.Pen((Color-Hex '#E7C87B' 160),3)), ($tx+60),95,($tx+60),900)
}

function Draw-Dunes($g, [int]$variant) {
  $path=New-Object System.Drawing.Drawing2D.GraphicsPath
  $shift=($variant%3)*70
  $path.AddBezier(-80,900,330,790,590,900,960,880)
  $path.AddBezier(960,880,1290,855,1520,760,2000,820)
  $path.AddLine(2000,1080,-80,1080); $path.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush (Color-Hex '#A06D46' 110)), $path)
  $path2=New-Object System.Drawing.Drawing2D.GraphicsPath
  $path2.AddBezier(-100,990,420,850,680,1010,1030,930)
  $path2.AddBezier(1030,930,1390,850,1700,1000,2030,910)
  $path2.AddLine(2030,1080,-100,1080); $path2.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush (Color-Hex '#C69761' 100)), $path2)
}

function Draw-Sparkles($g, [int]$seed) {
  $rand=New-Object System.Random($seed)
  for($i=0;$i -lt 78;$i++){
    $x=$rand.Next(80,1880); $y=$rand.Next(70,730); $r=$rand.Next(2,6)
    $g.FillEllipse((New-Object System.Drawing.SolidBrush (Color-Hex '#F1D89B' ($rand.Next(30,120)))), $x,$y,$r,$r)
  }
}

function Draw-Scene([int]$index, [string]$title, [string]$sub, [string]$tag, [bool]$city, [bool]$dunes, [bool]$arabic = $false) {
  $bmp=New-Object System.Drawing.Bitmap($W,$H,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g=[System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode=[System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint=[System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $rect=New-Object System.Drawing.Rectangle(0,0,$W,$H)
  $brush=New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect,(Color-Hex '#061329'),(Color-Hex '#123D63'),35)
  $g.FillRectangle($brush,$rect)
  $glow=New-Object System.Drawing.SolidBrush((Color-Hex '#C89A57' 20))
  $g.FillEllipse($glow,1180,250,860,860)
  Draw-Sparkles $g ($index*239+17)
  Draw-FlagBar $g
  if($dunes){Draw-Dunes $g $index}
  if($city){Draw-Skyline $g $index}
  Draw-LogoCard $g

  $accent=New-Object System.Drawing.SolidBrush((Color-Hex '#C8A35F'))
  $g.FillRectangle($accent,118,298,104,7)
  $tagBrush=New-Object System.Drawing.SolidBrush((Color-Hex '#D9C38F'))
  $g.DrawString($tag,$fontSmall,$tagBrush,(New-Object System.Drawing.PointF(244,283)))
  $titleBrush=New-Object System.Drawing.SolidBrush($white)
  $g.DrawString($title,$fontTitle,$titleBrush,(New-Object System.Drawing.RectangleF(112,345,1080,310)))
  $subBrush=New-Object System.Drawing.SolidBrush((Color-Hex '#DDE7EF'))
  $g.DrawString($sub,$fontSub,$subBrush,(New-Object System.Drawing.RectangleF(118,690,920,124)))
  if($arabic){
    $fmt=New-Object System.Drawing.StringFormat
    $fmt.Alignment=[System.Drawing.StringAlignment]::Center
    $fmt.FormatFlags=[System.Drawing.StringFormatFlags]::DirectionRightToLeft
    $g.DrawString('عيد الاتحاد',$fontArabic,$titleBrush,(New-Object System.Drawing.RectangleF(1130,650,640,80)),$fmt)
  }
  # A quiet three-colour signature line.
  $g.FillRectangle((New-Object System.Drawing.SolidBrush (Color-Hex '#087A45')),112,1010,94,5)
  $g.FillRectangle((New-Object System.Drawing.SolidBrush (Color-Hex '#FFFFFF')),206,1010,94,5)
  $g.FillRectangle((New-Object System.Drawing.SolidBrush (Color-Hex '#E5253A')),300,1010,94,5)
  $bmp.Save((Join-Path $outDir ("scene-{0:D2}.png" -f $index)),[System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose(); $brush.Dispose(); $card=$null
}

$scenes = @(
  @("HAPPY UAE`nNATIONAL DAY",'A nation united. A future in motion.','A PROUD NATION', $true,$false,$false),
  @("ONE NATION.`nSEVEN EMIRATES.",'United by pride. Driven by possibility.','UNITY & PRIDE', $true,$false,$false),
  @("ROOTED IN HERITAGE.`nREACHING FOR TOMORROW.",'Honouring the journey. Celebrating what comes next.','A SHARED JOURNEY', $false,$true,$false),
  @("CELEBRATING THE PEOPLE`nWHO MOVE US FORWARD",'Families. Businesses. Communities.','THE HEART OF THE UAE', $true,$false,$false),
  @("PROTECTING THE JOURNEYS`nTHAT SHAPE TOMORROW",'Quick Group Insurance — here for every mile.','QUICK GROUP INSURANCE', $true,$false,$false),
  @("WITH GRATITUDE,`nWE CELEBRATE TOGETHER",'Thank you for trusting QUICK GROUP.','FROM ALL OF US', $false,$true,$false),
  @("TOGETHER, FOR A`nBRIGHTER TOMORROW",'Happy UAE National Day','عيد الاتحاد', $true,$false,$true)
)

for($i=0;$i -lt $scenes.Count;$i++){
  $s=$scenes[$i]
  Draw-Scene ($i+1) $s[0] $s[1] $s[2] $s[3] $s[4] $s[5]
}

$argsList = [System.Collections.Generic.List[string]]::new()
$argsList.Add('-y'); $argsList.Add('-hide_banner'); $argsList.Add('-loglevel'); $argsList.Add('warning')
for($i=1;$i -le $scenes.Count;$i++){
  $argsList.Add('-loop'); $argsList.Add('1'); $argsList.Add('-framerate'); $argsList.Add('25'); $argsList.Add('-t'); $argsList.Add('9');
  $argsList.Add('-i'); $argsList.Add((Join-Path $outDir ("scene-{0:D2}.png" -f $i)))
}
$filters=[System.Collections.Generic.List[string]]::new()
for($i=0;$i -lt $scenes.Count;$i++){
  $filters.Add("[$i`:v]zoompan=z='min(zoom+0.00016,1.035)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=225:s=1920x1080:fps=25,format=yuv420p,setsar=1[v$i]")
}
$prev='v0'
for($i=1;$i -lt $scenes.Count;$i++){
  $next="x$i"; $offset=8.5*$i
  $filters.Add("[$prev`][v$i`]xfade=transition=fade:duration=0.5:offset=$offset[$next`]")
  $prev=$next
}
$filters.Add("[$prev`]fade=t=in:st=0:d=1,fade=t=out:st=58.5:d=1.5[vout]")
$outFile=Join-Path $outDir 'quick-group-uae-national-day.mp4'
$argsList.Add('-filter_complex'); $argsList.Add(($filters -join ';'))
$argsList.Add('-map'); $argsList.Add('[vout]')
$argsList.Add('-an'); $argsList.Add('-t'); $argsList.Add('60'); $argsList.Add('-r'); $argsList.Add('25')
$argsList.Add('-c:v'); $argsList.Add('h264_mf'); $argsList.Add('-b:v'); $argsList.Add('8M')
$argsList.Add('-pix_fmt'); $argsList.Add('yuv420p'); $argsList.Add('-movflags'); $argsList.Add('+faststart'); $argsList.Add($outFile)
& $ffmpeg @argsList
if($LASTEXITCODE -ne 0){ throw "FFmpeg export failed with exit code $LASTEXITCODE" }

# Save a small poster frame for quick preview.
& $ffmpeg -y -hide_banner -loglevel error -i $outFile -frames:v 1 (Join-Path $outDir 'poster.png')
if($LASTEXITCODE -ne 0){ throw 'Poster frame export failed.' }
Write-Output "Created $outFile"
