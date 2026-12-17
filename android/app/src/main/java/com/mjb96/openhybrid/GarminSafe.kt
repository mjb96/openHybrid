package com.mjb96.openhybrid

import org.json.JSONArray
import org.json.JSONObject
import org.json.JSONTokener
import java.math.BigDecimal
import java.math.BigInteger

/**
 * Pure validation/normalisation for the OpenHybrid × Garmin bridge.
 *
 * The native layer is a transport only: it owns no workout truth. It does,
 * however, enforce a strict envelope on everything crossing between the WebView
 * and the official Garmin Connect IQ Companion App SDK:
 *   - fixed OpenHybrid watch app id;
 *   - the phone→watch protocol v2 message types only;
 *   - bounded payload size, node count, nesting, string length and key shape;
 *   - only plain JSON/Connect IQ primitives (no arbitrary objects);
 *   - one dictionary from the watch app per incoming message.
 */
object GarminSafe {
    /** Must match js/garmin/constants.js and the Connect IQ manifest. */
    const val APP_ID = "0a1b2c3d4e5f60718293a4b5c6d7e8f9"

    /** Conservative wire limit below the Connect IQ phone-message ceiling. */
    const val MAX_PAYLOAD_CHARS = 12_000
    const val MAX_STRING_CHARS = 600
    const val MAX_KEY_CHARS = 40
    const val MAX_DEPTH = 8
    const val MAX_NODES = 8_000
    const val MAX_ARRAY_ITEMS = 512
    const val MAX_MAP_ENTRIES = 512

    private val OUTBOUND_TYPES = setOf(
        "config", "ping", "cacheStart", "plan", "planChunk", "exercises",
        "cacheEnd", "start", "timer", "ack",
    )
    private val KEY_RE = Regex("^[A-Za-z0-9_]{1,$MAX_KEY_CHARS}$")
    private val DEVICE_ID_RE = Regex("^[0-9]{1,20}$")

    data class PreparedOutbound(
        val type: String,
        val wire: Map<String, Any?>,
    )

    data class OutboundCheck(
        val ok: Boolean,
        val reason: String? = null,
        val prepared: PreparedOutbound? = null,
    )

    private class Budget {
        var nodes = 0
    }

    private val INVALID = Any()

    /** Validate a Garmin device identifier and return its canonical string form. */
    fun canonicalDeviceId(raw: String?): String? {
        val text = raw?.trim() ?: return null
        if (!DEVICE_ID_RE.matches(text)) return null
        val value = text.toLongOrNull() ?: return null
        if (value < 0L) return null
        return value.toString()
    }

    /**
     * Parse and strictly validate a phone→watch payload JSON string. Converts
     * the JSON object into plain Map/List/String/Number/Boolean/null values the
     * Garmin SDK can send to the watch app.
     */
    fun prepareOutbound(raw: String?): OutboundCheck {
        if (raw == null || raw.isEmpty() || raw.length > MAX_PAYLOAD_CHARS) {
            return OutboundCheck(false, "invalid-size")
        }
        val trimmed = raw.trim()
        if (!trimmed.startsWith("{") || !trimmed.endsWith("}")) {
            return OutboundCheck(false, "not-object")
        }
        val obj = try {
            val tokener = JSONTokener(trimmed)
            val parsed = tokener.nextValue()
            if (parsed !is JSONObject) return OutboundCheck(false, "not-object")
            if (tokener.nextClean() != '\u0000') return OutboundCheck(false, "trailing-data")
            parsed
        } catch (_: Exception) {
            return OutboundCheck(false, "invalid-json")
        }
        val budget = Budget()
        val map = objectToMap(obj, 0, budget) ?: return OutboundCheck(false, "invalid-shape")
        val version = (map["v"] as? Number)?.toDouble()
        if (version == null || version != 2.0) return OutboundCheck(false, "unsupported-version")
        val type = map["t"] as? String
        if (type == null || type !in OUTBOUND_TYPES) return OutboundCheck(false, "unsupported-type")
        return OutboundCheck(true, prepared = PreparedOutbound(type, map))
    }

    /**
     * Normalise an incoming watch message list (one Dictionary from the watch
     * app) into JSON text for the WebView. Returns null for malformed data.
     */
    fun encodeIncoming(messages: List<Any?>?): String? {
        if (messages == null || messages.size != 1) return null
        val first = messages[0] as? Map<*, *> ?: return null
        return encodeInboundValue(first)
    }

    /** Encode an allowed Connect IQ primitive graph as JSON, or null if invalid. */
    fun encodeInboundValue(value: Any?): String? {
        val out = StringBuilder()
        val budget = Budget()
        if (!appendInbound(out, value, 0, budget)) return null
        return if (out.length <= MAX_PAYLOAD_CHARS) out.toString() else null
    }

    private fun objectToMap(obj: JSONObject, depth: Int, budget: Budget): Map<String, Any?>? {
        if (depth > MAX_DEPTH) return null
        budget.nodes += 1
        if (budget.nodes > MAX_NODES) return null
        val keys = obj.keys()
        val result = LinkedHashMap<String, Any?>()
        while (keys.hasNext()) {
            val key = keys.next()
            if (key == null || key.length > MAX_KEY_CHARS || !KEY_RE.matches(key)) return null
            if (result.size >= MAX_MAP_ENTRIES) return null
            val value = convertOutbound(obj.opt(key), depth + 1, budget)
            if (value === INVALID) return null
            result[key] = value
        }
        return result
    }

