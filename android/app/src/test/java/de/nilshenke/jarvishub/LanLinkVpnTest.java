package de.nilshenke.jarvishub;

import static org.junit.Assert.*;
import org.junit.Test;

import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.util.Arrays;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** With a VPN like Tailscale Android forbids an app to choose the Wi-Fi itself (EPERM). The PC must be found all the same. */
public class LanLinkVpnTest {
    @Test(timeout = 15000) public void answersThePcAlthoughTheWifiCannotBeChosen() throws Exception {
        byte[] key = new byte[32], nonce = new byte[16];
        Arrays.fill(key, (byte) 7); Arrays.fill(nonce, (byte) 9);
        LanLink l = new LanLink(key, s -> { throw new java.io.IOException("Binding socket to network failed: EPERM"); }, new LanLink.Events() {
            @Override public void open() { } @Override public void message(String t) { } @Override public void closed() { }
        });
        l.start();
        try (DatagramSocket pc = new DatagramSocket()) {
            Mac m = Mac.getInstance("HmacSHA256");
            m.init(new SecretKeySpec(key, "HmacSHA256"));
            m.update("call".getBytes("US-ASCII")); m.update(nonce);
            byte[] call = new byte[36];
            System.arraycopy("NXL1".getBytes("US-ASCII"), 0, call, 0, 4); System.arraycopy(nonce, 0, call, 4, 16); System.arraycopy(m.doFinal(), 0, call, 20, 16);
            DatagramPacket answer = new DatagramPacket(new byte[200], 200);
            pc.setSoTimeout(500);
            boolean got = false;
            for (int i = 0; i < 10 && !got; i++) {
                pc.send(new DatagramPacket(call, call.length, InetAddress.getLoopbackAddress(), LanLink.PORT));
                try { pc.receive(answer); got = true; } catch (java.net.SocketTimeoutException | java.net.PortUnreachableException e) { /* again */ }
            }
            assertTrue("no answer to the PC", got);
            assertEquals("NXR1", new String(answer.getData(), 0, 4, "US-ASCII"));
        } finally { l.stop(); }
    }
}
