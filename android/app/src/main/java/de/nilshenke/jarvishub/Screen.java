package de.nilshenke.jarvishub;

import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.PixelFormat;
import android.hardware.display.DisplayManager;
import android.hardware.display.VirtualDisplay;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioPlaybackCaptureConfiguration;
import android.media.AudioRecord;
import android.media.Image;
import android.media.ImageReader;
import android.media.projection.MediaProjection;
import android.media.projection.MediaProjectionManager;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.os.SystemClock;
import android.util.DisplayMetrics;
import android.view.Display;

import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;

/** The phone's screen for a friend call: pictures, and from Android 10 the sound of games and videos, handed to the page. Android asks the person each time. */
public class Screen extends Service {
    interface Out { void data(byte[] b); }
    static final byte PICTURE = 1, SOUND = 2, END = 3;
    static volatile boolean on;
    private static volatile Out out;
    private static volatile Screen me;

    private final HandlerThread thread = new HandlerThread("screen");
    private Handler h;
    private MediaProjection projection;
    private VirtualDisplay display;
    private ImageReader reader;
    private DisplayManager.DisplayListener turned;
    private int w, ht;
    private boolean asked;
    private long sentAt;

    static void start(Context c, int result, Intent data, Out o) { out = o; c.startForegroundService(new Intent(c, Screen.class).putExtra("result", result).putExtra("data", data)); }
    static void stop(Context c) { c.stopService(new Intent(c, Screen.class)); }
    /** The page has shown the last picture. */
    static void next() { Screen s = me; if (s != null && s.h != null) s.h.post(() -> { s.asked = true; s.grab(); }); }

