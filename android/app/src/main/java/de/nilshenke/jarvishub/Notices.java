package de.nilshenke.jarvishub;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;

/**
 * Messages of the app, without any cloud: the page prepares what is due in the next days (reminders, kick-offs, weather), this phone keeps the
 * list and shows each one at its time – also when the app is closed and after a restart.
 */
public final class Notices {
    private Notices() { }
    static final int MAX = 60;

    private static SharedPreferences box(Context c) { return c.getSharedPreferences("notices", Context.MODE_PRIVATE); }

    /** Only well-formed entries: { id, at (ms), title, body, go: "#/…", lat?, lon? } in the future, soonest first. */
    static JSONArray clean(JSONArray in, long now) {
        java.util.List<JSONObject> l = new java.util.ArrayList<>();
        for (int i = 0; in != null && i < Math.min(300, in.length()); i++) {
            JSONObject o = in.optJSONObject(i);
            if (o == null || o.optString("id").isEmpty() || o.optString("title").isEmpty() || o.optLong("at") <= now || o.optLong("at") > now + 60L * 86_400_000L) continue;
            try {
                String go = o.optString("go");
                JSONObject x = new JSONObject().put("id", cut(o.optString("id"), 40)).put("at", o.optLong("at")).put("title", cut(o.optString("title"), 90)).put("body", cut(o.optString("body"), 240)).put("go", go.matches("#/[\\w/?=&%.-]{0,120}") ? go : "#/");
                double la = o.optDouble("lat", 999), lo = o.optDouble("lon", 999);
                if (Math.abs(la) <= 90 && Math.abs(lo) <= 180) x.put("lat", la).put("lon", lo);
                l.add(x);
            } catch (Exception ignored) { /* not one of ours */ }
        }
        l.sort((a, b) -> Long.compare(a.optLong("at"), b.optLong("at")));
        return new JSONArray(l.subList(0, Math.min(MAX, l.size())));
    }
    private static String cut(String s, int n) { return s.length() > n ? s.substring(0, n) : s; }

    static synchronized int set(Context c, JSONArray list) {
        JSONArray l = clean(list, System.currentTimeMillis());
        box(c).edit().putString("list", l.toString()).apply();
        next(c);
        return l.length();
    }
    private static JSONArray list(Context c) { try { return new JSONArray(box(c).getString("list", "[]")); } catch (Exception e) { return new JSONArray(); } }

    /** One alarm at a time: for the soonest entry. */
    private static void next(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent p = PendingIntent.getBroadcast(c, 32, new Intent(c, Due.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(p);
        JSONArray l = list(c);
        if (l.length() > 0) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, l.optJSONObject(0).optLong("at"), p);
    }

    static void show(Context c, String id, String title, String body, String go) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel("notices", "Hinweise", NotificationManager.IMPORTANCE_HIGH));
        Intent open = new Intent(c, MainActivity.class).putExtra("go", go).setData(Uri.parse("notice:" + Uri.encode(id))).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        m.notify(id, 33, new Notification.Builder(c, "notices").setSmallIcon(R.drawable.ic_launcher_monochrome).setContentTitle(title).setContentText(body).setStyle(new Notification.BigTextStyle().bigText(body)).setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(c, 33, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
    }

    /** Today's weather in one line, fetched when the message is due (Open-Meteo, free, no key). */
    private static String weather(double lat, double lon) throws Exception {
        HttpURLConnection h = (HttpURLConnection) new URL(String.format(Locale.ROOT, "https://api.open-meteo.com/v1/forecast?latitude=%.3f&longitude=%.3f&current=temperature_2m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1", lat, lon)).openConnection();
        h.setConnectTimeout(5000); h.setReadTimeout(5000);
        StringBuilder s = new StringBuilder();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(h.getInputStream(), "UTF-8"))) { for (String x; (x = r.readLine()) != null; ) s.append(x); }
        return line(new JSONObject(s.toString()));
    }
    static String line(JSONObject f) {
        JSONObject d = f.optJSONObject("daily"), n = f.optJSONObject("current");
        long hi = Math.round(d.optJSONArray("temperature_2m_max").optDouble(0)), lo = Math.round(d.optJSONArray("temperature_2m_min").optDouble(0)), rain = Math.round(d.optJSONArray("precipitation_probability_max").optDouble(0, 0));
        return "Jetzt " + Math.round(n.optDouble("temperature_2m")) + " °C, heute " + lo + " bis " + hi + " °C. " + (rain >= 60 ? "Regen " + rain + " % – Schirm einpacken." : rain >= 20 ? "Regen " + rain + " %." : "Kaum Regen.");
    }

    public static final class Due extends BroadcastReceiver {
        @Override public void onReceive(Context context, Intent i) {
            Context c = context.getApplicationContext();
            PendingResult r = goAsync();
            new Thread(() -> {
                try {
                    long now = System.currentTimeMillis();
                    JSONArray l = list(c), rest = new JSONArray();
                    for (int k = 0; k < l.length(); k++) {
                        JSONObject o = l.optJSONObject(k);
                        if (o.optLong("at") > now + 20_000) { rest.put(o); continue; }
                        if (now - o.optLong("at") > 3 * 3_600_000L) continue;          // the phone was off: too late to be of use
                        String body = o.optString("body");
                        if (o.has("lat")) try { body = weather(o.optDouble("lat"), o.optDouble("lon")); } catch (Exception e) { body = "Tippen für das Wetter."; }
                        show(c, o.optString("id"), o.optString("title"), body, o.optString("go"));
                    }
                    box(c).edit().putString("list", rest.toString()).commit();
                    next(c);
                } catch (Exception ignored) { /* nothing to show */ }
                r.finish();
            }, "notice").start();
        }
    }
    /** Alarms are lost when the phone restarts or the app is updated. */
    public static final class Again extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) { next(c.getApplicationContext()); Reach.begin(c.getApplicationContext()); }
    }
}
