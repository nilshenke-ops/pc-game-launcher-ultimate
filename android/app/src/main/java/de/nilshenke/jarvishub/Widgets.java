package de.nilshenke.jarvishub;

import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.DateFormat;
import java.util.Date;

/**
 * Widgets for the home screen: one device, or a list with up to four. A tap sends the wake signal without opening the app. The page hands the list over
 * whenever it changes ("devices"); the state comes from asking the devices themselves – after a tap a few times, otherwise about every half hour, and
 * the time of the last look is always shown.
 */
public final class Widgets {
    private Widgets() { }
    private static final String WAKE = "de.nilshenke.jarvishub.WAKE", PINNED = "de.nilshenke.jarvishub.PINNED";
    private static SharedPreferences box(Context c) { return c.getSharedPreferences("wake", Context.MODE_PRIVATE); }

    static JSONArray devices(Context c) { try { return new JSONArray(box(c).getString("list", "[]")); } catch (Exception e) { return new JSONArray(); } }
    private static JSONObject find(Context c, String id) {
        JSONArray l = devices(c);
        for (int i = 0; i < l.length(); i++) if (l.optJSONObject(i).optString("id").equals(id)) return l.optJSONObject(i);
        return null;
    }

    /** The list of the account that is signed in in the app – empty when nobody uses it, then the widgets show nothing of the earlier one. */
    static void store(Context c, JSONObject q) {
        JSONArray l = q.optJSONArray("list");
        JSONArray ports = q.optJSONArray("ports");
        String list = l == null ? "[]" : l.toString(), p = ports == null ? "[]" : ports.toString();
        SharedPreferences b = box(c);
        if (list.equals(b.getString("list", "")) && p.equals(b.getString("ports", ""))) return;
        b.edit().putString("list", list).putString("ports", p).putInt("count", Math.max(1, Math.min(20, q.optInt("count", 5)))).apply();
        draw(c);
        look(c, 0, 1);
    }

