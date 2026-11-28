import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';

/** Vrai dans l'application Android, faux dans un navigateur. */
export const estApplication = () => Capacitor.isNativePlatform();

/** Adresse de téléchargement de l'application Android, servie par o2switch. */
export const LIEN_APK = '/telechargement/RSI-Home-Teacher.apk';

/**
 * Réglages propres à l'application Android : bouton retour du téléphone (page précédente, ou sortie depuis
 * l'écran d'accueil), barre d'état aux couleurs de la charte, masquage de l'écran de démarrage.
 * Sans effet dans un navigateur ; les modules natifs ne sont chargés que dans l'application.
 */
export async function demarrerMobile(router: Router): Promise<void> {
  if (!estApplication()) return;
  const [{ App }, { StatusBar, Style }, { SplashScreen }] = await Promise.all([
    import('@capacitor/app'), import('@capacitor/status-bar'), import('@capacitor/splash-screen'),
  ]);
  // Liens vers d'autres sites (Club, réseaux sociaux, WhatsApp) : ouverts dans le navigateur du téléphone.
  // Une navigation vers un autre domaine est confiée par Capacitor au système ; target="_blank" n'ouvrirait rien.
  document.addEventListener('click', e => {
    const a = (e.target as HTMLElement | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!a || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.host !== location.host && /^(https?|mailto|tel):$/.test(url.protocol)) {
      e.preventDefault();
      location.href = url.href;
    }
  }, true);

  const racines = ['/', '/aujourdhui', '/connexion'];
  App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack && !racines.includes(router.url)) history.back();
    else App.exitApp();
  });
  // Barre d'état : icônes sombres sur le thème clair, claires sur le thème sombre ; suit le bouton de thème.
  const barre = async () => {
    const sombre = document.documentElement.dataset['theme'] === 'dark';
    try {
      await StatusBar.setStyle({ style: sombre ? Style.Dark : Style.Light });
      await StatusBar.setBackgroundColor({ color: sombre ? '#070E1F' : '#F5F7FB' });
    } catch { /* barre d'état non pilotable sur cet appareil (Android 15 et plus : couleur gérée par le système) */ }
  };
  await barre();
  new MutationObserver(barre).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  await SplashScreen.hide();
}
