$ErrorActionPreference = 'Stop'

$appRoot = 'D:\gym-coach-app'
$docsDir = "$appRoot\docs"
if (Test-Path $docsDir) { Remove-Item $docsDir -Recurse -Force }
New-Item -ItemType Directory -Force -Path "$docsDir\engine\data", "$docsDir\engine\domain" | Out-Null

# Copy public static site (keep TThonggym.apk, skip IronLab.apk duplicate)
Copy-Item -Path "$appRoot\public\*" -Destination $docsDir -Recurse -Force -Exclude 'IronLab.apk'
Copy-Item -Path "$appRoot\android\offlineApi.js" -Destination "$docsDir\js\offlineApi.js" -Force
Copy-Item -Path "$appRoot\src\data\*" -Destination "$docsDir\engine\data" -Recurse -Force
Copy-Item -Path "$appRoot\src\domain\*" -Destination "$docsDir\engine\domain" -Recurse -Force

# Prevent GitHub Pages Jekyll from ignoring anything
New-Item -ItemType File -Force -Path "$docsDir\.nojekyll" | Out-Null

$count = (Get-ChildItem -Path $docsDir -Recurse -File).Count
$mb = [math]::Round(((Get-ChildItem -Path $docsDir -Recurse -File | Measure-Object Length -Sum).Sum / 1MB), 2)
Write-Output "PAGES_BUILT: $docsDir ($count files, $mb MB)"
