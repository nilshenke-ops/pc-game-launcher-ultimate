package de.nilshenke.jarvishub;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.LinkAddress;
import android.net.LinkProperties;
import android.net.Network;
import android.net.NetworkCapabilities;

import java.net.ConnectException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Wake-on-LAN straight from the phone: the magic packet goes into the Wi-Fi the phone is in – no cloud, no router login, no account.
 * Android would send it over mobile data when that is the default connection (and it would vanish there), so every socket is bound to the
 * Wi-Fi/LAN network. Also answers "is it on?" by knocking at a few ports.
 */
final class Lan {
    private Lan() { }

    /** 6 × FF and 16 × the MAC address = 102 bytes. */
    static byte[] packet(String mac) {
        String hex = mac.replaceAll("[:\\-]", "");
        if (!hex.matches("[0-9A-Fa-f]{12}")) throw new IllegalArgumentException("mac");
        byte[] out = new byte[102];
        for (int i = 0; i < 6; i++) out[i] = (byte) 0xFF;
        for (int i = 6; i < 102; i++) out[i] = (byte) Integer.parseInt(hex.substring((i % 6) * 2, (i % 6) * 2 + 2), 16);
        return out;
    }

    /** The last address of a network: 192.168.178.23/24 -> 192.168.178.255. */
    static byte[] broadcast(byte[] ip, int prefix) {
        byte[] out = ip.clone();
        for (int bit = prefix; bit < 32; bit++) out[bit / 8] |= (byte) (0x80 >> (bit % 8));
        return out;
    }

    /** Only addresses inside a home network (or its broadcast) – never something on the internet. */
    static boolean isHome(byte[] b) {
        int a = b[0] & 255, c = b[1] & 255;
        return b.length == 4 && (a == 10 || (a == 172 && c >= 16 && c < 32) || (a == 192 && c == 168) || (a == 100 && c >= 64 && c < 128) || (a == 169 && c == 254) || (a == 255 && c == 255));
    }

    /** Numbers only: nothing is looked up, so a name can never lead somewhere else. Null when it is not an address of a home network. */
    static InetAddress address(String text) {
        if (text == null || !text.matches("\\d{1,3}(\\.\\d{1,3}){3}")) return null;
        try {
            byte[] b = new byte[4];
            String[] p = text.split("\\.");
            for (int i = 0; i < 4; i++) { int n = Integer.parseInt(p[i]); if (n > 255) return null; b[i] = (byte) n; }
            return isHome(b) ? InetAddress.getByAddress(b) : null;
        } catch (Exception e) { return null; }
    }

    static List<Network> homeNetworks(ConnectivityManager cm) {
        List<Network> out = new ArrayList<>();
        for (Network n : cm.getAllNetworks()) {
            NetworkCapabilities c = cm.getNetworkCapabilities(n);
            if (c != null && !c.hasTransport(NetworkCapabilities.TRANSPORT_VPN) && (c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) || c.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET))) out.add(n);
        }
        return out;
    }

    /** Returns null when the packets went out, otherwise what is missing: "no-wifi", "mac" or "send". */
    static String wake(Context ctx, String mac, String addr, int port, int count) {
        byte[] data;
        try { data = packet(mac); } catch (IllegalArgumentException e) { return "mac"; }
        ConnectivityManager cm = (ConnectivityManager) ctx.getSystemService(Context.CONNECTIVITY_SERVICE);
        InetAddress own = address(addr);
        List<Network> nets = homeNetworks(cm);
        boolean sent = false;
        for (Network n : nets) {
            Set<InetAddress> to = new LinkedHashSet<>();
            if (own != null) to.add(own);
            try {
                LinkProperties lp = cm.getLinkProperties(n);
                if (lp != null) for (LinkAddress a : lp.getLinkAddresses())
                    if (a.getAddress() instanceof Inet4Address) to.add(InetAddress.getByAddress(broadcast(a.getAddress().getAddress(), a.getPrefixLength())));
                to.add(InetAddress.getByAddress(new byte[]{-1, -1, -1, -1}));
            } catch (Exception ignored) { /* the own address is still tried */ }
            sent |= send(n, data, to, port, count);
        }
        // Not in the Wi-Fi, but through a VPN into the home network (WireGuard, Tailscale): only a given address can get there.
        if (nets.isEmpty() && own != null) { Set<InetAddress> to = new LinkedHashSet<>(); to.add(own); sent = send(null, data, to, port, count); }
        return sent ? null : nets.isEmpty() ? "no-wifi" : "send";
    }

    private static boolean send(Network n, byte[] data, Set<InetAddress> to, int port, int count) {
        boolean ok = false;
        try (DatagramSocket s = new DatagramSocket()) {
            s.setBroadcast(true);
            if (n != null) try { n.bindSocket(s); } catch (Exception e) { /* a VPN (Tailscale) forbids choosing: the usual way leads there too */ }
            for (int i = 0; i < count; i++) {
                for (InetAddress a : to) {
                    // 9 is the usual port, some devices listen at 7
                    for (int p : port == 9 ? new int[]{9, 7} : new int[]{port})
                        try { s.send(new DatagramPacket(data, data.length, a, p)); ok = true; } catch (Exception ignored) { /* the next address */ }
                }
                if (i + 1 < count) Thread.sleep(120);
            }
        } catch (Exception ignored) { /* reported by the result */ }
        return ok;
    }

    /** Milliseconds until the device answered, or -1. A refused connection is an answer too – somebody is there. */
    static int ping(Context ctx, String ip, int[] ports) {
        InetAddress a = address(ip);
        if (a == null) return -1;
        ConnectivityManager cm = (ConnectivityManager) ctx.getSystemService(Context.CONNECTIVITY_SERVICE);
        List<Network> nets = homeNetworks(cm);
        // All ports at once: the first answer counts, and a device that is off costs one second instead of one per port.
        final long t0 = System.nanoTime();
        final Network net = nets.isEmpty() ? null : nets.get(0);
        java.util.concurrent.ExecutorService pool = java.util.concurrent.Executors.newFixedThreadPool(ports.length + 1);
        java.util.concurrent.CompletionService<Integer> done = new java.util.concurrent.ExecutorCompletionService<>(pool);
        try {
            for (final int p : ports) done.submit(() -> {
                try (Socket s = new Socket()) {
                    if (net != null) try { net.bindSocket(s); } catch (Exception e) { /* as above */ }
                    s.connect(new InetSocketAddress(a, p), 900);
                    return ms(t0);
                } catch (ConnectException e) { return String.valueOf(e.getMessage()).contains("ECONNREFUSED") ? ms(t0) : -1; }
                catch (Exception e) { return -1; }
            });
            done.submit(() -> { try { return a.isReachable(900) ? ms(t0) : -1; } catch (Exception e) { return -1; } });
            for (int i = 0; i <= ports.length; i++) {
                java.util.concurrent.Future<Integer> f = done.poll(1500, java.util.concurrent.TimeUnit.MILLISECONDS);
                if (f == null) break;
                int r = f.get();
                if (r >= 0) return r;
            }
        } catch (Exception ignored) { /* off */ }
        finally { pool.shutdownNow(); }
        return -1;
    }
    private static int ms(long t0) { return (int) Math.max(1, (System.nanoTime() - t0) / 1_000_000); }
}
