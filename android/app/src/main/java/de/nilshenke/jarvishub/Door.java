package de.nilshenke.jarvishub;

import org.json.JSONObject;

import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;

import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import okhttp3.WebSocket;
import okhttp3.WebSocketListener;

/** One seat in a room of the cloud that only passes messages on (cloud-account-worker/src/play.js). Comes back by itself. Plain Java, no Android classes. */
final class Door {
    interface Events { void message(JSONObject d, int from); }
    static final long[] WAIT = {2, 5, 15, 60, 180};

    private final OkHttpClient http;
    private final String url, greeting;
    private final Events events;
    private final ScheduledExecutorService clock = Executors.newSingleThreadScheduledExecutor(r -> { Thread t = new Thread(r, "door"); t.setDaemon(true); return t; });
    private WebSocket ws;
    private ScheduledFuture<?> next;
    private boolean on = true, open;
    private int tries;

    /** greeting: what everybody in the room is told when somebody comes in ("st"), or null. */
    Door(OkHttpClient http, String url, String greeting, Events events) { this.http = http; this.url = url; this.greeting = greeting; this.events = events; }

    synchronized void start() { if (on && ws == null) connect(); }
    synchronized void stop() { on = false; if (next != null) next.cancel(false); clock.shutdownNow(); WebSocket w = ws; ws = null; open = false; if (w != null) w.close(1000, "bye"); }
    /** The network is back, or the phone woke up: no need to wait any longer. */
    synchronized void again() { if (!on || open) return; if (next != null) next.cancel(false); tries = 0; WebSocket w = ws; ws = null; if (w != null) w.cancel(); connect(); }
    synchronized boolean isOpen() { return open; }
    synchronized boolean send(JSONObject d, int to) {
        try { return ws != null && open && ws.send(new JSONObject().put("t", "msg").put("d", d).put("to", to).toString()); } catch (Exception e) { return false; }
    }
    private void greet() { try { if (greeting != null && ws != null) ws.send(new JSONObject().put("t", "msg").put("d", new JSONObject(greeting)).toString()); } catch (Exception ignored) { /* closing */ } }

    private void connect() {
        ws = http.newWebSocket(new Request.Builder().url(url).build(), new WebSocketListener() {
            @Override public void onMessage(WebSocket w, String text) {
                JSONObject f; try { f = new JSONObject(text); } catch (Exception e) { return; }
                synchronized (Door.this) {
                    if (w != ws) return;
                    if ("hello".equals(f.optString("t"))) { open = true; tries = 0; greet(); return; }
                    if ("peers".equals(f.optString("t"))) { greet(); return; }
                }
                JSONObject d = f.optJSONObject("d");
                if ("msg".equals(f.optString("t")) && d != null) events.message(d, f.optInt("from", -1));
            }
            @Override public void onClosing(WebSocket w, int code, String why) { w.close(1000, null); lost(w); }
            @Override public void onFailure(WebSocket w, Throwable t, Response r) { lost(w); }
        });
    }
    private synchronized void lost(WebSocket w) {
        if (w != ws) return;
        ws = null; open = false;
        if (on) next = clock.schedule(() -> { synchronized (Door.this) { if (on && ws == null) connect(); } }, WAIT[Math.min(tries++, WAIT.length - 1)], TimeUnit.SECONDS);
    }
}
