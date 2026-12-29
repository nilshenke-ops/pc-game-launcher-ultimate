package de.nilshenke.jarvishub;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.widget.Toast;

/** Behind an icon on the home screen: sends the wake signal and is gone again – without opening the app. Only reachable from this app's own shortcuts. */
public class WakeActivity extends Activity {
    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        Intent i = getIntent();
        String name = i.getStringExtra("name"), macs = i.getStringExtra("macs"), addrs = i.getStringExtra("addrs");
        int port = i.getIntExtra("port", 9), count = i.getIntExtra("count", 5);
        Context app = getApplicationContext();
        if (macs != null) new Thread(() -> {
            String error = null;
            String[] m = macs.split(","), a = (addrs == null ? "" : addrs).split(",", -1);
            for (int k = 0; k < m.length; k++) { String e = Lan.wake(app, m[k], k < a.length ? a[k] : "", port, count); if (e != null) error = e; }
            String text = error == null ? "Startsignal gesendet: " + name : "no-wifi".equals(error) ? "Dafür muss das Handy im WLAN zu Hause sein." : "Das Startsignal konnte nicht gesendet werden.";
            new Handler(Looper.getMainLooper()).post(() -> Toast.makeText(app, text, Toast.LENGTH_SHORT).show());
        }, "wake").start();
        finish();
    }
}
