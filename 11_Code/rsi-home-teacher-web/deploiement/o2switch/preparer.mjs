// Prépare le site construit pour o2switch (Apache) : .htaccess (HTTPS, routes Angular, en-têtes de sécurité, cache)
// puis archive prête à déposer dans le dossier du sous-domaine hometeacher.ist-club.bf.
// Usage : npm run build:o2switch
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const API = 'https://api-hometeacher.ist-club.bf';

const ici = dirname(fileURLToPath(import.meta.url));
const site = join(ici, '..', '..', 'dist', 'rsi-home-teacher-web', 'browser');
const sortie = resolve(ici, '..', '..', '..', '..', '12_Deploiement', 'hometeacher.ist-club.bf');

// Application Android signée (produite par deploiement/android/construire-apk.ps1) : servie en téléchargement.
const apk = resolve(ici, '..', '..', '..', '..', '12_Deploiement', 'android', 'RSI-Home-Teacher.apk');

const accueil = join(site, 'index.html');
if (!existsSync(accueil)) throw new Error('index.html absent : lancer la construction avant ce script');
const html = readFileSync(accueil, 'utf8');
if (!/main-[A-Z0-9]+\.js/.test(html)) throw new Error('construction de production attendue (fichiers avec empreinte)');

// Empreintes des scripts en ligne (thème au chargement) : seuls scripts en ligne autorisés.
const empreintes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map(m => `'sha256-${createHash('sha256').update(m[1], 'utf8').digest('base64')}'`);

const csp = [
  "default-src 'self'",
  `script-src 'self' ${empreintes.join(' ')}`.trim(),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${API}`,
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const htaccess = `# RSI Home Teacher sur o2switch (Apache). Fichier produit par deploiement/o2switch/preparer.mjs.
Options -Indexes
DirectoryIndex index.html
AddDefaultCharset utf-8
AddType application/manifest+json .webmanifest
AddType text/calendar .ics
AddType font/woff2 .woff2
AddType application/vnd.android.package-archive .apk

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Certificats (AutoSSL) et outils de l'hébergeur : jamais redirigés.
  RewriteRule ^\\.well-known/ - [L]
  RewriteRule ^(cpanel|webmail)(/|$) - [L]

  # HTTPS obligatoire.
  RewriteCond %{HTTPS} !=on
  RewriteCond %{HTTP:X-Forwarded-Proto} !=https
  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]

  # Routes de l'application : tout ce qui n'est pas un fichier existant est servi par index.html.
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]
  RewriteRule ^ index.html [L]
</IfModule>

<IfModule mod_headers.c>
  Header always set Content-Security-Policy "${csp}"
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()"
  Header always set X-Frame-Options "DENY"

  # Fichiers avec empreinte : cache d'un an. Page d'entrée et manifeste : toujours revalidés.
  <FilesMatch "\\.(js|css|woff2)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\\.(png|svg|ico)$">
    Header set Cache-Control "public, max-age=604800"
  </FilesMatch>
  <FilesMatch "(index\\.html|\\.webmanifest)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
  <FilesMatch "\\.apk$">
    Header set Cache-Control "no-cache"
    Header set Content-Disposition "attachment"
  </FilesMatch>
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml application/manifest+json
</IfModule>
`;
writeFileSync(join(site, '.htaccess'), htaccess, 'utf8');

// Application mobile pas encore proposée : définir AVEC_APK=1 pour la publier avec le site.
if (process.env.AVEC_APK && existsSync(apk)) {
  mkdirSync(join(site, 'telechargement'), { recursive: true });
  copyFileSync(apk, join(site, 'telechargement', 'RSI-Home-Teacher.apk'));
  console.log('Application Android incluse : /telechargement/RSI-Home-Teacher.apk');
} else if (process.env.AVEC_APK) {
  console.warn('Application Android absente (12_Deploiement/android/RSI-Home-Teacher.apk) : le lien de téléchargement renverra une erreur 404.');
}

// Archive du contenu du dossier (pas du dossier lui-même), .htaccess compris.
mkdirSync(sortie, { recursive: true });
const zip = join(sortie, 'site-hometeacher-ist-club.zip');
rmSync(zip, { force: true });
execFileSync(process.platform === 'win32' ? join(process.env.SystemRoot ?? 'C:/Windows', 'System32', 'tar.exe') : 'tar', ['-a', '-c', '-f', zip, '-C', site, ...readdirSync(site)], { stdio: 'inherit' });
console.log(`Site prêt : ${zip}`);
console.log(`Scripts en ligne autorisés : ${empreintes.length}`);
