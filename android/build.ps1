# Arma NOTED.apk con la app completa adentro.
# Uso (desde la carpeta del repo): powershell -ExecutionPolicy Bypass -File android\build.ps1
# La clave de firma NO está en el repo: se lee de Descargas\NOTED_APK\paquete.
$ErrorActionPreference = 'Stop'
$here   = Split-Path -Parent $MyInvocation.MyCommand.Path
$top    = Split-Path -Parent $here
$sdk    = "$env:USERPROFILE\Android\Sdk"
$bt     = "$sdk\build-tools\35.0.0"
$jar    = "$sdk\platforms\android-35\android.jar"
$env:JAVA_HOME = (Get-ChildItem 'C:\Program Files\Microsoft' -Directory -Filter 'jdk-17*' | Select-Object -First 1).FullName
$javac  = "$env:JAVA_HOME\bin\javac.exe"
$keyDir = "$env:USERPROFILE\Downloads\NOTED_APK\paquete"
$out    = "$env:USERPROFILE\Downloads\NOTED_APK"

$html = [IO.File]::ReadAllText("$top\NOTED_4_0_2.html")
$ver  = [regex]::Match($html, "VERSION='([0-9.]+)'").Groups[1].Value
if (-not $ver) { throw 'No encontré VERSION en NOTED_4_0_2.html' }
$p = $ver.Split('.') | ForEach-Object { [int]$_ }
$code = $p[0] * 10000 + $p[1] * 1000 + $p[2]     # 4.0.44 → 40044
Write-Host "NOTED $ver (código $code)"

$b = "$here\build"
if (Test-Path $b) { Remove-Item -Recurse -Force $b }
New-Item -ItemType Directory -Force "$b\assets\www\icons", "$b\gen", "$b\obj", "$b\dex" | Out-Null

# 1. la app web adentro
Copy-Item "$top\NOTED_4_0_2.html" "$b\assets\www\index.html"
Copy-Item "$top\version.json" "$b\assets\www\version.json"
$icons = if (Test-Path "$top\icons") { "$top\icons" } else { "$top\repo\icons" }
Copy-Item "$icons\*-v4.png" "$b\assets\www\icons\"
Copy-Item "$here\shim\shim.js" "$b\assets\shim.js"

# 2. recursos y manifiesto
& "$bt\aapt2.exe" compile --dir "$here\res" -o "$b\res.zip"
if ($LASTEXITCODE) { throw 'aapt2 compile' }
& "$bt\aapt2.exe" link -o "$b\base.apk" -I $jar --manifest "$here\AndroidManifest.xml" `
    --java "$b\gen" --min-sdk-version 24 --target-sdk-version 35 --version-code $code --version-name $ver `
    "$b\res.zip"
if ($LASTEXITCODE) { throw 'aapt2 link' }

# 3. código Java → dex
$src = @(Get-ChildItem "$here\src" -Recurse -Filter *.java | ForEach-Object FullName) + @(Get-ChildItem "$b\gen" -Recurse -Filter *.java | ForEach-Object FullName)
& $javac -nowarn -Xlint:-options --release 8 -encoding UTF-8 -classpath $jar -d "$b\obj" @src
if ($LASTEXITCODE) { throw 'javac' }
$classes = Get-ChildItem "$b\obj" -Recurse -Filter *.class | ForEach-Object FullName
& "$bt\d8.bat" --release --min-api 24 --lib $jar --output "$b\dex" @classes
if ($LASTEXITCODE) { throw 'd8' }

# 4. armar, alinear y firmar
Copy-Item "$b\base.apk" "$b\unsigned.apk"
Push-Location "$b\dex"; & "$bt\aapt.exe" add "$b\unsigned.apk" classes.dex | Out-Null; $rc = $LASTEXITCODE; Pop-Location
if ($rc) { throw 'aapt add' }
# los assets se agregan con barras «/» (aapt2 en Windows los guarda con «\» y Android no los encuentra)
Push-Location $b
$names = Get-ChildItem "$b\assets" -Recurse -File | ForEach-Object { $_.FullName.Substring($b.Length + 1).Replace('\', '/') }
& "$bt\aapt.exe" add "$b\unsigned.apk" @names | Out-Null; $rc = $LASTEXITCODE
Pop-Location
if ($rc) { throw 'aapt add assets' }
& "$bt\zipalign.exe" -p -f 4 "$b\unsigned.apk" "$b\aligned.apk"
if ($LASTEXITCODE) { throw 'zipalign' }

$info = Get-Content "$keyDir\signing-key-info.txt"
$env:NOTED_KS_PASS  = (($info | Where-Object { $_ -match '^Key store password:' }) -replace '^Key store password:\s*', '').Trim()
$env:NOTED_KEY_PASS = (($info | Where-Object { $_ -match '^Key password:' }) -replace '^Key password:\s*', '').Trim()
$alias = (($info | Where-Object { $_ -match '^Key alias:' }) -replace '^Key alias:\s*', '').Trim()
try {
    & "$bt\apksigner.bat" sign --ks "$keyDir\signing.keystore" --ks-key-alias $alias --ks-pass env:NOTED_KS_PASS --key-pass env:NOTED_KEY_PASS --out "$out\NOTED.apk" "$b\aligned.apk"
    if ($LASTEXITCODE) { throw 'apksigner' }
} finally {
    Remove-Item Env:NOTED_KS_PASS, Env:NOTED_KEY_PASS -ErrorAction SilentlyContinue
}
& "$bt\apksigner.bat" verify --print-certs "$out\NOTED.apk" | Select-String 'SHA-256'
Write-Host ("Listo: {0} ({1:N1} MB)" -f "$out\NOTED.apk", ((Get-Item "$out\NOTED.apk").Length / 1MB))