    /** Asks the launcher to place a widget (it asks the person). device "" = the list. */
    static boolean pin(Context c, String device) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (!m.isRequestPinAppWidgetSupported()) return false;
        PendingIntent done = device.isEmpty() ? null : PendingIntent.getBroadcast(c, 1, new Intent(c, Tap.class).setAction(PINNED).setData(Uri.parse("pin:" + device)), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0));
        return m.requestPinAppWidget(new ComponentName(c, device.isEmpty() ? Many.class : One.class), null, done);
    }
    static void choose(Context c, int widget, String device) { box(c).edit().putString("w" + widget, device).apply(); draw(c); look(c, 0, 1); }

    // ------------------------------------------------------------------ drawing

    private static final int[] ROW = {R.id.row0, R.id.row1, R.id.row2, R.id.row3, R.id.row4}, ART = {R.id.art0, R.id.art1, R.id.art2, R.id.art3, R.id.art4},
            NAME = {R.id.name0, R.id.name1, R.id.name2, R.id.name3, R.id.name4}, STATE = {R.id.state0, R.id.state1, R.id.state2, R.id.state3, R.id.state4}, GO = {R.id.go0, R.id.go1, R.id.go2, R.id.go3, R.id.go4};

    private static int art(String kind, boolean on) {
        switch (kind) {
            case "laptop": return on ? R.drawable.dev_laptop_on : R.drawable.dev_laptop_off;
            case "console": return on ? R.drawable.dev_console_on : R.drawable.dev_console_off;
            case "tv": return on ? R.drawable.dev_tv_on : R.drawable.dev_tv_off;
            case "nas": return on ? R.drawable.dev_nas_on : R.drawable.dev_nas_off;
            default: return on ? R.drawable.dev_pc_on : R.drawable.dev_pc_off;
        }
    }

    private static void row(Context c, RemoteViews v, int i, JSONObject d) {
        String id = d.optString("id");
        SharedPreferences b = box(c);
        long at = b.getLong("at" + id, 0), woke = b.getLong("woke" + id, 0), now = System.currentTimeMillis();
        boolean on = b.getBoolean("on" + id, false) && now - at < 45 * 60_000L;
        String when = at == 0 ? "" : " · " + DateFormat.getTimeInstance(DateFormat.SHORT).format(new Date(at));
        String state = on ? "An" + when : now - woke < 150_000 ? "Wird eingeschaltet …" : d.optString("ip").isEmpty() || at == 0 || now - at > 45 * 60_000L ? "Tippen zum Einschalten" : "Aus" + when;
        v.setViewVisibility(ROW[i], View.VISIBLE);
        v.setImageViewResource(ART[i], art(d.optString("kind"), on));
        v.setTextViewText(NAME[i], d.optString("name"));
        v.setTextViewText(STATE[i], state);
        v.setContentDescription(GO[i], d.optString("name") + " einschalten");
        v.setOnClickPendingIntent(GO[i], PendingIntent.getBroadcast(c, 0, new Intent(c, Tap.class).setAction(WAKE).setData(Uri.parse("wake:" + id)), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }
    private static PendingIntent open(Context c) { return PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class).putExtra("wake", true).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }

    static synchronized void draw(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        JSONArray l = devices(c);
        for (int w : m.getAppWidgetIds(new ComponentName(c, One.class))) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_one);
            JSONObject d = find(c, box(c).getString("w" + w, ""));
            if (d != null) row(c, v, 0, d);
            else { v.setImageViewResource(R.id.art0, R.drawable.dev_pc_off); v.setTextViewText(R.id.name0, "Nexus"); v.setTextViewText(R.id.state0, "Tippen und Gerät wählen"); v.setViewVisibility(R.id.go0, View.GONE); }
            v.setOnClickPendingIntent(R.id.root, d != null ? open(c) : PendingIntent.getActivity(c, w, new Intent(c, WidgetPick.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, w).setData(Uri.parse("widget:" + w)), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
            m.updateAppWidget(w, v);
        }
        for (int w : m.getAppWidgetIds(new ComponentName(c, Many.class))) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_list);
            // As many rows as fit: about 56 dp each.
            int high = m.getAppWidgetOptions(w).getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 180), rows = Math.max(1, Math.min(4, (high - 12) / 52));
            for (int i = 1; i <= 4; i++) if (i <= rows && i <= l.length()) row(c, v, i, l.optJSONObject(i - 1)); else v.setViewVisibility(ROW[i], View.GONE);
            v.setViewVisibility(R.id.empty, l.length() == 0 ? View.VISIBLE : View.GONE);
            v.setOnClickPendingIntent(R.id.root, open(c));
            m.updateAppWidget(w, v);
        }
    }

    // ------------------------------------------------------------------ is it on?

    /** Asks the devices in delay seconds; more = how many further looks follow. */
    static void look(Context c, int delay, int more) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m.getAppWidgetIds(new ComponentName(c, One.class)).length + m.getAppWidgetIds(new ComponentName(c, Many.class)).length == 0) return;
        android.os.PersistableBundle x = new android.os.PersistableBundle();
        x.putInt("more", more);
        c.getSystemService(JobScheduler.class).schedule(new JobInfo.Builder(4711, new ComponentName(c, Look.class)).setMinimumLatency(delay * 1000L).setOverrideDeadline(delay * 1000L + 5000).setExtras(x).build());
    }

    public static class Look extends JobService {
        @Override public boolean onStartJob(JobParameters p) {
            new Thread(() -> {
                Context c = getApplicationContext();
                try {
                    JSONArray l = devices(c), q = new JSONArray(box(c).getString("ports", "[]"));
                    int[] ports = new int[Math.min(8, q.length())];
                    for (int i = 0; i < ports.length; i++) ports[i] = q.optInt(i, 445);
                    SharedPreferences.Editor e = box(c).edit();
                    for (int i = 0; i < Math.min(12, l.length()); i++) {
                        JSONObject d = l.optJSONObject(i);
                        if (d.optString("ip").isEmpty()) continue;
                        String id = d.optString("id");
                        boolean on = Lan.ping(c, d.optString("ip"), ports) >= 0;
                        // Still off shortly after the tap: the signal may have been lost – once more.
                        if (!on && System.currentTimeMillis() - box(c).getLong("woke" + id, 0) < 100_000) Lan.wake(c, d.optString("mac"), d.optString("addr"), d.optInt("port", 9), box(c).getInt("count", 5));
                        e.putBoolean("on" + d.optString("id"), on).putLong("at" + d.optString("id"), System.currentTimeMillis());
                    }
                    e.commit();
                } catch (Exception ignored) { /* the next look */ }
                draw(c);
                int more = p.getExtras().getInt("more", 0);
                jobFinished(p, false);
                if (more > 1) look(c, 35, more - 1);
            }, "widget-look").start();
            return true;
        }
        @Override public boolean onStopJob(JobParameters p) { return false; }
    }

    // ------------------------------------------------------------------ the parts Android calls

    public static class One extends AppWidgetProvider {
        @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c); look(c, 0, 1); }
        @Override public void onDeleted(Context c, int[] ids) { SharedPreferences.Editor e = box(c).edit(); for (int i : ids) e.remove("w" + i); e.apply(); }
    }
    public static class Many extends AppWidgetProvider {
        @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c); look(c, 0, 1); }
        @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, android.os.Bundle o) { draw(c); }
    }
    public static class Tap extends BroadcastReceiver {
        @Override public void onReceive(Context context, Intent i) {
            Context c = context.getApplicationContext();
            String id = i.getData() == null ? "" : i.getData().getSchemeSpecificPart();
            if (PINNED.equals(i.getAction())) { int w = i.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0); if (w != 0) choose(c, w, id); return; }
            JSONObject d = find(c, id);
            if (d == null || !WAKE.equals(i.getAction())) return;
            PendingResult r = goAsync();
            new Thread(() -> {
                String error = Lan.wake(c, d.optString("mac"), d.optString("addr"), d.optInt("port", 9), box(c).getInt("count", 5));
                if (error == null) { box(c).edit().putLong("woke" + id, System.currentTimeMillis()).putBoolean("on" + id, false).commit(); draw(c); look(c, 25, 4); }
                else new android.os.Handler(android.os.Looper.getMainLooper()).post(() -> android.widget.Toast.makeText(c, "no-wifi".equals(error) ? "Dafür muss das Handy im WLAN zu Hause sein." : "Das Startsignal konnte nicht gesendet werden.", android.widget.Toast.LENGTH_SHORT).show());
                r.finish();
            }, "widget-wake").start();
        }
    }
}
