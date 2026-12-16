package fr.tempo.perso;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.UiModeManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import androidx.car.app.connection.CarConnection;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.app.Person;
import androidx.core.app.RemoteInput;

import java.util.HashMap;
import java.util.Map;

/**
 * Lit les notifications de Tempo (celles du site, affichées par Chrome ou par l'appli installée)
 * et les republie comme des messages, la seule forme qu'Android Auto lit à voix haute.
 * En voiture, on répond à la voix : « fait », « reporte » ou « Waze ».
 */
public class RelayService extends NotificationListenerService {
    static final String CHANNEL = "tempo_auto";
    static final String KEY_REPLY = "reply";
    static final String PREFS = "tempo_auto";

    /** Notification d'origine (clé Android) -> ses boutons, pour les déclencher depuis la voiture. */
    static final Map<Integer, Notification.Action[]> ACTIONS = new HashMap<>();
    static final Map<String, Integer> IDS = new HashMap<>();

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, MODE_PRIVATE); }

    /** Type de connexion à la voiture, tenu à jour par Android Auto (CarConnection). */
    static volatile int carType = CarConnection.CONNECTION_TYPE_NOT_CONNECTED;
    private androidx.lifecycle.Observer<Integer> carObs;

    @Override
    public void onListenerConnected() {
        carObs = t -> carType = t == null ? CarConnection.CONNECTION_TYPE_NOT_CONNECTED : t;
        new CarConnection(this).getType().observeForever(carObs);
    }

    static boolean inCar(Context c) {
        if (carType == CarConnection.CONNECTION_TYPE_PROJECTION || carType == CarConnection.CONNECTION_TYPE_NATIVE) return true;
        UiModeManager ui = (UiModeManager) c.getSystemService(UI_MODE_SERVICE);
        return ui != null && ui.getCurrentModeType() == Configuration.UI_MODE_TYPE_CAR;
    }

    static void ensureChannel(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm.getNotificationChannel(CHANNEL) == null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Rappels en voiture", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Les rappels Tempo lus par Android Auto");
            nm.createNotificationChannel(ch);
        }
    }

    private String label(String pkg) {
        try {
            PackageManager pm = getPackageManager();
            return String.valueOf(pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)));
        } catch (Exception e) { return ""; }
    }

    private static String str(Bundle ex, String k) { CharSequence s = ex.getCharSequence(k); return s == null ? "" : s.toString(); }

    /** Une notification de Tempo : appli installée nommée « Tempo… », ou navigateur qui affiche l'adresse du site. */
    private boolean isTempo(StatusBarNotification sbn, Bundle ex) {
        String pkg = sbn.getPackageName();
        if (pkg.equals(getPackageName())) return false;
        String host = prefs(this).getString("host", "").trim().toLowerCase();
        String all = (str(ex, Notification.EXTRA_SUB_TEXT) + " " + str(ex, Notification.EXTRA_TEXT) + " " + str(ex, Notification.EXTRA_BIG_TEXT)).toLowerCase();
        boolean browser = pkg.startsWith("com.android.chrome") || pkg.startsWith("com.chrome.") || pkg.startsWith("org.chromium.webapk")
                || pkg.equals("com.sec.android.app.sbrowser") || pkg.equals("com.brave.browser") || pkg.equals("com.microsoft.emmx")
                || pkg.equals("org.mozilla.firefox");
        if (!browser) return false;
        if (label(pkg).toLowerCase().startsWith("tempo")) return true;
        return !host.isEmpty() && all.contains(host);
    }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        Notification n = sbn.getNotification();
        Bundle ex = n.extras;
        if (!isTempo(sbn, ex)) return;
        String title = str(ex, Notification.EXTRA_TITLE).trim();
        String body = str(ex, Notification.EXTRA_BIG_TEXT).trim();
        if (body.isEmpty()) body = str(ex, Notification.EXTRA_TEXT).trim();
        if (title.isEmpty() || title.endsWith(": faite") || title.endsWith(" : faite")) return; // confirmations silencieuses
        SharedPreferences p = prefs(this);
        if (p.getBoolean("carOnly", true) && !inCar(this)) return;
        post(this, sbn.getKey(), title, body, n.actions);
    }

    @Override
    public void onNotificationRemoved(StatusBarNotification sbn) {
        Integer id = IDS.remove(sbn.getKey());
        if (id != null) { NotificationManagerCompat.from(this).cancel(id); ACTIONS.remove(id); }
    }

    /** Publie le rappel comme un message de « Tempo », avec Répondre et Marquer comme lu (exigés par Android Auto). */
    static void post(Context c, String key, String title, String body, Notification.Action[] actions) {
        ensureChannel(c);
        int id = key.hashCode() & 0x7fffffff;
        IDS.put(key, id);
        if (actions != null) ACTIONS.put(id, actions);
        Person tempo = new Person.Builder().setName("Tempo").setKey("tempo").build();
        Person me = new Person.Builder().setName("Moi").setKey("me").build();
        String text = body.isEmpty() ? title : title + ". " + body.replace('\n', ' ');
        NotificationCompat.MessagingStyle style = new NotificationCompat.MessagingStyle(me)
                .setConversationTitle("Tempo")
                .addMessage(text, System.currentTimeMillis(), tempo);

        Intent ri = new Intent(c, ActionReceiver.class).setAction(ActionReceiver.REPLY).putExtra("id", id);
        PendingIntent rpi = PendingIntent.getBroadcast(c, id, ri, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE);
        RemoteInput input = new RemoteInput.Builder(KEY_REPLY).setLabel("Dis « fait », « reporte » ou « Waze »")
                .setChoices(new CharSequence[]{"Fait", "Reporte", "Waze"}).build();
        NotificationCompat.Action reply = new NotificationCompat.Action.Builder(R.drawable.ic_stat, "Répondre", rpi)
                .addRemoteInput(input).setSemanticAction(NotificationCompat.Action.SEMANTIC_ACTION_REPLY)
                .setShowsUserInterface(false).build();

        Intent mi = new Intent(c, ActionReceiver.class).setAction(ActionReceiver.READ).putExtra("id", id);
        PendingIntent mpi = PendingIntent.getBroadcast(c, id + 1, mi, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Action read = new NotificationCompat.Action.Builder(R.drawable.ic_stat, "Lu", mpi)
                .setSemanticAction(NotificationCompat.Action.SEMANTIC_ACTION_MARK_AS_READ)
                .setShowsUserInterface(false).build();

        Notification out = new NotificationCompat.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat)
                .setStyle(style)
                .setCategory(NotificationCompat.CATEGORY_MESSAGE)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setLocalOnly(true) // la montre reçoit déjà la notification d'origine
                .setAutoCancel(true)
                .addAction(reply)
                .addInvisibleAction(read)
                .build();
        try { NotificationManagerCompat.from(c).notify(id, out); } catch (SecurityException ignored) { }
    }
}
