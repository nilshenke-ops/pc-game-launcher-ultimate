package de.nilshenke.jarvishub;

import org.json.JSONArray;
import org.json.JSONObject;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Base64;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/** What may come through a door, checked before anything is shown. Plain Java, tested without a phone. */
final class Post {
    private Post() { }
    static final int MAX = 200;

    /** The friend's name as the person here knows it, or null: not a friend. */
    static String friend(JSONArray friends, String code) {
        for (int i = 0; friends != null && i < friends.length(); i++) { JSONObject f = friends.optJSONObject(i); if (f != null && !code.isEmpty() && code.equals(f.optString("c"))) return cut(f.optString("n", code), 40); }
        return null;
    }
    static boolean isCall(JSONObject d) { return "call".equals(d.optString("a")) && "offer".equals(d.optString("k")) && d.optString("sdp").startsWith("v=0") && d.optString("sdp").length() <= 6000 && d.optString("id").matches("[a-z0-9]{6,20}"); }
    /** Kept until the page is open: chat, invitations. */
    static boolean keeps(JSONObject d) { return Arrays.asList("chat", "inv", "vc", "ra", "gm", "gi", "ask", "ans").contains(d.optString("a")); }
    static String title(JSONObject d, String name) { String a = d.optString("a"); switch (a) {
            case "gm": return name + " hat in eurer Gruppe geschrieben";
            case "gi": return name + " lädt dich in eine Gruppe ein";
            case "ask": return name + ": Hast du Zeit?";
            case "ans": return name + ": " + ("yes".equals(d.optString("v")) ? "Ja, ich bin dabei" : "later".equals(d.optString("v")) ? "Später" : "Nein");
            default: break;
        }
        return "inv".equals(a) ? name + " lädt dich zu einem Spiel ein" : "vc".equals(a) ? name + " holt dich in den Sprachkanal" : name; }
    static String body(JSONObject d) { String a = d.optString("a"); return cut("chat".equals(a) ? d.optString("x") : "gi".equals(a) ? d.optString("o") : "ask".equals(a) ? d.optString("g") + (d.optString("w").isEmpty() ? "" : " · " + d.optString("w")) : "ans".equals(a) ? "Antwort auf deine Frage" : "Tippen zum Öffnen.", 300); }
    static String go(JSONObject d) { return "gm".equals(d.optString("a")) && d.optString("r").matches("[A-HJ-NP-Z2-9]{6}") ? "#/gruppen?g=" + d.optString("r") : "#/friends?tab=live" + ("chat".equals(d.optString("a")) ? "&chat=" + d.optString("c") : ""); }
    static String cut(String s, int n) { return s.length() > n ? s.substring(0, n) : s; }

    /** A message of the PC: base64(iv 12, AES-256-GCM). Null: not from our PC, or older than an hour. */
    static JSONObject open(String keyHex, String text, long now) {
        try {
            byte[] all = Base64.getDecoder().decode(text), key = new byte[32];
            for (int i = 0; i < 32; i++) key[i] = (byte) Integer.parseInt(keyHex.substring(i * 2, i * 2 + 2), 16);
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, all, 0, 12));
            JSONObject o = new JSONObject(new String(c.doFinal(all, 12, all.length - 12), StandardCharsets.UTF_8));
            return Math.abs(now - o.optLong("at")) > 3_600_000L ? null : o;
        } catch (Exception e) { return null; }
    }
}
