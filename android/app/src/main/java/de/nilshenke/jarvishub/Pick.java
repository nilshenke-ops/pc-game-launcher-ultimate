package de.nilshenke.jarvishub;

import java.util.ArrayList;
import java.util.List;

/** What a file field of the page accepts, in the words of Android. */
final class Pick {
    private Pick() { }

    /** accept="image/*,video/*" → the types; an ending (".json") or nothing → every file, the page checks it itself. */
    static String[] types(String[] accept) {
        List<String> out = new ArrayList<>();
        if (accept != null) for (String a : accept) for (String part : (a == null ? "" : a).split(",")) {
            String p = part.trim().toLowerCase(java.util.Locale.ROOT);
            if (p.isEmpty()) continue;
            if (!p.contains("/")) return new String[]{"*/*"};
            if (!out.contains(p)) out.add(p);
        }
        return out.isEmpty() ? new String[]{"*/*"} : out.toArray(new String[0]);
    }

    static boolean camera(String[] types) {
        for (String t : types) if (t.startsWith("image/")) return true;
        return false;
    }
}
