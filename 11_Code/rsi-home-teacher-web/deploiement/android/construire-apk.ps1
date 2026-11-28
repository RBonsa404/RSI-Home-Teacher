# Construit l'application Android RSI Home Teacher (APK signé) et la range dans 12_Deploiement\android.
# Usage, depuis 11_Code\rsi-home-teacher-web : powershell -ExecutionPolicy Bypass -File deploiement\android\construire-apk.ps1
#
# Avec android\key.properties (creer-cle.ps1) : APK signé avec la clé de publication.
# Sans : APK signé avec la clé de développement, pour essai uniquement.

$ErrorActionPreference = 'Stop'
$ici = Split-Path -Parent $MyInvocation.MyCommand.Path
$web = Resolve-Path (Join-Path $ici '..\..')
$sortie = Resolve-Path (Join-Path $web '..\..') | Join-Path -ChildPath '12_Deploiement\android'
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21.0.12'
$env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"

Set-Location $web
$publication = Test-Path 'android\key.properties'
Write-Host ("Signature : " + ($(if ($publication) { 'clé de publication' } else { 'clé de DÉVELOPPEMENT (essai seulement)' })))

Write-Host '1/4 Construction du site (production, API en ligne)'
npx ng build --configuration production,o2switch
if ($LASTEXITCODE -ne 0) { throw 'Construction du site en échec.' }

Write-Host '2/4 Copie dans le projet Android'
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw 'Synchronisation Capacitor en échec.' }

Write-Host '3/4 Construction de l''APK'
Push-Location android
.\gradlew.bat --no-daemon assembleRelease
$code = $LASTEXITCODE
Pop-Location
if ($code -ne 0) { throw 'Construction Gradle en échec.' }

Write-Host '4/4 Vérification de la signature'
New-Item -ItemType Directory -Force $sortie | Out-Null
$apk = Join-Path $sortie 'RSI-Home-Teacher.apk'
Copy-Item 'android\app\build\outputs\apk\release\app-release.apk' $apk -Force
$outils = Get-ChildItem (Join-Path $env:ANDROID_HOME 'build-tools') | Sort-Object Name -Descending | Select-Object -First 1
& (Join-Path $outils.FullName 'apksigner.bat') verify --print-certs $apk | Select-String 'Signer #1 certificate (DN|SHA-256)'
$taille = [math]::Round((Get-Item $apk).Length / 1MB, 1)
$empreinte = (Get-FileHash $apk -Algorithm SHA256).Hash
Write-Host ''
Write-Host "APK prêt : $apk ($taille Mo)" -ForegroundColor Green
Write-Host "SHA-256 du fichier : $empreinte"
Write-Host 'Pour le mettre en ligne : npm run build:o2switch (l''APK est inclus dans l''archive du site).'
