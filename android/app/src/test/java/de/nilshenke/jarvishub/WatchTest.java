package de.nilshenke.jarvishub;

import static org.junit.Assert.*;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;

public class WatchTest {
    @Test public void onlyAChangeFromOffToOnIsNews() {
        assertTrue(Watch.cameOn(true, false, true));
        assertFalse("first look", Watch.cameOn(false, false, true));
        assertFalse(Watch.cameOn(true, true, true));
        assertFalse(Watch.cameOn(true, false, false));
    }
    @Test public void readsSteamsPrice() throws Exception {
        assertEquals(3899, Watch.price(new JSONObject("{\"1245620\":{\"success\":true,\"data\":{\"price_overview\":{\"currency\":\"EUR\",\"initial\":5999,\"final\":3899}}}}"), 1245620));
        assertEquals(-1, Watch.price(new JSONObject("{\"1\":{\"success\":true,\"data\":[]}}"), 1));
    }
    @Test public void keepsOnlyGoodWishes() throws Exception {
        assertEquals(1, Watch.clean(new JSONArray("[{\"app\":1,\"max\":999,\"name\":\"A\"},{\"app\":0,\"max\":1,\"name\":\"B\"},{\"app\":2,\"name\":\"C\"},5]")).length());
    }
}
