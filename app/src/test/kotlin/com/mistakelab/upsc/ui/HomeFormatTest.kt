package com.mistakelab.upsc.ui

import org.junit.Assert.assertEquals
import org.junit.Test

class HomeFormatTest {
    @Test fun timeFormatting() {
        assertEquals("11h 0m",formatMinutes(660))
        assertEquals("2h 5m",formatMinutes(125))
    }
    @Test fun progressIsClamped() {
        assertEquals(0.5f,progressFraction(330,660),0.00001f)
        assertEquals(1f,progressFraction(800,660),0.00001f)
        assertEquals(0f,progressFraction(-5,660),0.00001f)
        assertEquals(0f,progressFraction(200,0),0.00001f)
    }
}
