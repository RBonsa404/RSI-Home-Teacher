package bf.ist.club.hometeacher.commun;

import java.security.SecureRandom;
import java.util.UUID;

/** Identifiants UUID version 7 : triables dans le temps, générés par l'application. */
public final class Ids {

    private static final SecureRandom ALEA = new SecureRandom();

    private Ids() {
    }

    public static UUID nouveau() {
        long ms = System.currentTimeMillis();
        long hauts = (ms << 16) | 0x7000L | (ALEA.nextInt() & 0x0FFFL);
        long bas = (ALEA.nextLong() & 0x3FFFFFFFFFFFFFFFL) | 0x8000000000000000L;
        return new UUID(hauts, bas);
    }
}
