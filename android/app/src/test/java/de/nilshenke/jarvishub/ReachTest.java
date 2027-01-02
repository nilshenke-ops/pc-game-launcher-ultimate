package de.nilshenke.jarvishub;

import static org.junit.Assert.*;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;

import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

import okhttp3.OkHttpClient;
import okhttp3.Response;
import okhttp3.WebSocket;
import okhttp3.WebSocketListener;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;

public class ReachTest {
    @Test public void onlyFriendsAndOnlyRealCalls() throws Exception {
        JSONArray f = new JSONArray("[{\"c\":\"ABCDEF\",\"n\":\"Ben\"}]");
        assertEquals("Ben", Post.friend(f, "ABCDEF")); assertNull(Post.friend(f, "ZZZZZZ")); assertNull(Post.friend(f, ""));
        JSONObject c = new JSONObject().put("a", "call").put("k", "offer").put("id", "mabc12345").put("sdp", "v=0 x");
        assertTrue(Post.isCall(c)); assertFalse(Post.isCall(new JSONObject(c.toString()).put("k", "end"))); assertFalse(Post.isCall(new JSONObject(c.toString()).put("sdp", "x")));
    }
    @Test public void readsWhatThePcSealed() throws Exception {
        // made by WebPushService.SealApp (the same example is in WebPushTests.cs)
        String key = "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f", text = "AAECAwQFBgcICQoLPCCicrGJpzm3Y9PkxocUAuKyp1KVCSsVX13FRplLLJBgZIzGnvEiqESUT5C1CaWdGzZOhwCryZAIRcQ6";
        JSONObject o = Post.open(key, text, 1_000_000L);
        assertNotNull(o); assertEquals("Download fertig: Ä", o.getString("title"));
        assertNull("too old", Post.open(key, text, 9_000_000L)); assertNull("another key", Post.open(key.replace("00", "01"), text, 1_000_000L)); assertNull(Post.open(key, "AAAA", 1_000_000L));
    }
    @Test public void groupsAndQuestionsGoToTheRightPage() throws Exception {
        JSONObject g = new JSONObject().put("a", "gm").put("c", "ABCDEF").put("r", "ZZZZZZ").put("e", "x"), q = new JSONObject().put("a", "ask").put("g", "Minecraft").put("w", "Jetzt").put("c", "ABCDEF");
        assertTrue(Post.keeps(g)); assertTrue(Post.keeps(q)); assertEquals("#/gruppen?g=ZZZZZZ", Post.go(g)); assertEquals("#/friends?tab=live", Post.go(new JSONObject(g.toString()).put("r", "../x")));
        assertEquals("Ben: Hast du Zeit?", Post.title(q, "Ben")); assertEquals("Minecraft · Jetzt", Post.body(q)); assertEquals("Ben: Ja, ich bin dabei", Post.title(new JSONObject().put("a", "ans").put("v", "yes"), "Ben"));
    }
    @Test public void sizesForTheCall() {
        assertArrayEquals(new int[]{720, 1600}, Screen.size(1080, 2400)); assertArrayEquals(new int[]{1600, 720}, Screen.size(2400, 1080)); assertArrayEquals(new int[]{480, 800}, Screen.size(480, 800));
    }
    @Test public void theDoorGreetsAnswersAndComesBack() throws Exception {
        BlockingQueue<String> got = new LinkedBlockingQueue<>(); BlockingQueue<WebSocket> lines = new LinkedBlockingQueue<>(); BlockingQueue<String> heard = new LinkedBlockingQueue<>();
        WebSocketListener room = new WebSocketListener() {
            @Override public void onOpen(WebSocket w, Response r) { lines.add(w); w.send("{\"t\":\"hello\",\"seat\":0,\"peers\":[]}"); }
            @Override public void onMessage(WebSocket w, String t) { got.add(t); }
            @Override public void onClosing(WebSocket w, int c, String why) { w.close(1000, null); }
        };
        try (MockWebServer s = new MockWebServer()) {
            s.enqueue(new MockResponse().withWebSocketUpgrade(room)); s.enqueue(new MockResponse().withWebSocketUpgrade(room));
            Door d = new Door(new OkHttpClient(), s.url("/ws").toString(), "{\"a\":\"st\",\"aw\":1}", (m, from) -> heard.add(m.optString("x") + from));
            d.start();
            assertTrue(got.poll(5, TimeUnit.SECONDS).contains("\"aw\":1"));
            WebSocket w = lines.poll(5, TimeUnit.SECONDS);
            w.send("{\"t\":\"peers\",\"peers\":[]}"); assertNotNull("greets who comes in", got.poll(5, TimeUnit.SECONDS));
            w.send("{\"t\":\"msg\",\"from\":3,\"d\":{\"x\":\"hi\"}}"); assertEquals("hi3", heard.poll(5, TimeUnit.SECONDS));
            assertTrue(d.send(new JSONObject().put("ok", 1), 3)); assertTrue(got.poll(5, TimeUnit.SECONDS).contains("\"to\":3"));
            w.close(1001, "restart");
            assertNotNull("back again by itself", lines.poll(8, TimeUnit.SECONDS)); assertNotNull(got.poll(5, TimeUnit.SECONDS));
            d.stop(); assertFalse(d.isOpen());
        }
    }
}
