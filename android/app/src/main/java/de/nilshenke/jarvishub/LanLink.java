package de.nilshenke.jarvishub;

import java.io.DataInputStream;
import java.io.OutputStream;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * The direct way between this phone and the PC of the same account in the same Wi-Fi – no cloud. The PC calls (UDP broadcast), this side recognises
 * the call by the account's key, answers with a port, and the PC connects to it. Everything after that is AES-GCM with new keys per connection.
 * Counterpart and description: companion/…/LanLink.cs. Plain Java without Android classes, so the same code is tested against the real companion.
 */
final class LanLink {
    static final int PORT = 47810;
    private static final int NONCE = 16, TAG = 16, MAX = 2 * 1024 * 1024;

    interface Net { void bind(DatagramSocket s) throws Exception; }
    interface Events { void open(); void message(String text); void closed(); }

    private final byte[] key;
    private final Net net;
    private final Events events;
    private final SecureRandom random = new SecureRandom();
    private final ExecutorService out = Executors.newSingleThreadExecutor();
    private volatile boolean on = true;
    private volatile Socket live;
    private volatile DatagramSocket ears;
    private Cipher sender;
    private byte[] sendKey;
    private long sent;

    /** key: 32 bytes derived from the account by the page (HMAC-SHA256(data key, "nexus-lan-v1")). */
    LanLink(byte[] key, Net net, Events events) { this.key = key.clone(); this.net = net; this.events = events; }

    void start() { new Thread(this::listen, "lan-link").start(); }
    boolean connected() { return live != null; }

    void stop() {
        on = false;
        drop();
        DatagramSocket e = ears;
        if (e != null) e.close();
        out.shutdown();
    }
    /** The Wi-Fi changed: listen again there at once instead of waiting for the old socket. */
    void again() { DatagramSocket e = ears; if (live == null && e != null) e.close(); }
    void drop() { Socket s = live; if (s != null) try { s.close(); } catch (Exception ignored) { } }

    void send(String text) {
        final Socket s = live;
        if (s == null || !on) return;
        out.execute(() -> { try { if (s == live) write(s.getOutputStream(), text); } catch (Exception e) { drop(); } });
    }

    private static byte[] proof(byte[] key, String what, byte[]... parts) throws Exception {
        Mac m = Mac.getInstance("HmacSHA256");
        m.init(new SecretKeySpec(key, "HmacSHA256"));
        m.update(what.getBytes(StandardCharsets.US_ASCII));
        for (byte[] p : parts) m.update(p);
        return m.doFinal();
    }

    private void listen() {
        while (on) {
            try (DatagramSocket u = new DatagramSocket(null)) {
                ears = u;
                u.setReuseAddress(true);
                u.setBroadcast(true);
                // A VPN (Tailscale) may forbid choosing the Wi-Fi; without that choice calls of the home network arrive as well.
                try { net.bind(u); } catch (Exception e) { /* not chosen */ }
                u.bind(new InetSocketAddress(PORT));
                u.setSoTimeout(15000);
                byte[] buf = new byte[256];
                while (on) {
                    DatagramPacket p = new DatagramPacket(buf, buf.length);
                    try { u.receive(p); } catch (java.net.SocketTimeoutException e) { break; }      // a fresh socket: the Wi-Fi may have changed
                    if (p.getLength() != 4 + NONCE + TAG || buf[0] != 'N' || buf[1] != 'X' || buf[2] != 'L' || buf[3] != '1') continue;
                    byte[] theirs = Arrays.copyOfRange(buf, 4, 4 + NONCE), tag = Arrays.copyOfRange(buf, 4 + NONCE, 4 + NONCE + TAG);
                    if (!MessageDigest.isEqual(tag, Arrays.copyOf(proof(key, "call", theirs), TAG))) continue;   // another account – or noise
                    meet(u, p, theirs);
                }
            } catch (Exception e) {
                if (on) try { Thread.sleep(400); } catch (InterruptedException ignored) { return; }
            }
        }
    }

    /** Answers one call and serves the connection until it ends (one PC at a time). */
    private void meet(DatagramSocket u, DatagramPacket call, byte[] theirs) throws Exception {
        byte[] mine = new byte[NONCE];
        random.nextBytes(mine);
        try (ServerSocket door = new ServerSocket(0, 2)) {
            door.setSoTimeout(5000);
            byte[] port = {(byte) (door.getLocalPort() >> 8), (byte) door.getLocalPort()};
            ByteBuffer b = ByteBuffer.allocate(4 + NONCE * 2 + 2 + TAG);
            b.put("NXR1".getBytes(StandardCharsets.US_ASCII)).put(theirs).put(mine).put(port).put(proof(key, "reply", theirs, mine, port), 0, TAG);
            u.send(new DatagramPacket(b.array(), b.capacity(), call.getSocketAddress()));
            try (Socket s = door.accept()) {
                door.close();
                if (!s.getInetAddress().equals(call.getAddress())) return;
                s.setTcpNoDelay(true);
                s.setKeepAlive(true);
                s.setSoTimeout(5000);
                DataInputStream in = new DataInputStream(s.getInputStream());
                byte[] which = new byte[NONCE];
                in.readFully(which);
                if (!Arrays.equals(which, theirs)) return;
                byte[] session = proof(key, "keys", theirs, mine), readKey = proof(session, "pc");
                sendKey = proof(session, "phone");
                sender = Cipher.getInstance("AES/GCM/NoPadding");
                sent = 0;
                write(s.getOutputStream(), "hi");
                Cipher reader = Cipher.getInstance("AES/GCM/NoPadding");
                long got = 0;
                boolean open = false;
                try {
                    while (on) {
                        int n = in.readInt();
                        if (n < TAG || n > MAX) return;
                        byte[] data = new byte[n];
                        in.readFully(data);
                        reader.init(Cipher.DECRYPT_MODE, new SecretKeySpec(readKey, "AES"), new GCMParameterSpec(TAG * 8, iv(got++)));
                        String text = new String(reader.doFinal(data), StandardCharsets.UTF_8);
                        if (!open) {
                            if (!text.equals("hi")) return;
                            open = true;
                            s.setSoTimeout(0);
                            live = s;
                            events.open();
                        } else events.message(text);
                    }
                } catch (java.io.IOException e) { /* the PC went away */ }
                finally { live = null; if (open) events.closed(); }
            }
        } catch (java.net.SocketTimeoutException e) { /* the PC did not come; the next call follows */ }
    }

    private static byte[] iv(long n) { return ByteBuffer.allocate(12).putInt(0).putLong(n).array(); }
    private synchronized void write(OutputStream o, String text) throws Exception {
        sender.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(sendKey, "AES"), new GCMParameterSpec(TAG * 8, iv(sent++)));
        byte[] c = sender.doFinal(text.getBytes(StandardCharsets.UTF_8));
        o.write(ByteBuffer.allocate(4 + c.length).putInt(c.length).put(c).array());
        o.flush();
    }
}
