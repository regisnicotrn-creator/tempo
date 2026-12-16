package fr.tempo.perso;

import android.app.Notification;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;

import androidx.core.app.NotificationManagerCompat;
import androidx.core.app.RemoteInput;

import java.text.Normalizer;

/** Réponse dictée en voiture : déclenche le bouton correspondant de la notification d'origine. */
public class ActionReceiver extends BroadcastReceiver {
    static final String REPLY = "fr.tempo.perso.REPLY";
    static final String READ = "fr.tempo.perso.READ";

    static String norm(CharSequence s) {
        return Normalizer.normalize(String.valueOf(s), Normalizer.Form.NFD).replaceAll("\\p{M}", "").toLowerCase();
    }

    /** Choisit le bouton d'origine qui correspond à ce qui a été dit. */
    static Notification.Action pick(Notification.Action[] actions, String said) {
        if (actions == null) return null;
        String want;
        if (said.contains("waze") || said.contains("y aller") || said.contains("itineraire") || said.contains("route")) want = "waze";
        else if (said.contains("report") || said.contains("plus tard") || said.contains("apres") || said.contains("snooze") || said.contains("later")) want = "later";
        else if (said.contains("fait") || said.contains("fini") || said.contains("termine") || said.contains("ok") || said.contains("done") || said.contains("oui")) want = "done";
        else return null;
        for (Notification.Action a : actions) {
            String t = norm(a.title);
            if (want.equals("waze") && t.contains("waze")) return a;
            if (want.equals("later") && (t.contains("report") || t.contains("plus tard") || t.contains("later") || t.contains("snooze"))) return a;
            if (want.equals("done") && (t.equals("fait") || t.startsWith("fait") || t.equals("done"))) return a;
        }
        return null;
    }

    @Override
    public void onReceive(Context c, Intent i) {
        int id = i.getIntExtra("id", 0);
        if (REPLY.equals(i.getAction())) {
            Bundle r = RemoteInput.getResultsFromIntent(i);
            String said = r == null ? "" : norm(r.getCharSequence(RelayService.KEY_REPLY));
            Notification.Action a = pick(RelayService.ACTIONS.get(id), said);
            if (a != null && a.actionIntent != null) {
                try { a.actionIntent.send(); } catch (Exception ignored) { }
            }
        }
        NotificationManagerCompat.from(c).cancel(id);
        RelayService.ACTIONS.remove(id);
    }
}
