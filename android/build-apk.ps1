$ErrorActionPreference = 'Stop'

$appRoot = 'D:\gym-coach-app'
$andDir = "$appRoot\android"
$sdkRoot = 'D:\android-sdk'
$btDir = "$sdkRoot\build-tools\35.0.0"
$androidJar = "$sdkRoot\platforms\android-34\android.jar"

if (-not (Test-Path "$btDir\aapt2.exe") -or -not (Test-Path $androidJar)) {
  throw "Missing Android SDK build-tools 35.0.0 or platforms/android-34 under $sdkRoot"
}

$buildDir = "$andDir\build"
if (Test-Path $buildDir) { Remove-Item $buildDir -Recurse -Force }
New-Item -ItemType Directory -Force -Path "$buildDir\gen", "$buildDir\obj", "$buildDir\dex", "$buildDir\assets\www\engine\data", "$buildDir\assets\www\engine\domain" | Out-Null

# 1. Stage web & offline engine assets (exclude *.apk bundles)
Copy-Item -Path "$appRoot\public\*" -Destination "$buildDir\assets\www" -Recurse -Force -Exclude *.apk
Copy-Item -Path "$andDir\offlineApi.js" -Destination "$buildDir\assets\www\js\offlineApi.js" -Force
Copy-Item -Path "$appRoot\src\data\*" -Destination "$buildDir\assets\www\engine\data" -Recurse -Force
Copy-Item -Path "$appRoot\src\domain\*" -Destination "$buildDir\assets\www\engine\domain" -Recurse -Force

# 2. Stage launcher icon
New-Item -ItemType Directory -Force -Path "$andDir\res\mipmap-xxxhdpi" | Out-Null
Copy-Item -Path "$appRoot\public\icons\icon-192.png" -Destination "$andDir\res\mipmap-xxxhdpi\ic_launcher.png" -Force

# 3. Compile resources & link APK with assets
& "$btDir\aapt2.exe" compile --dir "$andDir\res" -o "$buildDir\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }

& "$btDir\aapt2.exe" link -o "$buildDir\unaligned.apk" `
  -I $androidJar `
  --manifest "$andDir\AndroidManifest.xml" `
  --java "$buildDir\gen" `
  -A "$buildDir\assets" `
  "$buildDir\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed" }

# 4. Compile Java sources (--release 11 for D8 compatibility)
$javaFiles = Get-ChildItem -Path "$andDir\src", "$buildDir\gen" -Filter *.java -Recurse | ForEach-Object { $_.FullName }
& javac --release 11 -cp $androidJar -d "$buildDir\obj" $javaFiles
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

# 5. Dex classes
$classFiles = Get-ChildItem -Path "$buildDir\obj" -Filter *.class -Recurse | ForEach-Object { $_.FullName }
& "$btDir\d8.bat" --min-api 24 --lib $androidJar --output "$buildDir\dex" $classFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

# 6. Inject classes.dex into APK zip
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open("$buildDir\unaligned.apk", [System.IO.Compression.ZipArchiveMode]::Update)
try {
  [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, "$buildDir\dex\classes.dex", "classes.dex") | Out-Null
} finally {
  $zip.Dispose()
}

# 7. Zipalign & Sign
& "$btDir\zipalign.exe" -f -p 4 "$buildDir\unaligned.apk" "$buildDir\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

$keystore = "$andDir\ironlab-debug.jks"
if (-not (Test-Path $keystore)) {
  $kt = Get-Command keytool -ErrorAction SilentlyContinue
  $keytoolExe = if ($kt) { $kt.Source } else { (Get-ChildItem 'C:\Program Files\Java' -Filter keytool.exe -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }
  if (-not $keytoolExe) { throw "keytool.exe not found" }
  & $keytoolExe -genkeypair -keystore $keystore -storepass android -keypass android -alias ironlab -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=IronLab, O=GymCoach, C=VN"
  if ($LASTEXITCODE -ne 0) { throw "keytool failed" }
}

$outApk = "$andDir\TThonggym.apk"
& "$btDir\apksigner.bat" sign --ks $keystore --ks-pass pass:android --key-pass pass:android --out $outApk "$buildDir\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "apksigner failed" }

$sizeMb = [math]::Round((Get-Item $outApk).Length / 1MB, 2)
Write-Output "APK_BUILT: $outApk ($sizeMb MB)"
