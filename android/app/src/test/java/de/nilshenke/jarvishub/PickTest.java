package de.nilshenke.jarvishub;

import static org.junit.Assert.*;
import org.junit.Test;

public class PickTest {
    @Test public void acceptBecomesTypes() {
        assertArrayEquals(new String[]{"image/*", "video/*"}, Pick.types(new String[]{"image/*,video/*"}));
        assertArrayEquals(new String[]{"image/png", "image/jpeg"}, Pick.types(new String[]{"image/png", " image/jpeg "}));
        // Endings and "anything": every file is offered, the page checks it.
        assertArrayEquals(new String[]{"*/*"}, Pick.types(new String[]{".json,application/json"}));
        assertArrayEquals(new String[]{"*/*"}, Pick.types(new String[]{""}));
        assertArrayEquals(new String[]{"*/*"}, Pick.types(null));
    }
    @Test public void cameraOnlyForPictures() {
        assertTrue(Pick.camera(new String[]{"image/*", "video/*"}));
        assertFalse(Pick.camera(new String[]{"audio/*"}));
        assertFalse(Pick.camera(new String[]{"*/*"}));
    }
}
