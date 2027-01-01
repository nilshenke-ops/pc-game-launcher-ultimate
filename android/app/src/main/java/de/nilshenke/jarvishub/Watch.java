package de.nilshenke.jarvishub;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Looks every now and then by itself, without the PC and without our cloud: is a saved device at home on now, and did a game of the wish list fall to
 * the wanted price (Steam's public price, no account). Android decides the exact moment (about every 15 minutes, less often while the phone sleeps).
 */
public class Watch extends JobService {
    private static final int JOB = 4712;
    private static SharedPreferences box(Context c) { return c.getSharedPreferences("watch", Context.MODE_PRIVATE); }

    /** pc = tell me when a device comes on; deals = [{ app, name, max (cents) }]. */
    static void set(Context c, boolean pc, JSONArray deals, String country) {
        box(c).edit().putBoolean("pc", pc).putString("deals", clean(deals).toString()).putString("cc", country != null && country.matches("[a-z]{2}") ? country : "de").apply();
        JobScheduler js = c.getSystemService(JobScheduler.class);
        if (!pc && clean(deals).length() == 0) { js.cancel(JOB); return; }
        js.schedule(new JobInfo.Builder(JOB, new ComponentName(c, Watch.class)).setPeriodic(15 * 60_000L).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).build());
    }
    static JSONArray clean(JSONArray in) {
        JSONArray out = new JSONArray();
        for (int i = 0; in != null && i < in.length() && out.length() < 30; i++) {
            JSONObject o = in.optJSONObject(i);
            if (o == null || o.optInt("app") <= 0 || o.optInt("max") <= 0 || o.optString("name").isEmpty()) continue;
            try { out.put(new JSONObject().put("app", o.optInt("app")).put("max", o.optInt("max")).put("name", o.optString("name").substring(0, Math.min(80, o.optString("name").length())))); } catch (Exception ignored) { /* not one of ours */ }
        }
        return out;
    }
    /** A message only when it changes from off (or unknown for over an hour) to on, never at the first look. */
    static boolean cameOn(boolean known, boolean was, boolean is) { return known && !was && is; }
    /** The price now, or -1. */
    static int price(JSONObject answer, int app) {
        JSONObject a = answer.optJSONObject(String.valueOf(app)), d = a == null ? null : a.optJSONObject("data"), p = d == null ? null : d.optJSONObject("price_overview");
        return p == null ? -1 : p.optInt("final", -1);
    }

    @Override public boolean onStartJob(JobParameters p) {
        Context c = getApplicationContext();
        new Thread(() -> { try { look(c); } catch (Exception ignored) { /* the next time */ } jobFinished(p, false); }, "watch").start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters p) { return false; }

    private static void look(Context c) throws Exception {
        SharedPreferences b = box(c);
        SharedPreferences.Editor e = b.edit();
        if (b.getBoolean("pc", false) && !Lan.homeNetworks((android.net.ConnectivityManager) c.getSystemService(CONNECTIVITY_SERVICE)).isEmpty()) {
            JSONArray l = Widgets.devices(c);
            boolean any = false;
            boolean[] on = new boolean[l.length()];
            for (int i = 0; i < Math.min(12, l.length()); i++) { String ip = l.optJSONObject(i).optString("ip"); on[i] = !ip.isEmpty() && Lan.ping(c, ip, new int[]{445, 135, 3389, 47800, 22, 80, 443}) >= 0; any |= on[i]; }
            // Nothing answers at all: probably another Wi-Fi than at home – then "off" would be a guess.
            if (any) for (int i = 0; i < Math.min(12, l.length()); i++) {
                JSONObject d = l.optJSONObject(i);
                String id = "on" + d.optString("id");
                if (cameOn(b.contains(id), b.getBoolean(id, false), on[i])) Notices.show(c, id, d.optString("name") + " ist an", "Tippen, um ihn zu steuern.", "#/control");
                e.putBoolean(id, on[i]);
            } else for (int i = 0; i < Math.min(12, l.length()); i++) if (b.contains("on" + l.optJSONObject(i).optString("id"))) e.putBoolean("on" + l.optJSONObject(i).optString("id"), false);
        }
        // Prices change once a day: every six hours is plenty and kind to Steam.
        long now = System.currentTimeMillis();
        JSONArray deals = new JSONArray(b.getString("deals", "[]"));
        if (deals.length() > 0 && now - b.getLong("dealsAt", 0) > 6 * 3_600_000L) {
            for (int i = 0; i < deals.length(); i++) {
                JSONObject d = deals.optJSONObject(i);
                int app = d.optInt("app"), cents = -1;
                try { cents = price(get("https://store.steampowered.com/api/appdetails?appids=" + app + "&cc=" + b.getString("cc", "de") + "&filters=price_overview"), app); } catch (Exception ignored) { /* this one later */ }
                if (cents < 0) continue;
                boolean low = cents <= d.optInt("max");
                // Once per offer: told again only after the price was up again or fell further.
                if (low && cents < b.getInt("told" + app, Integer.MAX_VALUE)) { Notices.show(c, "deal" + app, d.optString("name") + " ist im Angebot", String.format(java.util.Locale.GERMANY, "Jetzt %.2f € bei Steam. Dein Zielpreis war %.2f €.", cents / 100.0, d.optInt("max") / 100.0), "#/deals"); e.putInt("told" + app, cents); }
                else if (!low) e.remove("told" + app);
                Thread.sleep(700);
            }
            e.putLong("dealsAt", now);
        }
        e.commit();
    }
    private static JSONObject get(String url) throws Exception {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        h.setConnectTimeout(8000); h.setReadTimeout(8000);
        StringBuilder s = new StringBuilder();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(h.getInputStream(), "UTF-8"))) { for (String x; (x = r.readLine()) != null && s.length() < 200_000; ) s.append(x); }
        return new JSONObject(s.toString());
    }
}
