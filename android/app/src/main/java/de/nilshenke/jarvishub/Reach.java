package de.nilshenke.jarvishub;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.concurrent.TimeUnit;

import okhttp3.OkHttpClient;

/**
 * "Klingeln, wenn Nexus zu ist" and messages of the PC: while the app is closed this service stays in the person's own presence room (friends see them as
 * reachable) and rings for a call; what else arrives is kept for the page. While the app is open the page does all that itself. Only when switched on.
 */
public class Reach extends Service {
    private static final int ALIVE = 41, RING = 42;
    static volatile Reach me;
    /** The app's window exists: its page is in the room, this side stays out of it. */
    static volatile boolean page;
    private static volatile boolean opened;

    private final Handler ui = new Handler(Looper.getMainLooper());
    private OkHttpClient http;
    private Door friends, pc;
    private String friendsAt = "", pcAt = "", lastId = "";
    private ConnectivityManager.NetworkCallback net;
    private JSONObject ringing;      // { m, from }

    static SharedPreferences box(Context c) { return c.getSharedPreferences("reach", MODE_PRIVATE); }
    private static boolean wanted(Context c) { SharedPreferences b = box(c); return b.getBoolean("on", false) || !b.getString("pcRoom", "").isEmpty(); }

    static void set(Context c, JSONObject q) {
        String code = q.optString("code"), room = q.optString("pcRoom"), key = q.optString("pcKey");
        boolean pcOk = room.matches("[A-HJ-NP-Z2-9]{6}") && key.matches("[0-9a-f]{64}");
        SharedPreferences.Editor e = box(c).edit();
        // Asked by a page that does not know its friends yet (only the PC part changed): the friends part stays.
        if (q.has("on") && !q.optBoolean("on")) e.putBoolean("on", false);
        else if (q.has("on") && code.matches("[A-HJ-NP-Z2-9]{6}")) e.putBoolean("on", true).putString("code", code).putString("name", Post.cut(q.optString("name"), 24)).putString("friends", String.valueOf(q.optJSONArray("friends")));
        e.putString("pcRoom", pcOk ? room : "").putString("pcKey", pcOk ? key : "").commit();
        begin(c);
    }
    static void begin(Context c) {
        Intent i = new Intent(c, Reach.class);
        try { if (wanted(c)) c.startForegroundService(i); else c.stopService(i); } catch (Exception ignored) { /* Android does not allow it right now: at the next start of the app */ }
    }
    /** What came while the page was closed; from now on the page is there itself. */
    static synchronized String take(Context c, boolean accepted) {
        JSONObject o = new JSONObject();
        try {
            Reach r = me;
            JSONObject call = r == null ? null : r.ringing;
            o.put("box", new JSONArray(box(c).getString("box", "[]"))).put("call", call == null ? JSONObject.NULL : new JSONObject(call.toString()).put("take", accepted));
            box(c).edit().remove("box").commit();
            opened = true;
            if (r != null) r.ui.postDelayed(() -> { r.quiet(); page = opened; r.doors(); }, 4000);      // the page needs a moment to be in the room
        } catch (Exception ignored) { /* nothing kept */ }
        return o.toString();
    }
    /** The app's window is gone (closed or swiped away). */
    static void pageGone() { page = opened = false; Reach r = me; if (r != null) r.ui.postDelayed(r::doors, 1500); }

