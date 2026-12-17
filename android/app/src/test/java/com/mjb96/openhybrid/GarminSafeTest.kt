package com.mjb96.openhybrid

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class GarminSafeTest {

    @Test
    fun acceptsProtocolV2OutboundMessagesAndConvertsWireTypes() {
        val raw = """{"v":2,"t":"planChunk","pid":"program:act:1:thu","rev":3,"ts":1797487200,"unit":"kg","chunk":{"i":0,"n":2,"plan":{"v":2,"t":"plan","pid":"program:act:1:thu","rev":3,"ts":1797487200,"unit":"kg","title":"Upper A","kind":"program","ex":[{"k":"Bench Press","n":"Bench Press","rest":90,"s":[{"i":"e0s0","r":8,"w":60.0},{"i":"e0s1","w":62.5,"r":6,"rir":0}]}]}}}"""
        val checked = GarminSafe.prepareOutbound(raw)
        assertTrue(checked.reason ?: "", checked.ok)
        val prepared = checked.prepared
        assertNotNull(prepared)
        assertEquals("planChunk", prepared!!.type)
        assertEquals(2, prepared.wire["v"])
        assertEquals("planChunk", prepared.wire["t"])
        @Suppress("UNCHECKED_CAST")
        val chunk = prepared.wire["chunk"] as Map<String, Any?>
        @Suppress("UNCHECKED_CAST")
        val plan = chunk["plan"] as Map<String, Any?>
        @Suppress("UNCHECKED_CAST")
        val ex = (plan["ex"] as List<Any?>)[0] as Map<String, Any?>
        @Suppress("UNCHECKED_CAST")
        val sets = ex["s"] as List<Any?>
        assertEquals(8, (sets[0] as Map<String, Any?>)["r"])
        assertEquals(60, (sets[0] as Map<String, Any?>)["w"])
        assertEquals(62.5, (sets[1] as Map<String, Any?>)["w"])
        assertEquals(0, (sets[1] as Map<String, Any?>)["rir"])

        // Null JSON values are valid protocol shape (semantic validation is JS/watch).
        assertTrue(GarminSafe.prepareOutbound("""{"v":2,"t":"config","unit":null}""").ok)
        // Cache/config identity keys and plan hashes are accepted wire fields.
        assertTrue(GarminSafe.prepareOutbound("""{"v":2,"t":"config","rev":2,"ts":1,"unit":"kg","ck":"b499468b","restVib":true,"restWarn":true,"hr":true,"activity":true,"cacheUpcoming":true}""").ok)
        assertTrue(GarminSafe.prepareOutbound("""{"v":2,"t":"cacheStart","rev":3,"ts":1,"count":1,"key":"f899d3dd"}""").ok)
        assertTrue(GarminSafe.prepareOutbound("""{"v":2,"t":"plan","pid":"routine:r1","rev":3,"ts":1,"ph":"9bd4bc18","unit":"kg","title":"A","kind":"routine","ex":[]}""").ok)
    }

    @Test
    fun rejectsMalformedOrUnsupportedOutboundPayloads() {
        val bad = listOf(
            null,
            "",
            "[]",
            "\"string\"",
            "{",
            """{"v":1,"t":"plan"}""",
            """{"v":2,"t":"hello"}""",
            """{"v":2,"t":"progress"}""",
            """{"v":2,"t":"eval","x":1}""",
            """{"v":2,"t":"ack","bad-key":1}""",
            """{"v":2,"t":"ack","x":"line\nbreak"}""",
            """{"v":2,"t":"ack","x":1e30}""",
            """{"v":2,"t":"ack"} trailing""",
            "{\"v\":2,\"t\":\"ack\",\"x\":\"" + "a".repeat(700) + "\"}",
            """{"v":2,"t":"ack","x":""" + "[".repeat(20) + "1" + "]".repeat(20) + "}",
            "{\"v\":2,\"t\":\"ack\",\"x\":\"" + "a".repeat(12_001) + "\"}",
        )
        for (payload in bad) {
            assertFalse("should reject: $payload", GarminSafe.prepareOutbound(payload).ok)
        }
    }

    @Test
    fun canonicalDeviceId() {
        assertEquals("1234567890", GarminSafe.canonicalDeviceId(" 1234567890 "))
        assertEquals("0", GarminSafe.canonicalDeviceId("000"))
        assertNull(GarminSafe.canonicalDeviceId(null))
        assertNull(GarminSafe.canonicalDeviceId(""))
        assertNull(GarminSafe.canonicalDeviceId("-1"))
        assertNull(GarminSafe.canonicalDeviceId("12a"))
        assertNull(GarminSafe.canonicalDeviceId("123456789012345678901"))
    }

    @Test
    fun encodesIncomingWatchDictionaryToBoundedJson() {
        val dict = linkedMapOf<String, Any?>(
            "v" to 2,
            "t" to "hello",
            "ts" to 1797487200L,
            "app" to "1.0.0",
            "proto" to 2,
            "unit" to "kg",
            "caps" to listOf("v2", "rir", "hr", "activity", "chunk"),
            "state" to "idle",
            "cacheRev" to 4,
        )
        val encoded = GarminSafe.encodeIncoming(listOf(dict))
        assertNotNull(encoded)
        assertTrue(encoded!!.startsWith("{\"v\":2,\"t\":\"hello\""))
        assertTrue(encoded.contains("\"caps\":[\"v2\",\"rir\",\"hr\",\"activity\",\"chunk\"]"))
    }

    @Test
    fun encodesIncomingDoneChunkWithinBounds() {
        val chunk = linkedMapOf<String, Any?>(
            "v" to 2, "t" to "doneChunk", "wid" to "gw_1", "pid" to "routine:r1",
            "rev" to 8, "ts" to 1797497000L, "cid" to "gw_1:8", "i" to 0, "n" to 1,
            "meta" to linkedMapOf<String, Any?>(
                "unit" to "kg", "title" to "Upper A", "kind" to "routine",
                "startedAt" to 1797496000L, "endedAt" to 1797497000L,
                "act" to linkedMapOf("rec" to true, "saved" to true),
            ),
            "ex" to listOf(linkedMapOf<String, Any?>(
                "k" to "Bench Press", "n" to "Bench Press",
                "s" to listOf(linkedMapOf<String, Any?>("i" to "e0s0", "w" to 60.0, "r" to 8)),
            )),
        )
        val encoded = GarminSafe.encodeIncoming(listOf(chunk))
        assertNotNull(encoded)
        assertTrue(encoded!!.contains("\"t\":\"doneChunk\""))
        assertTrue(GarminSafe.encodeIncoming(listOf(chunk))!!.length <= GarminSafe.MAX_PAYLOAD_CHARS)
    }

    @Test
    fun rejectsNonDictionaryOrUnsafeIncomingValues() {
        assertNull(GarminSafe.encodeIncoming(null))
        assertNull(GarminSafe.encodeIncoming(emptyList()))
        assertNull(GarminSafe.encodeIncoming(listOf("string")))
        assertNull(GarminSafe.encodeIncoming(listOf(linkedMapOf("t" to "done"), linkedMapOf("t" to "extra"))))
        assertNull(GarminSafe.encodeIncoming(listOf(linkedMapOf("bad-key" to 1))))
        assertNull(GarminSafe.encodeIncoming(listOf(linkedMapOf("t" to "done", "x" to Any()))))
        assertNull(GarminSafe.encodeIncoming(listOf(linkedMapOf("t" to "done", "x" to Double.NaN))))
        assertNull(GarminSafe.encodeIncoming(listOf(linkedMapOf("t" to "done", "x" to "a".repeat(700)))))
        assertNull(GarminSafe.encodeIncoming(listOf(linkedMapOf("t" to "done", "x" to listOf(*Array(600) { 1 })))))
        var nested: Any = 1
        repeat(12) { nested = mapOf("x" to nested) }
        assertNull(GarminSafe.encodeIncoming(listOf(nested as Map<*, *>)))
    }
}
