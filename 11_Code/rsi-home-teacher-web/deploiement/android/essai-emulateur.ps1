# Essai de l'application Android sur l'émulateur, branchée sur l'API de recette locale (port 8081).
# Usage, depuis 11_Code\rsi-home-teacher-web : powershell -ExecutionPolicy Bypass -File deploiement\android\essai-emulateur.ps1
#
# Le script : vérifie l'API de recette, crée l'émulateur s'il n'existe pas, le démarre, construit la version
# d'essai, l'installe, relie le port 8081 et ouvre l'application. La version d'essai n'est jamais distribuée.
param([switch]$SansConstruction)

$ErrorActionPreference = 'Stop'
$ici = Split-Path -Parent $MyInvocation.MyCommand.Path
$web = Resolve-Path (Join-Path $ici '..\..')
$sdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$adb = Join-Path $sdk 'platform-tools\adb.exe'
$emulateur = Join-Path $sdk 'emulator\emulator.exe'
$avdmanager = Join-Path $sdk 'cmdline-tools\latest\bin\avdmanager.bat'
$sdkmanager = Join-Path $sdk 'cmdline-tools\latest\bin\sdkmanager.bat'
$image = 'system-images;android-35;google_apis;x86_64'
$nom = 'essai_rht'
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21.0.12'
$env:ANDROID_HOME = $sdk
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"

function Etape($t) { Write-Host ''; Write-Host $t -ForegroundColor Cyan }

Etape '1/6 API de recette'
try {
    $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 5 'http://localhost:8081/api/v1/actuator/health'
    Write-Host "API de recette : $($r.StatusCode) OK"
} catch {
    Write-Host "L'API de recette ne répond pas sur le port 8081." -ForegroundColor Red
    Write-Host "Lancer d'abord, dans une autre fenêtre : .\rsi-home-teacher-api\lancer-recette.cmd (depuis 11_Code)"
    exit 1
}

Etape '2/6 Émulateur'
if (-not (Test-Path $emulateur)) {
    Write-Host 'Installation de l''émulateur et de l''image Android 15 (environ 1,5 Go, une seule fois)...'
    & $sdkmanager --install 'emulator' $image
}
$avds = & $emulateur -list-avds
if ($avds -notcontains $nom) {
    if (-not (Test-Path (Join-Path $sdk 'system-images\android-35\google_apis\x86_64'))) { & $sdkmanager --install $image }
    Write-Host "Création du téléphone virtuel $nom (Pixel 6, Android 15)"
    'no' | & $avdmanager create avd -n $nom -k $image -d pixel_6 --force | Out-Null
}
$enMarche = (& $adb devices) -match 'emulator-\d+\s+device'
if (-not $enMarche) {
    Write-Host 'Démarrage de l''émulateur (une à deux minutes)...'
    Start-Process -FilePath $emulateur -ArgumentList '-avd', $nom, '-no-snapshot', '-no-boot-anim', '-gpu', 'swiftshader_indirect'
}
& $adb wait-for-device
do { Start-Sleep -Seconds 3; $pret = (& $adb shell getprop sys.boot_completed 2>$null) -replace '\s', '' } until ($pret -eq '1')
Write-Host 'Émulateur prêt.'

Set-Location $web
if (-not $SansConstruction) {
    Etape '3/6 Construction du site en version d''essai'
    $env:CAP_ESSAI = '1'
    npx ng build --configuration production,essai-android
    if ($LASTEXITCODE -ne 0) { throw 'Construction du site en échec.' }

    Etape '4/6 Copie dans le projet Android et construction de l''APK d''essai'
    npx cap sync android
    Push-Location android
    .\gradlew.bat --no-daemon -q assembleDebug
    $code = $LASTEXITCODE
    Pop-Location
    Remove-Item Env:CAP_ESSAI
    if ($code -ne 0) { throw 'Construction Gradle en échec.' }
} else {
    Write-Host 'Construction sautée (-SansConstruction) : installation du dernier APK d''essai.'
}

Etape '5/6 Installation et liaison du port 8081'
& $adb install -r 'android\app\build\outputs\apk\debug\app-debug.apk'
if ($LASTEXITCODE -ne 0) {
    Write-Host 'Installation refusée : une version signée autrement est installée. Désinstallation puis nouvel essai.' -ForegroundColor Yellow
    & $adb uninstall bf.ist.club.hometeacher | Out-Null
    & $adb install 'android\app\build\outputs\apk\debug\app-debug.apk'
}
& $adb reverse tcp:8081 tcp:8081 | Out-Null

Etape '6/6 Ouverture de l''application'
& $adb shell am start -n bf.ist.club.hometeacher/.MainActivity | Out-Null
Write-Host ''
Write-Host 'RSI Home Teacher est ouverte dans l''émulateur.' -ForegroundColor Green
Write-Host 'Se connecter avec un compte du Club (ex. president@informatique.ist-club.bf) et le mot de passe saisi au lancement de la recette.'
Write-Host 'Après un redémarrage de l''émulateur, relancer ce script avec -SansConstruction pour refaire la liaison du port.'
Write-Host 'Avant de construire l''APK à distribuer : construire-apk.ps1 (la version d''essai ne doit jamais être diffusée).'