    @Override public void onCreate() {
        super.onCreate();
        me = this;
        http = new OkHttpClient.Builder().pingInterval(50, TimeUnit.SECONDS).connectTimeout(15, TimeUnit.SECONDS).build();
        net = new ConnectivityManager.NetworkCallback() { @Override public void onAvailable(Network n) { ui.postDelayed(Reach.this::hurry, 800); } };
        getSystemService(ConnectivityManager.class).registerDefaultNetworkCallback(net);
    }
    @Override public int onStartCommand(Intent i, int flags, int id) {
        NotificationManager m = getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel("reach", "Erreichbar", NotificationManager.IMPORTANCE_MIN));
        Notification n = new Notification.Builder(this, "reach").setSmallIcon(R.drawable.ic_launcher_monochrome).setContentTitle("Nexus ist erreichbar").setContentText(box(this).getBoolean("on", false) ? "Für Anrufe und Nachrichten von Freunden" : "Für Meldungen von deinem PC").setOngoing(true).setShowWhen(false)
                .setContentIntent(PendingIntent.getActivity(this, ALIVE, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE)).build();
        try { if (Build.VERSION.SDK_INT >= 34) startForeground(ALIVE, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_REMOTE_MESSAGING); else startForeground(ALIVE, n); } catch (Exception e) { stopSelf(); return START_NOT_STICKY; }
        if (!wanted(this)) { stopSelf(); return START_NOT_STICKY; }
        doors(); hurry(); Look.next(this);
        return START_STICKY;
    }

    private static String address(String room, String game, String name) { return BuildConfig.ROOMS_URL + "?room=" + room + "&game=" + game + "&name=" + Uri.encode(name); }
    /** Opens and closes what is needed right now. */
    private synchronized void doors() {
        if (me != this) return;
        SharedPreferences b = box(this);
        String want = b.getBoolean("on", false) && !page ? b.getString("code", "") : "", wantPc = b.getString("pcRoom", "");
        if (!want.equals(friendsAt)) {
            if (friends != null) friends.stop();
            friends = null; friendsAt = want;
            if (!want.isEmpty()) {
                String hi = "{}"; try { hi = new JSONObject().put("a", "st").put("n", b.getString("name", "Gast")).put("act", JSONObject.NULL).put("aw", 1).toString(); } catch (Exception ignored) { /* never */ }
                friends = new Door(http, address(want, "presence", b.getString("name", "Gast")), hi, (d, from) -> { awake(); ui.post(() -> friend(d, from)); });
                friends.start();
            }
        }
        if (!wantPc.equals(pcAt)) {
            if (pc != null) pc.stop();
            pc = null; pcAt = wantPc;
            if (!wantPc.isEmpty()) { pc = new Door(http, address(wantPc, "pcpush", "Handy"), null, (d, from) -> { awake(); ui.post(() -> fromPc(d, from)); }); pc.start(); }
        }
    }
    private synchronized void hurry() { if (friends != null) friends.again(); if (pc != null) pc.again(); }
    /** A message woke the phone: ten seconds to deal with it. */
    private void awake() { try { getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "nexus:reach").acquire(10_000); } catch (Exception ignored) { /* goes without */ } }

    private void fromPc(JSONObject d, int from) {
        JSONObject o = Post.open(box(this).getString("pcKey", ""), d.optString("e"), System.currentTimeMillis());
        if (o == null) return;
        try { Door p = pc; if (p != null) p.send(new JSONObject().put("ok", 1), from); } catch (Exception ignored) { /* it tries again, the id tells it is the same */ }
        if (o.optString("id").equals(lastId)) return;
        lastId = o.optString("id");
        String go = "#" + o.optString("link", "/notifications");
        Notices.show(this, "pc-" + Post.cut(o.optString("tag", lastId), 80), Post.cut(o.optString("title"), 120), Post.cut(o.optString("body"), 300), go.matches("#/[\\w/?=&%.-]{0,120}") ? go : "#/notifications");
    }
    private void friend(JSONObject d, int from) {
        String name; try { name = Post.friend(new JSONArray(box(this).getString("friends", "[]")), d.optString("c")); } catch (Exception e) { return; }
        if ("call".equals(d.optString("a")) && ringing != null && d.optString("id").equals(ringing.optJSONObject("m").optString("id")) && !"offer".equals(d.optString("k"))) { String who = ringing.optString("name"); quiet(); missed(who); return; }
        if (name == null) return;                                  // only friends may ring or write
        try {
            if (Post.isCall(d)) {
                if (ringing != null && !d.optString("id").equals(ringing.optJSONObject("m").optString("id"))) { answer(d, from, "busy"); return; }
                ringing = new JSONObject().put("m", d).put("from", from).put("name", name);
                ring(this, name);
                ui.removeCallbacks(late); ui.postDelayed(late, 46_000);
            } else if (Post.keeps(d)) {
                JSONArray l = new JSONArray(box(this).getString("box", "[]"));
                if (l.length() < Post.MAX) box(this).edit().putString("box", l.put(d).toString()).commit();
                if (!"ra".equals(d.optString("a"))) Notices.show(this, d.optString("a") + d.optString("c"), Post.title(d, name), "chat".equals(d.optString("a")) ? Post.cut(d.optString("x"), 300) : "Tippen zum Öffnen.", "#/friends?tab=live" + ("chat".equals(d.optString("a")) ? "&chat=" + d.optString("c") : ""));
            }
        } catch (Exception ignored) { /* not a message of ours */ }
    }
    private final Runnable late = () -> { JSONObject r = ringing; if (r != null) { String who = r.optString("name"); quiet(); if (!page) missed(who); } };
    private void missed(String who) { Notices.show(this, "missed" + who, "Verpasster Anruf von " + who, "Tippen, um zurückzurufen.", "#/friends?tab=live"); }
    private void answer(JSONObject offer, int from, String what) { try { Door f = friends; if (f != null) f.send(new JSONObject().put("a", "call").put("k", what).put("n", box(this).getString("name", "Gast")).put("c", box(this).getString("code", "")).put("id", offer.optString("id")), from); } catch (Exception ignored) { /* gone */ } }
    private void quiet() { ui.removeCallbacks(late); ringing = null; ringOff(this); }

    /** Rings until somebody reacts; also used for a page that is open but not on the screen. */
    static void ring(Context c, String name) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        NotificationChannel ch = new NotificationChannel("ring", "Anruf kommt an", NotificationManager.IMPORTANCE_HIGH);
        ch.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).build());
        ch.enableVibration(true); ch.setVibrationPattern(new long[]{0, 800, 800, 800}); ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        m.createNotificationChannel(ch);
        PendingIntent show = open(c, 43, "show"), take = open(c, 44, "take"), drop = PendingIntent.getBroadcast(c, 45, new Intent(c, Drop.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n = new Notification.Builder(c, "ring").setSmallIcon(R.drawable.ic_launcher_monochrome).setContentTitle(name + " ruft dich an").setContentText("Nexus-Anruf").setCategory(Notification.CATEGORY_CALL).setVisibility(Notification.VISIBILITY_PUBLIC)
                .setOngoing(true).setTimeoutAfter(46_000).setContentIntent(show).setFullScreenIntent(show, true)
                .addAction(new Notification.Action.Builder(null, "Ablehnen", drop).build()).addAction(new Notification.Action.Builder(null, "Annehmen", take).build()).build();
        n.flags |= Notification.FLAG_INSISTENT;
        m.notify(RING, n);
    }
    static void ringOff(Context c) { c.getSystemService(NotificationManager.class).cancel(RING); }
    private static PendingIntent open(Context c, int id, String what) { return PendingIntent.getActivity(c, id, new Intent(c, MainActivity.class).setData(Uri.parse("call:" + what)).putExtra("call", what).putExtra("go", "#/friends?tab=live").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT); }

    public static final class Drop extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) {
            ringOff(c);
            Reach r = me;
            if (r != null && r.ringing != null) { r.answer(r.ringing.optJSONObject("m"), r.ringing.optInt("from"), "decline"); r.quiet(); }
            MainActivity.call("drop");
        }
    }
    /** Every quarter of an hour: is the line still there? (While the phone sleeps deeply nobody else would notice.) */
    public static final class Look extends BroadcastReceiver {
        static void next(Context c) { c.getSystemService(AlarmManager.class).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, System.currentTimeMillis() + 15 * 60_000L, PendingIntent.getBroadcast(c, 46, new Intent(c, Look.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT)); }
        @Override public void onReceive(Context c, Intent i) { Reach r = me; if (r != null) { r.awake(); r.hurry(); next(c); } else if (wanted(c)) begin(c); }
    }

    @Override public void onDestroy() {
        me = null;
        if (friends != null) friends.stop();
        if (pc != null) pc.stop();
        try { getSystemService(ConnectivityManager.class).unregisterNetworkCallback(net); } catch (Exception ignored) { /* not registered */ }
        http.dispatcher().executorService().shutdown();
        super.onDestroy();
    }
    @Override public IBinder onBind(Intent i) { return null; }
}