    /** The shorter side at most 720, even numbers, at least 2. */
    static int[] size(int w, int h) { float f = Math.min(1f, 720f / Math.min(w, h)); return new int[]{Math.max(2, Math.round(w * f) & ~1), Math.max(2, Math.round(h * f) & ~1)}; }
    static byte[] tagged(byte tag, byte[] b, int n) { byte[] o = new byte[n + 1]; o[0] = tag; System.arraycopy(b, 0, o, 1, n); return o; }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        if (i == null) { stopSelf(); return START_NOT_STICKY; }
        NotificationManager m = getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel("call", "Anrufe", NotificationManager.IMPORTANCE_LOW));
        Notification n = new Notification.Builder(this, "call").setSmallIcon(R.drawable.ic_launcher_monochrome).setContentTitle("Dein Bildschirm wird geteilt").setContentText("Alles, was du öffnest, ist im Anruf zu sehen. Tippen, um zu Nexus zurückzukehren.").setOngoing(true)
                .setContentIntent(PendingIntent.getActivity(this, 34, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE)).build();
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(34, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION); else startForeground(34, n);
            me = this; on = true;
            thread.start(); h = new Handler(thread.getLooper());
            projection = getSystemService(MediaProjectionManager.class).getMediaProjection(i.getIntExtra("result", 0), i.getParcelableExtra("data"));
            projection.registerCallback(new MediaProjection.Callback() { @Override public void onStop() { stopSelf(); } }, h);
            h.post(this::show);
            turned = new DisplayManager.DisplayListener() {
                @Override public void onDisplayAdded(int d) { }
                @Override public void onDisplayRemoved(int d) { }
                @Override public void onDisplayChanged(int d) { if (d == Display.DEFAULT_DISPLAY) show(); }
            };
            getSystemService(DisplayManager.class).registerDisplayListener(turned, h);
            if (Build.VERSION.SDK_INT >= 29) new Thread(this::listen, "screen-sound").start();
        } catch (Exception e) { stopSelf(); }
        return START_NOT_STICKY;
    }

    /** First picture, and again when the phone is turned. */
    private void show() {
        if (!on || projection == null) return;
        DisplayMetrics d = new DisplayMetrics();
        getSystemService(DisplayManager.class).getDisplay(Display.DEFAULT_DISPLAY).getRealMetrics(d);
        int[] s = size(d.widthPixels, d.heightPixels);
        if (s[0] == w && s[1] == ht) return;
        w = s[0]; ht = s[1];
        ImageReader old = reader;
        reader = ImageReader.newInstance(w, ht, PixelFormat.RGBA_8888, 3);
        reader.setOnImageAvailableListener(r -> grab(), h);
        try {
            if (display == null) display = projection.createVirtualDisplay("nexus", w, ht, d.densityDpi, DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR, reader.getSurface(), null, h);
            else { display.resize(w, ht, d.densityDpi); display.setSurface(reader.getSurface()); }
        } catch (Exception e) { stopSelf(); }
        if (old != null) old.close();
    }
    private final Runnable later = this::grab;
    /** The newest picture, when the page wants one; at most 20 a second. */
    private void grab() {
        if (!on || !asked || reader == null) return;
        long wait = 50 - (SystemClock.elapsedRealtime() - sentAt);
        if (wait > 0) { h.removeCallbacks(later); h.postDelayed(later, wait); return; }
        try (Image i = reader.acquireLatestImage()) {
            if (i == null) return;                                // nothing moved: the listener calls again
            Image.Plane p = i.getPlanes()[0];
            ByteBuffer b = p.getBuffer();
            Bitmap wide = Bitmap.createBitmap(p.getRowStride() / p.getPixelStride(), i.getHeight(), Bitmap.Config.ARGB_8888);
            b.rewind(); wide.copyPixelsFromBuffer(b);
            Bitmap pic = wide.getWidth() == i.getWidth() ? wide : Bitmap.createBitmap(wide, 0, 0, i.getWidth(), i.getHeight());
            ByteArrayOutputStream o = new ByteArrayOutputStream(120_000);
            o.write(PICTURE);
            pic.compress(Bitmap.CompressFormat.JPEG, 70, o);
            if (pic != wide) pic.recycle();
            wide.recycle();
            asked = false; sentAt = SystemClock.elapsedRealtime();
            Out to = out; if (to != null) to.data(o.toByteArray());
        } catch (Exception ignored) { /* turned at this very moment: the next one */ }
    }

    /** What other apps play (if they allow it), never the call itself. Without the microphone permission there are only pictures. */
    @SuppressLint({"MissingPermission", "NewApi"}) private void listen() {
        AudioRecord r = null;
        try {
            r = new AudioRecord.Builder().setAudioFormat(new AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(48_000).setChannelMask(AudioFormat.CHANNEL_IN_MONO).build()).setBufferSizeInBytes(19_200)
                    .setAudioPlaybackCaptureConfig(new AudioPlaybackCaptureConfiguration.Builder(projection).addMatchingUsage(AudioAttributes.USAGE_MEDIA).addMatchingUsage(AudioAttributes.USAGE_GAME).excludeUid(getApplicationInfo().uid).build()).build();
            r.startRecording();
            byte[] b = new byte[3840];                             // 40 ms
            while (on) { int n = r.read(b, 0, b.length); if (n <= 0) break; Out to = out; if (to != null) to.data(tagged(SOUND, b, n)); }
        } catch (Exception ignored) { /* the pictures go on without sound */ }
        if (r != null) r.release();
    }

    @Override public void onDestroy() {
        on = false; me = null;
        Out to = out; out = null;
        if (to != null) to.data(new byte[]{END});
        if (turned != null) getSystemService(DisplayManager.class).unregisterDisplayListener(turned);
        if (display != null) display.release();
        if (projection != null) try { projection.stop(); } catch (Exception ignored) { /* stopped already */ }
        if (reader != null) reader.close();
        thread.quitSafely();
        super.onDestroy();
    }
    @Override public void onTaskRemoved(Intent i) { stopSelf(); }
    @Override public IBinder onBind(Intent i) { return null; }
}
