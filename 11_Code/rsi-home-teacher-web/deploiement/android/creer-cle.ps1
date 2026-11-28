# Crée la clé de signature de l'application Android RSI Home Teacher (une seule fois, à conserver à vie).
# Usage, depuis 11_Code\rsi-home-teacher-web : powershell -ExecutionPolicy Bypass -File deploiement\android\creer-cle.ps1
#
# - La clé (.jks) est rangée HORS du dépôt, dans le dossier des secrets du Club.
# - android\key.properties (jamais versionné) indique à la construction où trouver la clé.
# - Le mot de passe est demandé ici et n'est écrit nulle part ailleurs que dans key.properties, sur ce poste.

$ErrorActionPreference = 'Stop'
$ici = Split-Path -Parent $MyInvocation.MyCommand.Path
$web = Resolve-Path (Join-Path $ici '..\..')
$secrets = Join-Path $env:USERPROFILE 'Desktop\CLUB_INFORMATIQUE\secrets-ne-pas-partager'
$cle = Join-Path $secrets 'rsi-home-teacher-release.jks'
$alias = 'rsi-home-teacher'
$keytool = 'C:\Program Files\Java\jdk-21.0.12\bin\keytool.exe'

if (Test-Path $cle) {
    Write-Host "Une clé existe déjà : $cle" -ForegroundColor Yellow
    Write-Host "Ne jamais la remplacer : une application signée avec une autre clé ne peut pas mettre à jour celle déjà installée."
    exit 1
}
if (-not (Test-Path $keytool)) { throw "keytool introuvable : $keytool (JDK 21 attendu)" }
New-Item -ItemType Directory -Force $secrets | Out-Null

$s1 = Read-Host 'Mot de passe de la clé (12 caractères au moins)' -AsSecureString
$s2 = Read-Host 'Confirmer le mot de passe' -AsSecureString
$m1 = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s1))
$m2 = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s2))
if ($m1 -ne $m2) { throw 'Les deux saisies diffèrent.' }
if ($m1.Length -lt 12) { throw 'Mot de passe trop court (12 caractères au moins).' }

# Format PKCS12 : un seul mot de passe pour le magasin et la clé. Validité : 30 ans.
& $keytool -genkeypair -v -storetype PKCS12 -keystore $cle -alias $alias -keyalg RSA -keysize 4096 -validity 10950 `
    -storepass $m1 -keypass $m1 `
    -dname 'CN=RSI Home Teacher, OU=Club Informatique, O=Institut Superieur de Technologies, L=Ouagadougou, C=BF'
if ($LASTEXITCODE -ne 0) { throw 'keytool a échoué.' }

$chemin = $cle -replace '\\', '/'
@"
# Signature de l'application Android RSI Home Teacher. Fichier local, jamais versionné.
storeFile=$chemin
storePassword=$m1
keyAlias=$alias
keyPassword=$m1
"@ | Set-Content -Path (Join-Path $web 'android\key.properties') -Encoding ascii

Write-Host ''
Write-Host "Clé créée : $cle" -ForegroundColor Green
Write-Host 'À FAIRE MAINTENANT :'
Write-Host "  1. Enregistrer le mot de passe dans le gestionnaire de mots de passe (« Home Teacher : clé Android »)."
Write-Host "  2. Copier $cle sur une clé USB ou un stockage sûr : sans elle, plus aucune mise à jour possible."
Write-Host '  3. Construire l''application : powershell -ExecutionPolicy Bypass -File deploiement\android\construire-apk.ps1'
