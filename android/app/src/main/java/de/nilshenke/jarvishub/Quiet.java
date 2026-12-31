package de.nilshenke.jarvishub;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;

import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;

/**
 * The app updates itself without a question. Android 12 and newer allow that to an app that updates itself (USER_ACTION_NOT_REQUIRED);
 * the signature must be the same, which Android checks. If Android asks all the same, the bar with "Installieren" comes back.
 */
final class Quiet {
    private Quiet() { }
    private static final String PREFS = "update", ASKED = "asked";

    static boolean may(int sdk, boolean canInstall, int asked, int code, String sha) {
        return sdk >= 31 && canInstall && asked != code && sha != null && sha.matches("[0-9a-fA-F]{64}");
    }
    static int asked(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getInt(ASKED, 0); }
    static void giveUp(Context c, int code) { c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putInt(ASKED, code).commit(); }

    /** Hands the checked file to Android, which closes the app, replaces it and keeps all its data. */
    static void install(Context c, File apk, int code) throws Exception {
        PackageInstaller pi = c.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(c.getPackageName());
        p.setSize(apk.length());
        if (android.os.Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(p);
        PackageInstaller.Session s = pi.openSession(id);
        try {
            try (InputStream in = new FileInputStream(apk); OutputStream out = s.openWrite("app", 0, apk.length())) {
                byte[] buf = new byte[64 * 1024];
                for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
                s.fsync(out);
            }
            Intent done = new Intent(c, Done.class).putExtra("code", code);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);   // Android writes the result into it
            s.commit(PendingIntent.getBroadcast(c, id, done, flags).getIntentSender());
        } catch (Exception e) { s.abandon(); throw e; }
        finally { s.close(); }
    }

    public static final class Done extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) {
            int status = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            if (status == PackageInstaller.STATUS_SUCCESS) return;
            giveUp(c, i.getIntExtra("code", 0));
            try { c.getPackageManager().getPackageInstaller().abandonSession(i.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1)); } catch (Exception ignored) { }
        }
    }
}
