// Produit les images sources de l'application Android à partir du logo (public/img/icone.svg) :
// icône complète, avant-plan et fond de l'icône adaptative, écran de démarrage clair et sombre.
// Ensuite : npx capacitor-assets generate --android (voir construire-apk.ps1).
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const racine = path.join(__dirname, '..', '..');
const sortie = path.join(racine, 'assets');
fs.mkdirSync(sortie, { recursive: true });

const logo = fs.readFileSync(path.join(racine, 'public', 'img', 'icone.svg'), 'utf8');
// Le dessin seul (maison, livre, antenne), sans le carré de fond : pour l'avant-plan et le démarrage.
const dessin = logo.match(/<g transform="translate\(0,12\)">[\s\S]*?<\/g>\s*<\/svg>/)[0].replace(/<\/svg>$/, '');
const seul = (taille, echelle) => `<svg xmlns="http://www.w3.org/2000/svg" width="${taille}" height="${taille}" viewBox="0 0 512 512">
  <g transform="translate(${256 - 256 * echelle},${256 - 256 * echelle}) scale(${echelle})">${dessin}</g></svg>`;
const fond = (l, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${h}"><defs><linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#132a57"/><stop offset="1" stop-color="#0b1e3f"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#f)"/></svg>`;

(async () => {
  await sharp(Buffer.from(logo)).resize(1024, 1024).png().toFile(path.join(sortie, 'icon-only.png'));
  // Zone sûre de l'icône adaptative : 66 % du carré, le dessin y tient à 60 %.
  await sharp(Buffer.from(seul(1024, 0.6))).png().toFile(path.join(sortie, 'icon-foreground.png'));
  await sharp(Buffer.from(fond(1024, 1024))).png().toFile(path.join(sortie, 'icon-background.png'));
  const ecran = await sharp(Buffer.from(fond(2732, 2732)))
    .composite([{ input: await sharp(Buffer.from(seul(900, 0.9))).png().toBuffer(), gravity: 'center' }])
    .png().toBuffer();
  fs.writeFileSync(path.join(sortie, 'splash.png'), ecran);
  fs.writeFileSync(path.join(sortie, 'splash-dark.png'), ecran);
  console.log('Images sources prêtes dans assets/');
})();
