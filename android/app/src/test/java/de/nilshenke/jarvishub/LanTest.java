package de.nilshenke.jarvishub;

import static org.junit.Assert.*;
import org.junit.Test;

public class LanTest {
    @Test public void magicPacket() {
        byte[] p = Lan.packet("A4:83:e7-5D:10:4C");
        assertEquals(102, p.length);
        for (int i = 0; i < 6; i++) assertEquals((byte) 0xFF, p[i]);
        byte[] mac = {(byte) 0xA4, (byte) 0x83, (byte) 0xE7, 0x5D, 0x10, 0x4C};
        for (int r = 0; r < 16; r++) for (int i = 0; i < 6; i++) assertEquals(mac[i], p[6 + r * 6 + i]);
        for (String bad : new String[]{"", "A4:83", "GG:83:E7:5D:10:4C", "A4:83:E7:5D:10:4C:00"}) assertThrows(IllegalArgumentException.class, () -> Lan.packet(bad));
    }
    @Test public void broadcastAddress() {
        assertArrayEquals(new byte[]{(byte) 192, (byte) 168, (byte) 178, (byte) 255}, Lan.broadcast(new byte[]{(byte) 192, (byte) 168, (byte) 178, 23}, 24));
        assertArrayEquals(new byte[]{10, 0, 3, (byte) 255}, Lan.broadcast(new byte[]{10, 0, 1, 7}, 22));
    }
    @Test public void onlyHomeAddresses() {
        for (String ok : new String[]{"192.168.1.255", "10.0.0.5", "172.16.0.1", "255.255.255.255", "100.101.1.2"}) assertNotNull(ok, Lan.address(ok));
        for (String no : new String[]{"8.8.8.8", "fritz.box", "", null, "192.168.1.256", "127.0.0.1", "172.40.0.1", "192.168.1.1/x"}) assertNull(String.valueOf(no), Lan.address(no));
    }
}
