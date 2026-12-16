package fr.tempo.perso;

import android.Manifest;
import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextView;

/** Écran de réglage : adresse de Tempo perso, accès aux notifications, essai. */
public class MainActivity extends Activity {
    private TextView status;

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

    private TextView text(LinearLayout box, String s, int size, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s); t.setTextSize(size); t.setPadding(0, dp(8), 0, dp(4));
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        box.addView(t); return t;
    }

    private Button button(LinearLayout box, String s, Runnable r) {
        Button b = new Button(this); b.setText(s); b.setAllCaps(false); b.setOnClickListener(v -> r.run());
        box.addView(b, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        return b;
    }

    private boolean listenerOn() {
        String on = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
        return on != null && on.contains(new ComponentName(this, RelayService.class).flattenToString());
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        SharedPreferences p = RelayService.prefs(this);
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(20), dp(24), dp(20), dp(24));
        ScrollView sv = new ScrollView(this); sv.addView(box); setContentView(sv);

        text(box, "Tempo Auto", 26, true);
        text(box, "Tes rappels Tempo lus à voix haute dans Android Auto. Réponds « fait », « reporte » ou « Waze ».", 15, false);

        text(box, "Adresse de Tempo perso", 16, true);
        EditText host = new EditText(this);
        host.setHint("tempo-perso.ton-compte.workers.dev");
        host.setInputType(InputType.TYPE_TEXT_VARIATION_URI);
        host.setText(p.getString("host", ""));
        host.addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence s, int a, int c, int d) { }
            public void onTextChanged(CharSequence s, int a, int c, int d) { }
            public void afterTextChanged(Editable s) {
                String h = s.toString().trim().replaceFirst("^https?://", "").replaceAll("/.*$", "");
                p.edit().putString("host", h).apply();
            }
        });
        box.addView(host);

        status = text(box, "", 15, false);
        button(box, "1. Autoriser l’accès aux notifications", () -> startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)));
        button(box, "2. Autoriser les notifications de Tempo Auto", () -> {
            if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
            else startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
        });

        Switch car = new Switch(this);
        car.setText("Seulement quand Android Auto est branché");
        car.setChecked(p.getBoolean("carOnly", true));
        car.setOnCheckedChangeListener((v, on) -> p.edit().putBoolean("carOnly", on).apply());
        car.setPadding(0, dp(12), 0, dp(12));
        box.addView(car);

        button(box, "Envoyer un rappel d’essai", () -> RelayService.post(this, "essai-" + System.currentTimeMillis(),
                "Dentiste à 15:00", "Dans 30 min, jusqu’à 15:30. 12 rue des Lilas, Lyon", null));
        button(box, "Ouvrir Tempo perso", () -> {
            String h = p.getString("host", "");
            if (!h.isEmpty()) startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://" + h + "/app/")));
        });

        text(box, "Dans Android Auto", 16, true);
        text(box, "Cette appli n’étant pas installée depuis le Play Store, active une fois dans Android Auto : Réglages > touche 10 fois « Version » pour le mode développeur > menu ⋮ > Paramètres pour les développeurs > « Sources inconnues ». Ensuite, dans Android Auto > Notifications, laisse « Afficher les notifications de messages » activé.", 14, false);
    }

    @Override
    protected void onResume() {
        super.onResume();
        boolean post = Build.VERSION.SDK_INT < 33 || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
        status.setText((listenerOn() ? "✓ Accès aux notifications activé" : "✗ Accès aux notifications à activer")
                + "\n" + (post ? "✓ Notifications de Tempo Auto autorisées" : "✗ Notifications de Tempo Auto à autoriser"));
    }
}
