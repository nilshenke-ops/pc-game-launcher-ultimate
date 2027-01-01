package de.nilshenke.jarvishub;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

/** While a friend call runs: a notice, and Android leaves the microphone on when the screen is off or another app is open. */
public class CallService extends Service {
    static volatile boolean on;

    static void set(Context c, boolean run, String name) {
        Intent i = new Intent(c, CallService.class).putExtra("name", name);
        try { if (run) c.startForegroundService(i); else c.stopService(i); } catch (Exception ignored) { /* the call goes on without it */ }
    }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        NotificationManager m = getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel("call", "Anrufe", NotificationManager.IMPORTANCE_LOW));
        String name = i == null ? "" : i.getStringExtra("name");
        Notification n = new Notification.Builder(this, "call").setSmallIcon(R.drawable.ic_launcher_monochrome).setContentTitle("Anruf läuft")
                .setContentText(name == null || name.isEmpty() ? "Tippen, um zurückzukehren" : "Mit " + name + " – tippen, um zurückzukehren").setOngoing(true).setCategory(Notification.CATEGORY_CALL)
                .setContentIntent(PendingIntent.getActivity(this, 31, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE)).build();
        try {
            if (Build.VERSION.SDK_INT >= 30) startForeground(31, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE); else startForeground(31, n);
            on = true;
        } catch (Exception e) { stopSelf(); }
        return START_NOT_STICKY;
    }
    /** The app was swiped away: the page with the call is gone, so the notice goes too. */
    @Override public void onTaskRemoved(Intent i) { stopSelf(); }
    @Override public void onDestroy() { on = false; super.onDestroy(); }
    @Override public IBinder onBind(Intent i) { return null; }
}
