package de.nilshenke.jarvishub;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ShortcutInfo;
import android.content.pm.ShortcutManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.drawable.Icon;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.Uri;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.core.content.FileProvider;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Collections;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * The app for the phone: the same website in its own window, plus the update way the PC software has.
 * The app asks latest.json for a newer versionCode, offers the update in a bar, downloads the APK, checks its
 * SHA-256 and hands it to Android's installer (Android always asks once – a silent self-update needs system rights).
 */
public class MainActivity extends Activity {

    private static final long CHECK_INTERVAL_MS = 6L * 60L * 60L * 1000L;
    private static final String CACHE_DIR = "updates";
    private static final String FILE_NAME = "jarvis-android.apk";

    private WebView web;
    private LinearLayout bar;
    private TextView barText;
    private Button barInstall;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private JSONObject newer;          // the newer version once known
    private boolean downloading;

    private final Runnable autoCheck = new Runnable() {
        @Override public void run() {
            check(false);
            ui.postDelayed(this, CHECK_INTERVAL_MS);
        }
    };

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        setContentView(buildUi());
        web.setWebChromeClient(new android.webkit.WebChromeClient() {
            // Only our own page may ask, and Android asks the person first.
            @Override public void onGeolocationPermissionsShowPrompt(String origin, android.webkit.GeolocationPermissions.Callback cb) {
                if (!"https://nilshenke-ops.github.io".equals(origin.replaceAll("/+$", ""))) { cb.invoke(origin, false, false); return; }
                if (checkSelfPermission(android.Manifest.permission.ACCESS_COARSE_LOCATION) == android.content.pm.PackageManager.PERMISSION_GRANTED) { cb.invoke(origin, true, false); return; }
                if (whereAsk != null) whereAsk.run();
                whereAsk = () -> cb.invoke(origin, checkSelfPermission(android.Manifest.permission.ACCESS_COARSE_LOCATION) == android.content.pm.PackageManager.PERMISSION_GRANTED, false);
                requestPermissions(new String[]{android.Manifest.permission.ACCESS_COARSE_LOCATION}, 61);
            }
            // Microphone and camera (friend calls, JARVIS by voice): only for our own page, and Android asks the person first.
            @Override public void onPermissionRequest(android.webkit.PermissionRequest r) {
                ui.post(() -> {
                    if (!"https://nilshenke-ops.github.io".equals(String.valueOf(r.getOrigin()).replaceAll("/+$", ""))) { r.deny(); return; }
                    java.util.List<String> need = new java.util.ArrayList<>();
                    for (String x : r.getResources()) { String p = permissionOf(x); if (p != null && !has(p)) need.add(p); }
                    if (need.isEmpty()) { allow(r); return; }
                    if (media != null) media.deny();
                    media = r;
                    requestPermissions(need.toArray(new String[0]), 63);
                });
            }
            @Override public void onPermissionRequestCanceled(android.webkit.PermissionRequest r) { if (media == r) media = null; }
            // Without this a file field in a WebView does nothing at all when tapped.
            @Override public boolean onShowFileChooser(WebView view, android.webkit.ValueCallback<Uri[]> cb, FileChooserParams p) {
                String[] types = Pick.types(p.getAcceptTypes());
                boolean many = p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE;
                // The app has the camera permission in its list, so Android wants it granted even for the camera app.
                if (Pick.camera(types) && !has(android.Manifest.permission.CAMERA) && pickAsk == null) {
                    pickAsk = () -> { if (!pick(cb, types, many)) cb.onReceiveValue(null); };
                    requestPermissions(new String[]{android.Manifest.permission.CAMERA}, 64);
                    return true;
                }
                return pick(cb, types, many);
            }
        });
        window = new java.lang.ref.WeakReference<>(this);
        accepted = "take".equals(getIntent().getStringExtra("call"));
        Reach.begin(getApplicationContext());
        web.loadUrl(start(getIntent()));
        ui.postDelayed(autoCheck, 2500);
    }

    // ------------------------------------------------------------------ choosing a file (gallery, files, camera)

    private static java.lang.ref.WeakReference<MainActivity> window = new java.lang.ref.WeakReference<>(null);
    /** An answer given on the notification while the page is open. */
    static void call(String what) { MainActivity a = window.get(); if (a != null && a.web != null) a.ui.post(() -> { if (a.web != null) a.web.evaluateJavascript("window.dispatchEvent(new CustomEvent('pgl-app-call',{detail:" + JSONObject.quote(what) + "}))", null); }); }
    private boolean accepted;       // "Annehmen" on the notification opened the app
    private static final int SCREEN = 66;
    private java.util.function.Consumer<String> screenAsk;
    private JavaScriptReplyProxy screenTo;
    /** Bytes for the page: as they are where the WebView can, else as text. */
    private void bytes(byte[] b) {
        if (web == null || screenTo == null) return;
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_ARRAY_BUFFER)) screenTo.postMessage(b); else screenTo.postMessage("B" + android.util.Base64.encodeToString(b, android.util.Base64.NO_WRAP));
    }

    private static final int PICK = 62;
    private android.webkit.ValueCallback<Uri[]> picking;
    private Uri photo;

    private boolean pick(android.webkit.ValueCallback<Uri[]> cb, String[] types, boolean many) {
        if (picking != null) picking.onReceiveValue(null);   // the page waits for every answer, also for "nothing chosen"
        picking = cb;
        photo = null;
        Intent open = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType(types.length == 1 ? types[0] : "*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, many);
        if (types.length > 1) open.putExtra(Intent.EXTRA_MIME_TYPES, types);
        Intent choose = Intent.createChooser(open, "Auswählen");
        if (Pick.camera(types) && has(android.Manifest.permission.CAMERA)) try {
            File dir = new File(getCacheDir(), "photos");
            dir.mkdirs();
            File[] old = dir.listFiles();
            if (old != null) for (File f : old) if (System.currentTimeMillis() - f.lastModified() > 24L * 3600_000L) f.delete();
            photo = FileProvider.getUriForFile(this, getPackageName() + ".files", new File(dir, "foto-" + System.currentTimeMillis() + ".jpg"));
            Intent cam = new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE).putExtra(android.provider.MediaStore.EXTRA_OUTPUT, photo)
                    .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            cam.setClipData(android.content.ClipData.newRawUri("", photo));
            choose.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cam});
        } catch (Exception e) { photo = null; }   // no camera: gallery and files are still there
        try { startActivityForResult(choose, PICK); return true; }
        catch (Exception e) { picking = null; Toast.makeText(this, "Keine App zum Auswählen gefunden", Toast.LENGTH_LONG).show(); return false; }
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code == SCREEN && screenAsk != null) {
            java.util.function.Consumer<String> a = screenAsk; screenAsk = null;
            if (result != RESULT_OK || data == null) { a.accept("no"); return; }
            try { Screen.start(getApplicationContext(), result, data, b -> ui.post(() -> bytes(b))); a.accept(null); } catch (Exception e) { a.accept("send"); }
            return;
        }
        if (code != PICK || picking == null) return;
        android.webkit.ValueCallback<Uri[]> cb = picking;
        picking = null;
        Uri[] got = null;
        if (result == RESULT_OK) {
            android.content.ClipData c = data == null ? null : data.getClipData();
            if (c != null && c.getItemCount() > 0) {
                java.util.List<Uri> l = new java.util.ArrayList<>();
                for (int i = 0; i < c.getItemCount(); i++) if (c.getItemAt(i).getUri() != null) l.add(c.getItemAt(i).getUri());
                if (!l.isEmpty()) got = l.toArray(new Uri[0]);
            }
            if (got == null && data != null && data.getData() != null) got = new Uri[]{data.getData()};
            if (got == null && photo != null) got = new Uri[]{photo};
        }
        cb.onReceiveValue(got);
    }

    private android.webkit.PermissionRequest media;
    private boolean has(String p) { return checkSelfPermission(p) == android.content.pm.PackageManager.PERMISSION_GRANTED; }
    private static String permissionOf(String resource) {
        return android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource) ? android.Manifest.permission.RECORD_AUDIO
                : android.webkit.PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resource) ? android.Manifest.permission.CAMERA : null;
    }
    /** Passes on exactly what the person allowed. */
    private void allow(android.webkit.PermissionRequest r) {
        java.util.List<String> ok = new java.util.ArrayList<>();
        for (String x : r.getResources()) { String p = permissionOf(x); if (p != null && has(p)) ok.add(x); }
        if (ok.isEmpty()) r.deny(); else r.grant(ok.toArray(new String[0]));
    }

    private Runnable whereAsk, pickAsk;
    @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
        super.onRequestPermissionsResult(code, p, r);
        if (code == 63 && media != null) { android.webkit.PermissionRequest m = media; media = null; allow(m); }
        if (code == 64 && pickAsk != null) { Runnable a = pickAsk; pickAsk = null; a.run(); }
        if (code == 61 && whereAsk != null) { Runnable a = whereAsk; whereAsk = null; a.run(); }
    }

    /** From a widget: straight to the list of devices. */
    /** Shared from another app ("Teilen" → Nexus): the page decides where it goes – a chess game to the analysis, the rest to "An PC senden". */
    private static String shared(Intent i) {
        if (i == null || !Intent.ACTION_SEND.equals(i.getAction())) return null;
        if (i.getType() != null && i.getType().startsWith("image/")) return BuildConfig.SITE_URL + "?share=image&n=" + System.currentTimeMillis();
        CharSequence x = i.getCharSequenceExtra(Intent.EXTRA_TEXT);
        String text = x == null ? "" : x.toString().trim();
        if (text.isEmpty()) return null;
        return BuildConfig.SITE_URL + "?share=1&text=" + Uri.encode(text.substring(0, Math.min(3500, text.length())));
    }
    /** From a message of the app: to the page it is about. */
    private static String go(Intent i) { String g = i == null ? null : i.getStringExtra("go"); return g != null && g.matches("#/[\\w/?=&%.-]{0,120}") ? g : null; }
    /** The shared picture, made small enough for the page (longest side 1800 pixels, JPEG). */
    private String sharedPicture() throws Exception {
        Intent i = getIntent();
        if (i == null || !Intent.ACTION_SEND.equals(i.getAction())) return null;
        Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM);
        // Only what another app hands over, never a file of our own.
        if (u == null || !"content".equals(u.getScheme()) || (getPackageName() + ".files").equals(u.getAuthority())) return null;
        android.graphics.BitmapFactory.Options o = new android.graphics.BitmapFactory.Options();
        o.inJustDecodeBounds = true;
        try (InputStream in = getContentResolver().openInputStream(u)) { android.graphics.BitmapFactory.decodeStream(in, null, o); }
        int big = Math.max(o.outWidth, o.outHeight);
        if (big <= 0) return null;
        o.inJustDecodeBounds = false;
        for (o.inSampleSize = 1; big / (o.inSampleSize * 2) >= 1800; ) o.inSampleSize *= 2;
        Bitmap b;
        try (InputStream in = getContentResolver().openInputStream(u)) { b = android.graphics.BitmapFactory.decodeStream(in, null, o); }
        if (b == null) return null;
        float f = Math.min(1f, 1800f / Math.max(b.getWidth(), b.getHeight()));
        if (f < 1f) b = Bitmap.createScaledBitmap(b, Math.round(b.getWidth() * f), Math.round(b.getHeight() * f), true);
        java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
        b.compress(Bitmap.CompressFormat.JPEG, 88, out);
        setIntent(new Intent(Intent.ACTION_MAIN));                     // once
        return android.util.Base64.encodeToString(out.toByteArray(), android.util.Base64.NO_WRAP);
    }
    private static String start(Intent i) { String s = shared(i); return s != null ? s : go(i) != null ? BuildConfig.SITE_URL + go(i) : i != null && i.getBooleanExtra("wake", false) ? BuildConfig.SITE_URL + "#/wake" : BuildConfig.SITE_URL; }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if ("take".equals(i.getStringExtra("call"))) { Reach.ringOff(getApplicationContext()); call("take"); } String s = shared(i); if (s != null) setIntent(i); if (go(i) != null && web != null) { web.evaluateJavascript("location.hash=" + JSONObject.quote(go(i)), null); return; } if (s != null && web != null) web.loadUrl(s); else if (i.getBooleanExtra("wake", false) && web != null) web.evaluateJavascript("location.hash='#/wake'", null); }

    private View buildUi() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.parseColor("#07090D"));

        bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(dp(14), dp(8), dp(6), dp(8));
        bar.setBackgroundColor(Color.parseColor("#1A2040"));
        bar.setVisibility(View.GONE);

        barText = new TextView(this);
        barText.setTextColor(Color.parseColor("#E8EDF6"));
        barText.setTextSize(13);
        barText.setLayoutParams(new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        bar.addView(barText);

        barInstall = new Button(this);
        barInstall.setText("Installieren");
        barInstall.setOnClickListener(v -> installNow());
        bar.addView(barInstall);

        Button later = new Button(this);
        later.setText("Später");
        later.setOnClickListener(v -> bar.setVisibility(View.GONE));
        bar.addView(later);

        // While the screen is shared the page goes on working although another app is in front.
        web = new WebView(this) { @Override protected void onWindowVisibilityChanged(int v) { super.onWindowVisibilityChanged(Screen.on ? View.VISIBLE : v); } };
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setUserAgentString(s.getUserAgentString() + " NexusAndroid/" + BuildConfig.VERSION_NAME);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
        web.addJavascriptInterface(new Bridge(), "JarvisApp");
        // Wake-on-LAN for the website. Unlike the bridge above this one exists only in the page's own frame of our own address: a page
        // shown inside it (a map, a video, another game site) can neither send packets nor look around in the home network.
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER))
            WebViewCompat.addWebMessageListener(web, "NexusLan", Collections.singleton("https://nilshenke-ops.github.io"),
                    (view, message, origin, mainFrame, reply) -> { if (mainFrame) lan(message.getData(), reply); });
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                String host = u.getHost() == null ? "" : u.getHost();
                if ("nilshenke-ops.github.io".equals(host)) return false;     // the app's own pages
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
        });
        web.setLayoutParams(new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        root.addView(bar);
        root.addView(web);
        return root;
    }

    // ------------------------------------------------------------------ update check

    private void check(boolean manual) {
        new Thread(() -> {
            try {
                JSONObject o = new JSONObject(fetch(BuildConfig.UPDATE_URL));
                int code = o.optInt("versionCode", 0);
                String name = o.optString("versionName", "");
                if (code > BuildConfig.VERSION_CODE) {
                    newer = o;
                    String sum = o.optString("sha256", "");
                    if (Quiet.may(Build.VERSION.SDK_INT, getPackageManager().canRequestPackageInstalls(), Quiet.asked(this), code, sum) && loadQuietly(o.optString("apkUrl", ""), sum, code)) {
                        if (manual) ui.post(() -> Toast.makeText(this, "Version " + name + " ist geladen und wird eingespielt, sobald du die App verlässt", Toast.LENGTH_LONG).show());
                    } else ui.post(() -> {
                        barText.setText("Version " + name + " verfügbar");
                        bar.setVisibility(View.VISIBLE);
                        if (manual) Toast.makeText(this, "Update gefunden – oben antippen", Toast.LENGTH_SHORT).show();
                    });
                } else if (manual) {
                    ui.post(() -> Toast.makeText(this, "Die App ist aktuell (" + BuildConfig.VERSION_NAME + ")", Toast.LENGTH_SHORT).show());
                }
                report(o.optString("versionName", ""), code > BuildConfig.VERSION_CODE);
            } catch (Exception e) {
                if (manual) ui.post(() -> Toast.makeText(this, "Prüfung nicht möglich – keine Verbindung?", Toast.LENGTH_SHORT).show());
                report("", false);
            }
        }, "update-check").start();
    }

    // ------------------------------------------------------------------ update without a question (see Quiet.java)

    private volatile File ready;       // checked and waiting until nobody looks
    private volatile int readyCode;

    /** Loads the new version beside the running one. False: not possible, then the bar with the button is shown. */
    private synchronized boolean loadQuietly(String url, String sha, int code) {
        if (ready != null && readyCode == code) return true;
        File dir = new File(getCacheDir(), CACHE_DIR), out = new File(dir, "quiet.apk");
        dir.mkdirs();
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            if (c.getResponseCode() / 100 != 2) return false;
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            try (InputStream in = c.getInputStream(); FileOutputStream fos = new FileOutputStream(out)) {
                byte[] buf = new byte[64 * 1024];
                for (int n; (n = in.read(buf)) > 0; ) { fos.write(buf, 0, n); md.update(buf, 0, n); }
            }
            if (!sha.equalsIgnoreCase(hex(md.digest()))) { out.delete(); return false; }
            readyCode = code;
            ready = out;
            return true;
        } catch (Exception e) { return false; }
    }

    /** The app is left: now the new version may take its place. Not while a picture is being chosen, music plays or a call runs. */
    @Override protected void onStop() {
        super.onStop();
        File apk = ready;
        if (apk == null || picking != null || CallService.on || Screen.on || isChangingConfigurations()) return;
        android.media.AudioManager am = (android.media.AudioManager) getSystemService(AUDIO_SERVICE);
        if (am != null && (am.isMusicActive() || am.getMode() != android.media.AudioManager.MODE_NORMAL)) return;
        ready = null;
        int code = readyCode;
        new Thread(() -> { try { Quiet.install(getApplicationContext(), apk, code); } catch (Exception e) { Quiet.giveUp(getApplicationContext(), code); } }, "update-quiet").start();
    }

    /** Tells the page what it found, so the card in the app can show it. */
    private void report(String latest, boolean hasUpdate) {
        String js = "window.__jarvisUpdate&&window.__jarvisUpdate(" + JSONObject.quote(
                "{\"installed\":\"" + BuildConfig.VERSION_NAME + "\",\"installedCode\":" + BuildConfig.VERSION_CODE
                        + ",\"latest\":\"" + latest + "\",\"update\":" + hasUpdate + "}") + ")";
        ui.post(() -> { if (web != null) web.evaluateJavascript(js, null); });
    }

    private void installNow() {
        if (downloading) return;
        if (newer == null) { Toast.makeText(this, "Kein Update gefunden", Toast.LENGTH_SHORT).show(); return; }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !getPackageManager().canRequestPackageInstalls()) {
            Toast.makeText(this, "Bitte „Unbekannte Apps installieren“ für diese App erlauben", Toast.LENGTH_LONG).show();
            try {
                startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
            } catch (Exception ignored) { }
            return;
        }
        String url = newer.optString("apkUrl", "");
        String sha = newer.optString("sha256", "");
        if (url.isEmpty()) { Toast.makeText(this, "Keine Adresse für die Datei", Toast.LENGTH_SHORT).show(); return; }
        downloading = true;
        barInstall.setEnabled(false);
        barText.setText("Wird geladen …");
        new Thread(() -> download(url, sha), "update-download").start();
    }

    private void download(String url, String sha) {
        File dir = new File(getCacheDir(), CACHE_DIR);
        if (!dir.exists()) dir.mkdirs();
        File out = new File(dir, FILE_NAME);
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            c.setInstanceFollowRedirects(true);
            c.connect();
            if (c.getResponseCode() / 100 != 2) throw new Exception("HTTP " + c.getResponseCode());
            long total = c.getContentLengthLong();
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            try (InputStream in = c.getInputStream(); FileOutputStream fos = new FileOutputStream(out)) {
                byte[] buf = new byte[64 * 1024];
                long done = 0;
                int n;
                while ((n = in.read(buf)) > 0) {
                    fos.write(buf, 0, n);
                    md.update(buf, 0, n);
                    done += n;
                    if (total > 0) {
                        int pct = (int) (done * 100 / total);
                        ui.post(() -> barText.setText("Wird geladen … " + pct + " %"));
                    }
                }
            }
            String got = hex(md.digest());
            if (!sha.isEmpty() && !sha.equalsIgnoreCase(got)) throw new Exception("Prüfsumme stimmt nicht");
            ui.post(() -> {
                downloading = false;
                barInstall.setEnabled(true);
                bar.setVisibility(View.GONE);
                install(out);
            });
        } catch (Exception e) {
            ui.post(() -> {
                downloading = false;
                barInstall.setEnabled(true);
                barText.setText("Download fehlgeschlagen – nochmal versuchen");
                Toast.makeText(this, e.getMessage() == null ? "Download fehlgeschlagen" : e.getMessage(), Toast.LENGTH_LONG).show();
            });
        }
    }

    private void install(File apk) {
        try {
            Uri u = FileProvider.getUriForFile(this, getPackageName() + ".files", apk);
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(u, "application/vnd.android.package-archive");
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception e) {
            Toast.makeText(this, "Installieren nicht möglich", Toast.LENGTH_LONG).show();
        }
    }

    // ------------------------------------------------------------------ Wake-on-LAN (see Lan.java)

    private final ExecutorService lanPool = Executors.newFixedThreadPool(6);

    /** { id, do: "wake"|"ping"|"pin", … } -> { id, … } */
    private void lan(String text, JavaScriptReplyProxy reply) {
        final JSONObject q;
        try { q = new JSONObject(text); } catch (Exception e) { return; }
        if (q.optString("do").startsWith("lan.")) { direct(q, reply); return; }
        if (q.optString("do").startsWith("screen.")) { screen(q, reply); return; }
        lanPool.execute(() -> {
            JSONObject a = new JSONObject();
            try {
                a.put("id", q.optInt("id"));
                int port = Math.max(1, Math.min(65535, q.optInt("port", 9))), count = Math.max(1, Math.min(20, q.optInt("count", 5)));
                switch (q.optString("do")) {
                    case "wake": { String e = Lan.wake(this, q.optString("mac"), q.optString("addr"), port, count); a.put("ok", e == null).put("error", e); break; }
                    case "ping": {
                        JSONArray p = q.optJSONArray("ports");
                        int[] ports = new int[p == null ? 0 : Math.min(8, p.length())];
                        for (int i = 0; i < ports.length; i++) ports[i] = Math.max(1, Math.min(65535, p.optInt(i, 80)));
                        a.put("ok", true).put("ms", Lan.ping(this, q.optString("ip"), ports)); break;
                    }
                    case "devices": Widgets.store(this, q); a.put("ok", true); break;
                    case "widget": a.put("ok", Widgets.pin(this, q.optString("device"))); break;
                    case "pin": a.put("ok", pin(q, port, count)); break;
                    case "call": { boolean run = q.optBoolean("on"); String name = q.optString("name"); ui.post(() -> CallService.set(getApplicationContext(), run, name.substring(0, Math.min(40, name.length())))); a.put("ok", true); break; }
                    case "picture": { String p = sharedPicture(); a.put("ok", p != null).put("data", p); break; }
                    case "notices": {
                        boolean may = Build.VERSION.SDK_INT < 33 || has("android.permission.POST_NOTIFICATIONS");
                        if (!may && q.optBoolean("ask")) ui.post(() -> requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 65));
                        a.put("ok", true).put("may", may).put("ms", Notices.set(getApplicationContext(), q.optJSONArray("list"))); break;
                    }
                    case "reach": {
                        boolean may = Build.VERSION.SDK_INT < 33 || has("android.permission.POST_NOTIFICATIONS");
                        if (!may && q.optBoolean("ask")) ui.post(() -> requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 65));
                        Reach.set(getApplicationContext(), q); a.put("ok", true).put("may", may); break;
                    }
                    case "reach.take": { boolean t = accepted; accepted = false; a.put("ok", true).put("data", Reach.take(getApplicationContext(), t)); break; }
                    case "ring": { if (q.optBoolean("on")) Reach.ring(getApplicationContext(), Post.cut(q.optString("name", "Nexus"), 40)); else if (q.has("on")) Reach.ringOff(getApplicationContext()); a.put("ok", true); break; }
                    case "watch": Watch.set(getApplicationContext(), q.optBoolean("pc"), q.optJSONArray("deals"), q.optString("cc")); a.put("ok", true); break;
                    case "notice": Notices.show(getApplicationContext(), "test", q.optString("title", "Nexus"), q.optString("body"), "#/"); a.put("ok", true); break;
                    default: a.put("ok", false).put("error", "unknown");
                }
            } catch (Exception e) { try { a.put("ok", false).put("error", "send"); } catch (Exception ignored) { } }
            ui.post(() -> { if (web != null) reply.postMessage(a.toString()); });
        });
    }

    private void screen(JSONObject q, JavaScriptReplyProxy reply) {
        switch (q.optString("do")) {
            case "screen.start": {
                int id = q.optInt("id");
                if (screenAsk != null) screenAsk.accept("no");
                screenTo = reply;
                screenAsk = e -> { try { reply.postMessage(new JSONObject().put("id", id).put("ok", e == null).put("error", e).toString()); } catch (Exception ignored) { } };
                try { startActivityForResult(getSystemService(android.media.projection.MediaProjectionManager.class).createScreenCaptureIntent(), SCREEN); } catch (Exception e) { screenAsk.accept("send"); screenAsk = null; }
                break;
            }
            case "screen.next": Screen.next(); break;
            case "screen.stop": Screen.stop(getApplicationContext()); break;
            default: break;
        }
    }

    // ------------------------------------------------------------------ the direct way to the PC of the same account (see LanLink.java)

    private LanLink link;
    private WifiManager.MulticastLock ears;
    private ConnectivityManager.NetworkCallback wifi;

    private void direct(JSONObject q, JavaScriptReplyProxy reply) {
        switch (q.optString("do")) {
            case "lan.on": {
                stopLink();
                String k = q.optString("key");
                boolean ok = k.matches("[0-9a-f]{64}");
                if (ok) {
                    byte[] key = new byte[32];
                    for (int i = 0; i < 32; i++) key[i] = (byte) Integer.parseInt(k.substring(i * 2, i * 2 + 2), 16);
                    // Without this Android's Wi-Fi drops calls to everybody while the screen is on battery.
                    ears = ((WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE)).createMulticastLock("nexus-lan");
                    ears.setReferenceCounted(false);
                    ears.acquire();
                    final LanLink[] me = new LanLink[1];
                    me[0] = link = new LanLink(key, s -> { for (Network n : Lan.homeNetworks((ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE))) { n.bindSocket(s); break; } }, new LanLink.Events() {
                        @Override public void open() { tell("open", null); }
                        @Override public void message(String text) { tell("msg", text); }
                        @Override public void closed() { tell("closed", null); }
                        private void tell(String what, String d) {
                            ui.post(() -> { if (web != null && link == me[0]) try { reply.postMessage(new JSONObject().put("lan", what).put("d", d).toString()); } catch (Exception ignored) { } });
                        }
                    });
                    link.start();
                    ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
                    wifi = new ConnectivityManager.NetworkCallback() {
                        @Override public void onAvailable(Network n) { LanLink l = me[0]; if (link == l) l.again(); }
                    };
                    cm.registerNetworkCallback(new android.net.NetworkRequest.Builder().addTransportType(android.net.NetworkCapabilities.TRANSPORT_WIFI).build(), wifi);
                }
                try { reply.postMessage(new JSONObject().put("id", q.optInt("id")).put("ok", ok).toString()); } catch (Exception ignored) { }
                break;
            }
            case "lan.send": if (link != null) link.send(q.optString("d")); break;
            case "lan.drop": if (link != null) link.drop(); break;
            case "lan.off": stopLink(); break;
            default: break;
        }
    }
    private void stopLink() {
        if (wifi != null) { try { ((ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).unregisterNetworkCallback(wifi); } catch (Exception ignored) { } wifi = null; }
        if (link != null) { link.stop(); link = null; }
        if (ears != null) { ears.release(); ears = null; }
    }

    /** An icon on the home screen that wakes a device (or a whole group) with one tap. The launcher asks the person first. */
    private boolean pin(JSONObject q, int port, int count) {
        ShortcutManager sm = getSystemService(ShortcutManager.class);
        if (sm == null || !sm.isRequestPinShortcutSupported()) return false;
        String name = q.optString("name", "PC");
        if (name.length() > 40) name = name.substring(0, 40);
        int color;
        try { color = Color.parseColor(q.optString("color")); } catch (Exception e) { color = Color.parseColor("#6366F1"); }
        int size = 216;
        Bitmap b = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        c.drawColor(color);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(Color.WHITE); p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(12); p.setStrokeCap(Paint.Cap.ROUND);
        c.drawArc(68, 70, 148, 150, -55, 290, false, p);
        c.drawLine(108, 58, 108, 104, p);
        Intent i = new Intent(this, WakeActivity.class).setAction(Intent.ACTION_VIEW)
                .putExtra("name", name).putExtra("macs", q.optString("macs")).putExtra("addrs", q.optString("addrs")).putExtra("port", port).putExtra("count", count);
        return sm.requestPinShortcut(new ShortcutInfo.Builder(this, "wake-" + q.optString("key", name)).setShortLabel(name).setLongLabel(name + " einschalten")
                .setIcon(Icon.createWithAdaptiveBitmap(b)).setIntent(i).build(), null);
    }

    // ------------------------------------------------------------------ helpers

    private static String fetch(String url) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url + (url.contains("?") ? "&" : "?") + "t=" + System.currentTimeMillis()).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(15000);
        c.setRequestProperty("Cache-Control", "no-cache");
        try (BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), "UTF-8"))) {
            StringBuilder b = new StringBuilder();
            String line;
            while ((line = r.readLine()) != null) b.append(line);
            return b.toString();
        } finally { c.disconnect(); }
    }

    private static String hex(byte[] bytes) {
        StringBuilder b = new StringBuilder(bytes.length * 2);
        for (byte x : bytes) b.append(String.format(Locale.ROOT, "%02x", x));
        return b.toString();
    }

    private int dp(int v) { return Math.round(getResources().getDisplayMetrics().density * v); }

    /** What the website is allowed to ask the app – version and an update check. */
    public class Bridge {
        @JavascriptInterface public String version() { return BuildConfig.VERSION_NAME; }
        @JavascriptInterface public int versionCode() { return BuildConfig.VERSION_CODE; }
        @JavascriptInterface public void checkForUpdates() { ui.post(() -> check(true)); }
        @JavascriptInterface public void install() { ui.post(MainActivity.this::installNow); }
    }

    @Override public void onBackPressed() {
        if (web != null && web.canGoBack()) { web.goBack(); return; }
        super.onBackPressed();
    }

    /** Back on the screen: listen for the PC with a fresh socket at once, the old one may have slept. */
    @Override protected void onResume() {
        super.onResume();
        if (link != null) link.again();
    }

    @Override protected void onPause() {
        CookieManager.getInstance().flush();
        super.onPause();
    }

    @Override protected void onDestroy() {
        ui.removeCallbacks(autoCheck);
        lanPool.shutdownNow();
        stopLink();
        if (window.get() == this) { Screen.stop(getApplicationContext()); Reach.pageGone(); }
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }
}
