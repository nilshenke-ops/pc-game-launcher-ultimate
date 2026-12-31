package de.nilshenke.jarvishub;

import static org.junit.Assert.*;
import org.junit.Test;

public class QuietTest {
    static final String SHA = "2fb983e7066358ceb0622085daa70685af179d54e816cc088bcd234e0bdd85bb";
    @Test public void quietOnlyWhereAndroidAllowsIt() {
        assertTrue(Quiet.may(31, true, 0, 10, SHA));
        assertFalse("Android 11", Quiet.may(30, true, 0, 10, SHA));
        assertFalse("not allowed to install", Quiet.may(34, false, 0, 10, SHA));
        assertFalse("Android asked for this one already: the button instead", Quiet.may(34, true, 10, 10, SHA));
        assertTrue("the next version gets a new try", Quiet.may(34, true, 10, 11, SHA));
        assertFalse("never without a checksum", Quiet.may(34, true, 0, 10, ""));
    }
}