    private fun convertOutbound(value: Any?, depth: Int, budget: Budget): Any? {
        if (value == null || value == JSONObject.NULL) return null
        if (depth > MAX_DEPTH) return INVALID
        budget.nodes += 1
        if (budget.nodes > MAX_NODES) return INVALID
        return when (value) {
            is Boolean -> value
            is String -> cleanOutboundString(value) ?: INVALID
            is JSONObject -> objectToMap(value, depth, budget) ?: INVALID
            is JSONArray -> {
                val size = value.length()
                if (size > MAX_ARRAY_ITEMS) return INVALID
                val list = ArrayList<Any?>(size)
                for (i in 0 until size) {
                    val item = value.opt(i)
                    if (item == null || item == JSONObject.NULL) {
                        list.add(null)
                        continue
                    }
                    val checked = convertOutbound(item, depth + 1, budget)
                    if (checked === INVALID) return INVALID
                    list.add(checked)
                }
                list
            }
            is Int -> value
            is Long -> if (value in Int.MIN_VALUE..Int.MAX_VALUE) value.toInt() else value
            is Short -> value.toInt()
            is Byte -> value.toInt()
            is Float -> numberOrNull(value.toDouble()) ?: INVALID
            is Double -> numberOrNull(value) ?: INVALID
            is BigDecimal -> numberOrNull(value.toDouble()) ?: INVALID
            is BigInteger -> numberOrNull(value.toDouble()) ?: INVALID
            is Number -> numberOrNull(value.toDouble()) ?: INVALID
            else -> INVALID
        }
    }

    /** Strings crossing to the watch must be simple, control-free JSON text. */
    private fun cleanOutboundString(value: String): String? {
        if (value.length > MAX_STRING_CHARS) return null
        for (ch in value) {
            if (ch.code < 0x20 || ch.code == 0x7F) return null
        }
        return value
    }

    /** Bounded numeric values; integral numbers stay Integer/Long for Connect IQ. */
    private fun numberOrNull(number: Double): Any? {
        if (!number.isFinite() || number > 1.0e12 || number < -1.0e12) return null
        val integral = number == Math.rint(number)
        if (integral && number >= Long.MIN_VALUE.toDouble() && number <= Long.MAX_VALUE.toDouble()) {
            val longValue = number.toLong()
            return if (longValue in Int.MIN_VALUE..Int.MAX_VALUE) longValue.toInt() else longValue
        }
        return number
    }

    private fun appendInbound(out: StringBuilder, value: Any?, depth: Int, budget: Budget): Boolean {
        if (value == null) {
            out.append("null")
            return out.length <= MAX_PAYLOAD_CHARS
        }
        if (depth > MAX_DEPTH) return false
        budget.nodes += 1
        if (budget.nodes > MAX_NODES) return false
        return when (value) {
            is Boolean -> { out.append(if (value) "true" else "false"); true }
            is String -> appendJsonString(out, value)
            is Byte -> appendNumber(out, value.toLong())
            is Short -> appendNumber(out, value.toLong())
            is Int -> appendNumber(out, value.toLong())
            is Long -> appendNumber(out, value)
            is Float -> appendNumber(out, value.toDouble())
            is Double -> appendNumber(out, value)
            is BigDecimal -> appendNumber(out, value.toDouble())
            is BigInteger -> appendNumber(out, value.toDouble())
            is Number -> appendNumber(out, value.toDouble())
            is Map<*, *> -> {
                if (value.size > MAX_MAP_ENTRIES) return false
                out.append('{')
                var first = true
                for ((key, nested) in value) {
                    if (key !is String || key.length > MAX_KEY_CHARS || !KEY_RE.matches(key)) return false
                    if (!first) out.append(',')
                    first = false
                    if (!appendJsonString(out, key)) return false
                    out.append(':')
                    if (!appendInbound(out, nested, depth + 1, budget)) return false
                }
                out.append('}')
                out.length <= MAX_PAYLOAD_CHARS
            }
            is Iterable<*> -> {
                val items = value.toList()
                if (items.size > MAX_ARRAY_ITEMS) return false
                out.append('[')
                for ((index, nested) in items.withIndex()) {
                    if (index > 0) out.append(',')
                    if (!appendInbound(out, nested, depth + 1, budget)) return false
                }
                out.append(']')
                out.length <= MAX_PAYLOAD_CHARS
            }
            is Array<*> -> appendInbound(out, value.asList(), depth, budget)
            else -> false
        }
    }

    private fun appendNumber(out: StringBuilder, value: Long): Boolean {
        out.append(value.toString())
        return out.length <= MAX_PAYLOAD_CHARS
    }

    private fun appendNumber(out: StringBuilder, value: Double): Boolean {
        if (!value.isFinite() || value > 1.0e12 || value < -1.0e12) return false
        // JSON does not allow NaN/Infinity; Kotlin's Double.toString is valid
        // JSON for finite values (including exponent notation).
        out.append(value.toString())
        return out.length <= MAX_PAYLOAD_CHARS
    }

    private fun appendJsonString(out: StringBuilder, value: String): Boolean {
        if (value.length > MAX_STRING_CHARS) return false
        out.append('"')
        for (ch in value) {
            val code = ch.code
            when {
                ch == '"' -> out.append("\\\"")
                ch == '\\' -> out.append("\\\\")
                ch == '\b' -> out.append("\\b")
                ch == '\u000C' -> out.append("\\f")
                ch == '\n' -> out.append("\\n")
                ch == '\r' -> out.append("\\r")
                ch == '\t' -> out.append("\\t")
                code < 0x20 || code == 0x7F -> return false
                else -> out.append(ch)
            }
        }
        out.append('"')
        return out.length <= MAX_PAYLOAD_CHARS
    }
}
