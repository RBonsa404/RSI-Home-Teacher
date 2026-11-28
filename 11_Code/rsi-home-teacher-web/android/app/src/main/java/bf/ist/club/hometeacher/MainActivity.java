package bf.ist.club.hometeacher;

import android.webkit.CookieManager;

import com.getcapacitor.BridgeActivity;

/**
 * Activité principale de RSI Home Teacher.
 * Le WebView n'écrit ses cookies sur le disque que périodiquement : sans écriture explicite, une fermeture
 * de l'application peu après la connexion ferait perdre le cookie de session (reconnexion demandée).
 */
public class MainActivity extends BridgeActivity {

    @Override
    public void onPause() {
        CookieManager.getInstance().flush();
        super.onPause();
    }

    @Override
    public void onStop() {
        CookieManager.getInstance().flush();
        super.onStop();
    }
}
