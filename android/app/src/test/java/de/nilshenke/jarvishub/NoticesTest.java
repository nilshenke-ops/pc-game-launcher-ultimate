package de.nilshenke.jarvishub;

import static org.junit.Assert.*;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;

public class NoticesTest {
    @Test public void keepsOnlyGoodOnesSoonestFirst() throws Exception {
        long now = 1_000_000_000_000L;
        JSONArray in = new JSONArray("[{\"id\":\"b\",\"at\":" + (now + 9000) + ",\"title\":\"B\",\"go\":\"javascript:alert(1)\"},{\"id\":\"a\",\"at\":" + (now + 5000) + ",\"title\":\"A\",\"body\":\"x\",\"go\":\"#/friends?tab=live\",\"lat\":53.2,\"lon\":10.4},"
                + "{\"id\":\"old\",\"at\":" + (now - 1) + ",\"title\":\"Alt\"},{\"at\":" + (now + 1) + ",\"title\":\"ohne\"},7]");
        JSONArray l = Notices.clean(in, now);
        assertEquals(2, l.length());
        assertEquals("a", l.getJSONObject(0).getString("id"));
        assertEquals("#/friends?tab=live", l.getJSONObject(0).getString("go"));
        assertEquals(53.2, l.getJSONObject(0).getDouble("lat"), 0.001);
        assertEquals("#/", l.getJSONObject(1).getString("go"));
        assertFalse(l.getJSONObject(1).has("lat"));
    }
    @Test public void weatherLine() throws Exception {
        assertEquals("Jetzt 3 °C, heute -1 bis 6 °C. Regen 70 % – Schirm einpacken.", Notices.line(new JSONObject("{\"current\":{\"temperature_2m\":3.2},\"daily\":{\"temperature_2m_max\":[5.6],\"temperature_2m_min\":[-1.2],\"precipitation_probability_max\":[70]}}")));
    }
}
