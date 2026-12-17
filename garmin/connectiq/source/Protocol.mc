import Toybox.Lang;
import Toybox.Math;

// OpenHybrid watch protocol v2.
// Plain Connect IQ dictionaries; no JSON parser. All weights use the declared
// display unit and conversion happens once in OpenHybrid on the phone.
module OHProtocol {
    const VERSION = 2;
    const APP_VERSION = "1.0.0";
    const STALE_SECONDS = 21600;
    const MAX_EXERCISES = 10;
    const MAX_SETS_PER_EXERCISE = 20;
    const MAX_TOTAL_SETS = 100;
    const MAX_CACHED_EXERCISES = 24;
    // Completed-result ceilings shared with js/garmin/constants.js. Logging
    // enforces these on-watch so every completion is importable by the phone.
    const MAX_RESULT_EXERCISES = 12;
    const MAX_RESULT_SETS = 120;
    const MAX_DONE_CHUNKS = 12;
    const MAX_DONE_CHUNK_EXERCISES = 2;
    const MAX_DONE_CHUNK_SETS = 12;

    function same(a, b) {
        if (a == null && b == null) { return true; }
        if (a == null || b == null) { return false; }
        if (a instanceof String && b instanceof String) { return a.equals(b); }
        return a == b;
    }

    function isNumeric(value) {
        return value instanceof Number || value instanceof Float || value instanceof Double || value instanceof Long;
    }

    function isInteger(value) {
        if (!isNumeric(value)) { return false; }
        var n = value.toFloat();
        var diff = n - Math.round(n);
        if (diff < 0) { diff = -diff; }
        return diff < 0.0001;
    }

    function asInt(value) {
        if (value == null) { return 0; }
        if (value instanceof Number) { return value; }
        return value.toNumber();
    }

    function asFloat(value) {
        if (value == null) { return 0.0; }
        return value.toDouble();
    }

    function field(dict, key) {
        if (dict == null || !(dict instanceof Dictionary)) { return null; }
        if (dict.hasKey(key)) { return dict[key]; }
        return null;
    }

    function cleanText(value, maxLen) {
        if (!(value instanceof String)) { return null; }
        var s = value;
        if (s.length() == 0 || s.length() > maxLen) { return null; }
        for (var i = 0; i < s.length(); i++) {
            var ch = s.substring(i, i + 1);
            if (ch.equals("\n") || ch.equals("\r") || ch.equals("\t")) { return null; }
        }
        return s;
    }

    function isCleanId(value) {
        if (!(value instanceof String)) { return false; }
        var s = value;
        if (s.length() == 0 || s.length() > 80) { return false; }
        for (var i = 0; i < s.length(); i++) {
            var ch = s.substring(i, i + 1);
            var ok = false;
            if (ch.equals("_") || ch.equals("-") || ch.equals(":") || ch.equals(".") || ch.equals("@")) {
                ok = true;
            } else {
                var code = ch.toUpper().equals(ch.toLower()) == false;
                // letters/digits only: compare upper and lower or numeric range
                if (code) { ok = true; }
                else {
                    // Numeric characters keep upper == lower too; verify against 0-9.
                    for (var d = 0; d < 10; d++) {
                        if (ch.equals(d.toString())) { ok = true; break; }
                    }
                }
            }
            if (!ok) { return false; }
        }
        return true;
    }

    function normaliseUnit(raw) {
        if (!(raw instanceof String)) { return null; }
        if (same(raw, "kg")) { return "kg"; }
        if (same(raw, "lb") || same(raw, "lbs")) { return "lb"; }
        return null;
    }

    function validateSet(raw) {
        if (raw == null || !(raw instanceof Dictionary)) { return null; }
        var id = cleanText(field(raw, "i"), 32);
        if (id == null || !isCleanId(id)) { return null; }
        var mode = field(raw, "m");
        if (mode == null) { mode = "reps"; }
        if (!same(mode, "reps") && !same(mode, "time") && !same(mode, "distance")) { return null; }
        var setType = field(raw, "t");
        if (setType == null) { setType = ""; }
        if (!same(setType, "") && !same(setType, "W") && !same(setType, "D") && !same(setType, "F")) { return null; }
        var loadMode = field(raw, "ld");
        if (loadMode == null) { loadMode = "weighted"; }
        if (!same(loadMode, "weighted") && !same(loadMode, "bodyweight")
            && !same(loadMode, "assisted") && !same(loadMode, "banded")) { return null; }
        var wRaw = field(raw, "w");
        var weight = null;
        if (wRaw != null) {
            if (!isNumeric(wRaw)) { return null; }
            weight = asFloat(wRaw);
            if (weight < 0.0 || weight > 1500.0) { return null; }
        }
        if (same(loadMode, "weighted") && weight == null) { return null; }
        var out = { "i" => id, "ld" => loadMode };
        if (!same(setType, "")) { out["t"] = setType; }
        if (!same(mode, "reps")) { out["m"] = mode; }
        if (weight != null) { out["w"] = weight; }
        if (same(mode, "reps")) {
            var rRaw = field(raw, "r");
            if (!isInteger(rRaw)) { return null; }
            var r = asInt(rRaw);
            if (r < 1 || r > 100) { return null; }
            out["r"] = r;
        } else if (same(mode, "time")) {
            var secRaw = field(raw, "sec");
            if (!isNumeric(secRaw)) { return null; }
            var sec = asFloat(secRaw);
            if (sec <= 0.0 || sec > 86400.0) { return null; }
            out["sec"] = sec;
        } else {
            var distRaw = field(raw, "dist");
            if (!isNumeric(distRaw)) { return null; }
            var dist = asFloat(distRaw);
            if (dist < 1.0 || dist > 100000.0) { return null; }
            out["dist"] = dist;
        }
        var bRaw = field(raw, "b");
        if (bRaw != null) {
            if (!same(bRaw, "each") && !same(bRaw, "total") && !same(bRaw, "per-side")) { return null; }
            out["b"] = bRaw;
        }
        var bandRaw = field(raw, "band");
        if (bandRaw != null) {
            if (!same(bandRaw, "L") && !same(bandRaw, "M") && !same(bandRaw, "H")) { return null; }
            out["band"] = bandRaw;
        }
        var rirRaw = field(raw, "rir");
        if (rirRaw != null) {
            if (!isNumeric(rirRaw)) { return null; }
            var rir = asFloat(rirRaw);
            if (rir < 0.0 || rir > 4.0) { return null; }
            var doubled = rir * 2.0;
            if (doubled - Math.round(doubled) > 0.001 || doubled - Math.round(doubled) < -0.001) { return null; }
            out["rir"] = rir;
        }
        var failRaw = field(raw, "fail");
        if (failRaw != null) {
            if (!(failRaw instanceof Boolean)) { return null; }
            if (failRaw == true) { out["fail"] = true; }
        }
        var tlRaw = field(raw, "tl");
        if (tlRaw != null) {
            var tl = cleanText(tlRaw, 12);
            if (tl == null) { return null; }
            out["tl"] = tl;
        }
        var srcRaw = field(raw, "src");
        if (srcRaw != null) {
            var src = cleanText(srcRaw, 32);
            if (src == null || !isCleanId(src)) { return null; }
            out["src"] = src;
        }
        return out;
    }

    function validatePrev(raw) {
        if (raw == null || !(raw instanceof Dictionary)) { return null; }
        var out = {};
        var wRaw = field(raw, "w");
        if (wRaw != null) {
            if (!isNumeric(wRaw)) { return null; }
            out["w"] = asFloat(wRaw);
        }
        var rRaw = field(raw, "r");
        if (rRaw != null) {
            if (!isInteger(rRaw)) { return null; }
            out["r"] = asInt(rRaw);
        }
        var secRaw = field(raw, "sec");
        if (secRaw != null) {
            if (!isNumeric(secRaw)) { return null; }
            out["sec"] = asFloat(secRaw);
        }
        var rirRaw = field(raw, "rir");
        if (rirRaw != null) {
            if (!isNumeric(rirRaw)) { return null; }
            out["rir"] = asFloat(rirRaw);
        }
        if (out.size() == 0) { return null; }
        return out;
    }

    function validateExercise(raw, isPlan) {
        if (raw == null || !(raw instanceof Dictionary)) { return null; }
        var key = cleanText(field(raw, "k"), 60);
        var name = cleanText(field(raw, "n"), 60);
        if (key == null || name == null) { return null; }
        var rawSets = field(raw, "s");
        if (isPlan) {
            var restRaw = field(raw, "rest");
            if (restRaw == null) { restRaw = 0; }
            if (!isNumeric(restRaw)) { return null; }
            var rest = Math.round(asFloat(restRaw)).toNumber();
            if (rest < 0 || rest > 600) { return null; }
            if (!(rawSets instanceof Array) || rawSets.size() < 1 || rawSets.size() > MAX_SETS_PER_EXERCISE) { return null; }
            var ex = { "k" => key, "n" => name, "rest" => rest, "s" => [] };
            var note = field(raw, "note");
            if (note != null) {
                var cleanNote = cleanText(note, 140);
                if (cleanNote == null) { return null; }
                ex["note"] = cleanNote;
            }
            var group = field(raw, "g");
            if (group != null) {
                var cleanGroup = cleanText(group, 24);
                if (cleanGroup == null) { return null; }
                ex["g"] = cleanGroup;
            }
            var prevRaw = field(raw, "prev");
            if (prevRaw != null) {
                var prev = validatePrev(prevRaw);
                if (prev == null) { return null; }
                ex["prev"] = prev;
            }
            var seen = {};
            for (var i = 0; i < rawSets.size(); i++) {
                var set = validateSet(rawSets[i]);
                if (set == null) { return null; }
                var setId = set["i"];
                if (seen.hasKey(setId)) { return null; }
                seen[setId] = true;
                ex["s"].add(set);
            }
            return ex;
        }
        // Result payload (progress/done): sets may be empty for progress only;
        // caller verifies at least one completed set for done.
        if (!(rawSets instanceof Array) || rawSets.size() > MAX_SETS_PER_EXERCISE) { return null; }
        var outEx = { "k" => key, "n" => name, "s" => [] };
        var seenIds = {};
        for (var j = 0; j < rawSets.size(); j++) {
            var s = validateSet(rawSets[j]);
            if (s == null) { return null; }
            var sid = s["i"];
            if (seenIds.hasKey(sid)) { return null; }
            seenIds[sid] = true;
            outEx["s"].add(s);
        }
        return outEx;
    }

    function validatePlan(raw) {
        if (raw == null || !(raw instanceof Dictionary)) { return null; }
        var v = field(raw, "v");
        var t = field(raw, "t");
        if (!isInteger(v) || asInt(v) != VERSION || !same(t, "plan")) { return null; }
        var pid = field(raw, "pid");
        if (!isCleanId(pid)) { return null; }
        var rev = field(raw, "rev");
        if (!isInteger(rev) || asInt(rev) < 1) { return null; }
        var ts = field(raw, "ts");
        if (!isNumeric(ts) || asFloat(ts) <= 0.0) { return null; }
        var unit = normaliseUnit(field(raw, "unit"));
        if (unit == null) { return null; }
        var title = cleanText(field(raw, "title"), 60);
        if (title == null) { return null; }
        var kind = field(raw, "kind");
        if (kind == null) { kind = "unplanned"; }
        if (!same(kind, "today") && !same(kind, "program") && !same(kind, "routine")
            && !same(kind, "unplanned") && !same(kind, "fixture")) { return null; }
        var rawEx = field(raw, "ex");
        if (!(rawEx instanceof Array) || rawEx.size() < 1 || rawEx.size() > MAX_EXERCISES) { return null; }
        var ex = [];
        var keys = {};
        var totalSets = 0;
        for (var i = 0; i < rawEx.size(); i++) {
            var exercise = validateExercise(rawEx[i], true);
            if (exercise == null) { return null; }
            if (keys.hasKey(exercise["k"])) { return null; }
            keys[exercise["k"]] = true;
            totalSets = totalSets + exercise["s"].size();
            if (totalSets > MAX_TOTAL_SETS) { return null; }
            ex.add(exercise);
        }
        var plan = {
            "v" => VERSION, "t" => "plan", "pid" => pid, "rev" => asInt(rev),
            "ts" => asInt(ts), "unit" => unit, "title" => title, "kind" => kind, "ex" => ex
        };
        var day = field(raw, "day");
        if (day != null) {
            if (!(day instanceof String) || day.length() != 3) { return null; }
            plan["day"] = day;
        }
        var date = field(raw, "date");
        if (date != null) {
            if (!(date instanceof String) || date.length() != 10) { return null; }
            plan["date"] = date;
        }
        var est = field(raw, "est");
        if (est != null) {
            if (!isNumeric(est) || asFloat(est) < 0.0 || asFloat(est) > 600.0) { return null; }
            plan["est"] = Math.round(asFloat(est)).toNumber();
        }
        var cacheRev = field(raw, "cacheRev");
        if (cacheRev != null) {
            if (!isInteger(cacheRev) || asInt(cacheRev) < 0) { return null; }
            plan["cacheRev"] = asInt(cacheRev);
        }
        var ph = field(raw, "ph");
        if (ph != null) {
            if (!(ph instanceof String) || ph.length() == 0 || ph.length() > 32 || !isCleanId(ph)) { return null; }
            plan["ph"] = ph;
        }
        return plan;
    }

    function validatePlanChunk(raw) {
        if (raw == null || !(raw instanceof Dictionary)) { return null; }
        var v = field(raw, "v");
        var t = field(raw, "t");
        if (!isInteger(v) || asInt(v) != VERSION || !same(t, "planChunk")) { return null; }
        var cid = field(raw, "cid");
        if (!isCleanId(cid)) { return null; }
        var idx = field(raw, "i");
        var count = field(raw, "n");
        if (!isInteger(idx) || asInt(idx) < 0 || asInt(idx) > 11) { return null; }
        if (!isInteger(count) || asInt(count) < 1 || asInt(count) > 12) { return null; }
        var meta = field(raw, "plan");
        var rawEx = field(raw, "ex");
        if (meta == null || !(meta instanceof Dictionary) || rawEx == null || !(rawEx instanceof Array)) { return null; }
        if (meta.hasKey("ex") || meta.hasKey("t") || meta.hasKey("v")) { return null; }
        var probe = {};
        for (var i = 0; i < meta.size(); i++) { probe[meta.keys()[i]] = meta[meta.keys()[i]]; }
        probe["v"] = VERSION;
        probe["t"] = "plan";
        probe["ex"] = rawEx;
        var checked = validatePlan(probe);
        if (checked == null) { return null; }
        var metaOut = {};
        for (var j = 0; j < meta.size(); j++) { metaOut[meta.keys()[j]] = meta[meta.keys()[j]]; }
        return {
            "v" => VERSION, "t" => "planChunk", "cid" => cid, "i" => asInt(idx),
            "n" => asInt(count), "plan" => metaOut, "ex" => checked["ex"]
        };
    }

    function mergePlanChunks(chunks) {
        if (!(chunks instanceof Array) || chunks.size() == 0) { return null; }
        var first = chunks[0];
        var total = first["n"];
        if (chunks.size() != total) { return null; }
        var ordered = [];
        for (var i = 0; i < total; i++) { ordered.add(null); }
        for (var j = 0; j < chunks.size(); j++) {
            var c = chunks[j];
            if (!same(c["cid"], first["cid"]) || c["n"] != total) { return null; }
            var idx = c["i"];
            if (idx < 0 || idx >= total || ordered[idx] != null) { return null; }
            ordered[idx] = c;
        }
        var merged = [];
        var byKey = {};
        var firstChunk = null;
        for (var k = 0; k < ordered.size(); k++) {
            var chunk = ordered[k];
            if (chunk == null) { return null; }
            if (k == 0) { firstChunk = chunk; }
            var ex = chunk["ex"];
            for (var e = 0; e < ex.size(); e++) {
                var exercise = ex[e];
                var key = exercise["k"];
                if (byKey.hasKey(key)) {
                    var existing = byKey[key];
                    for (var s = 0; s < exercise["s"].size(); s++) { existing["s"].add(exercise["s"][s]); }
                } else {
                    // Copy the exercise because chunks are also kept in staging.
                    var copy = { "k" => exercise["k"], "n" => exercise["n"], "rest" => exercise["rest"], "s" => [] };
                    if (exercise.hasKey("note")) { copy["note"] = exercise["note"]; }
                    if (exercise.hasKey("g")) { copy["g"] = exercise["g"]; }
                    if (exercise.hasKey("prev")) { copy["prev"] = exercise["prev"]; }
                    for (var q = 0; q < exercise["s"].size(); q++) { copy["s"].add(exercise["s"][q]); }
                    byKey[key] = copy;
                    merged.add(copy);
                }
            }
        }
        if (firstChunk == null) { return null; }
        var meta = firstChunk["plan"];
        var plan = {};
        for (var m = 0; m < meta.size(); m++) { plan[meta.keys()[m]] = meta[meta.keys()[m]]; }
        plan["v"] = VERSION;
        plan["t"] = "plan";
        plan["ex"] = merged;
        return validatePlan(plan);
    }

    function validateConfig(raw) {
        if (raw == null || !(raw instanceof Dictionary)) { return null; }
        var v = field(raw, "v");
        var t = field(raw, "t");
        if (!isInteger(v) || asInt(v) != VERSION || !same(t, "config")) { return null; }
        var rev = field(raw, "rev");
        var ts = field(raw, "ts");
        if (!isInteger(rev) || asInt(rev) < 1) { return null; }
        if (!isNumeric(ts) || asFloat(ts) <= 0.0) { return null; }
        var unit = normaliseUnit(field(raw, "unit"));
        if (unit == null) { return null; }
        var keys = ["restVib", "restWarn", "hr", "activity", "cacheUpcoming"];
        var out = {
            "v" => VERSION, "t" => "config", "rev" => asInt(rev), "ts" => asInt(ts), "unit" => unit
        };
        for (var i = 0; i < keys.size(); i++) {
            var key = keys[i];
            var val = field(raw, key);
            if (!(val instanceof Boolean)) { return null; }
            out[key] = val;
        }
        var ck = field(raw, "ck");
        if (ck != null) {
            if (!(ck instanceof String) || ck.length() > 32 || !isCleanId(ck)) { return null; }
            out["ck"] = ck;
        }
        return out;
    }

    function validateExercises(raw) {
        if (raw == null || !(raw instanceof Dictionary)) { return null; }
        var v = field(raw, "v");
        var t = field(raw, "t");
        if (!isInteger(v) || asInt(v) != VERSION || !same(t, "exercises")) { return null; }
        var rev = field(raw, "rev");
        var ts = field(raw, "ts");
        if (!isInteger(rev) || asInt(rev) < 1) { return null; }
        if (!isNumeric(ts) || asFloat(ts) <= 0.0) { return null; }
        var rawItems = field(raw, "items");
        if (!(rawItems instanceof Array) || rawItems.size() > MAX_CACHED_EXERCISES) { return null; }
        var items = [];
        for (var i = 0; i < rawItems.size(); i++) {
            var itemRaw = rawItems[i];
            if (itemRaw == null || !(itemRaw instanceof Dictionary)) { return null; }
            var n = cleanText(field(itemRaw, "n"), 60);
            if (n == null) { return null; }
            var item = { "n" => n };
            var m = field(itemRaw, "m");
            if (m != null) {
                if (!same(m, "reps") && !same(m, "time") && !same(m, "distance")) { return null; }
                if (!same(m, "reps")) { item["m"] = m; }
            }
            var ld = field(itemRaw, "ld");
            if (ld != null) {
                if (!same(ld, "weighted") && !same(ld, "bodyweight") && !same(ld, "assisted") && !same(ld, "banded")) { return null; }
                if (!same(ld, "weighted")) { item["ld"] = ld; }
            }
            var b = field(itemRaw, "b");
            if (b != null) {
                if (!same(b, "each") && !same(b, "total") && !same(b, "per-side")) { return null; }
                item["b"] = b;
            }
            items.add(item);
        }
        return { "v" => VERSION, "t" => "exercises", "rev" => asInt(rev), "ts" => asInt(ts), "items" => items };
    }

    function validateCacheStart(raw) {
        if (raw == null || !(raw instanceof Dictionary)) { return null; }
        if (!same(field(raw, "t"), "cacheStart")) { return null; }
        if (!isInteger(field(raw, "v")) || asInt(field(raw, "v")) != VERSION) { return null; }
        var rev = field(raw, "rev");
        var count = field(raw, "count");
        if (!isInteger(rev) || asInt(rev) < 1) { return null; }
        if (!isInteger(count) || asInt(count) < 0 || asInt(count) > 6) { return null; }
        var ts = field(raw, "ts");
        if (ts != null && !isNumeric(ts)) { return null; }
        var out = { "v" => VERSION, "t" => "cacheStart", "rev" => asInt(rev), "count" => asInt(count), "ts" => ts == null ? 0 : asInt(ts) };
        var ckey = field(raw, "key");
        if (ckey != null) {
            if (!(ckey instanceof String) || ckey.length() == 0 || ckey.length() > 32 || !isCleanId(ckey)) { return null; }
            out["key"] = ckey;
        }
        return out;
    }

    function validateCacheEnd(raw) {
        if (raw == null || !(raw instanceof Dictionary)) { return null; }
        if (!same(field(raw, "t"), "cacheEnd")) { return null; }
        if (!isInteger(field(raw, "v")) || asInt(field(raw, "v")) != VERSION) { return null; }
        var rev = field(raw, "rev");
        var count = field(raw, "count");
        if (!isInteger(rev) || asInt(rev) < 1) { return null; }
        if (!isInteger(count) || asInt(count) < 0 || asInt(count) > 6) { return null; }
        var out = { "v" => VERSION, "t" => "cacheEnd", "rev" => asInt(rev), "count" => asInt(count) };
        var today = field(raw, "today");
        if (today != null) {
            if (!isCleanId(today)) { return null; }
            out["today"] = today;
        }
        var ckey2 = field(raw, "key");
        if (ckey2 != null) {
            if (!(ckey2 instanceof String) || ckey2.length() == 0 || ckey2.length() > 32 || !isCleanId(ckey2)) { return null; }
            out["key"] = ckey2;
        }
        return out;
    }

    function validateStart(raw) {
        if (raw == null || !(raw instanceof Dictionary)) { return null; }
        if (!same(field(raw, "t"), "start")) { return null; }
        if (!isInteger(field(raw, "v")) || asInt(field(raw, "v")) != VERSION) { return null; }
        var pid = field(raw, "pid");
        var wid = field(raw, "wid");
        if (!isCleanId(pid) || !isCleanId(wid)) { return null; }
        var rev = field(raw, "rev");
        var ts = field(raw, "ts");
        if (!isInteger(rev) || asInt(rev) < 1) { return null; }
        if (!isNumeric(ts) || asFloat(ts) <= 0.0) { return null; }
        return { "v" => VERSION, "t" => "start", "pid" => pid, "wid" => wid, "rev" => asInt(rev), "ts" => asInt(ts) };
    }

    function validateTimer(raw) {
        if (raw == null || !(raw instanceof Dictionary)) { return null; }
        if (!same(field(raw, "t"), "timer")) { return null; }
        if (!isInteger(field(raw, "v")) || asInt(field(raw, "v")) != VERSION) { return null; }
        var wid = field(raw, "wid");
        if (!isCleanId(wid)) { return null; }
        var rev = field(raw, "rev");
        if (!isInteger(rev) || asInt(rev) < 1) { return null; }
        var action = field(raw, "action");
        if (!same(action, "extend") && !same(action, "shorten") && !same(action, "skip") && !same(action, "set")) { return null; }
        var out = { "v" => VERSION, "t" => "timer", "wid" => wid, "rev" => asInt(rev), "action" => action };
        if (same(action, "set")) {
            var sec = field(raw, "sec");
            if (!isNumeric(sec) || asFloat(sec) < 0.0 || asFloat(sec) > 600.0) { return null; }
            out["sec"] = Math.round(asFloat(sec)).toNumber();
        }
        return out;
    }

    function validateAck(raw) {
        if (raw == null || !(raw instanceof Dictionary)) { return null; }
        if (!same(field(raw, "t"), "ack")) { return null; }
        if (!isInteger(field(raw, "v")) || asInt(field(raw, "v")) != VERSION) { return null; }
        var wid = field(raw, "wid");
        if (!isCleanId(wid)) { return null; }
        var rev = field(raw, "rev");
        if (!isInteger(rev) || asInt(rev) < 1) { return null; }
        if (field(raw, "ok") != true) { return null; }
        var ts = field(raw, "ts");
        if (!isNumeric(ts)) { return null; }
        return { "v" => VERSION, "t" => "ack", "wid" => wid, "rev" => asInt(rev), "ts" => asInt(ts), "ok" => true };
    }

    function validateHelloCompat(raw) {
        return raw != null && raw instanceof Dictionary && same(field(raw, "t"), "hello");
    }

    function copyMetaField(meta, out, key) {
        if (meta.hasKey(key)) { out[key] = meta[key]; }
    }

    // Split a finished payload into bounded, deterministic chunks. Every chunk
    // repeats the full metadata and carries at most 2 exercise slices / 12 sets
    // so a completed workout can never exceed the phone message ceiling.
    function buildDoneChunks(payload) {
        if (!(payload instanceof Dictionary)) { return null; }
        var meta = {
            "unit" => payload["unit"], "title" => payload["title"], "kind" => payload["kind"],
            "startedAt" => payload["startedAt"], "endedAt" => payload["endedAt"]
        };
        if (payload.hasKey("skipped")) { meta["skipped"] = payload["skipped"]; }
        copyMetaField(payload, meta, "hr");
        copyMetaField(payload, meta, "act");
        copyMetaField(payload, meta, "ph");
        copyMetaField(payload, meta, "pv");
        var exList = payload["ex"];
        if (!(exList instanceof Array) || exList.size() == 0) { return null; }
        var groupsEx = [];
        var curEx = [];
        var curSets = 0;
        for (var e = 0; e < exList.size(); e++) {
            var exercise = exList[e];
            var sets = exercise["s"];
            if (!(sets instanceof Array) || sets.size() == 0) { return null; }
            var offset = 0;
            while (offset < sets.size()) {
                var slice = [];
                var take = 0;
                while (take < MAX_DONE_CHUNK_SETS && offset + take < sets.size()) {
                    slice.add(sets[offset + take]);
                    take++;
                }
                if (curEx.size() >= MAX_DONE_CHUNK_EXERCISES
                    || (curEx.size() > 0 && curSets + slice.size() > MAX_DONE_CHUNK_SETS)) {
                    groupsEx.add(curEx);
                    curEx = [];
                    curSets = 0;
                }
                curEx.add({ "k" => exercise["k"], "n" => exercise["n"], "s" => slice });
                curSets = curSets + slice.size();
                offset = offset + slice.size();
            }
        }
        if (curEx.size() > 0) { groupsEx.add(curEx); }
        var n = groupsEx.size();
        if (n < 1 || n > MAX_DONE_CHUNKS) { return null; }
        var cid = payload["wid"] + ":" + payload["rev"].toString();
        var chunks = [];
        for (var i = 0; i < groupsEx.size(); i++) {
            var chunkMeta = {
                "unit" => meta["unit"], "title" => meta["title"], "kind" => meta["kind"],
                "startedAt" => meta["startedAt"], "endedAt" => meta["endedAt"]
            };
            for (var k = 0; k < meta.size(); k++) {
                var key = meta.keys()[k];
                chunkMeta[key] = meta[key];
            }
            chunks.add({
                "v" => VERSION, "t" => "doneChunk", "wid" => payload["wid"], "pid" => payload["pid"],
                "rev" => payload["rev"], "ts" => payload["ts"], "cid" => cid,
                "i" => i, "n" => n, "meta" => chunkMeta, "ex" => groupsEx[i]
            });
        }
        return chunks;
    }

    function isStale(plan, nowSeconds) {
        if (plan == null) { return false; }
        var kind = field(plan, "kind");
        if (!same(kind, "today") && !same(kind, "program")) { return false; }
        var ts = field(plan, "ts");
        if (!isNumeric(ts)) { return false; }
        return (nowSeconds - asFloat(ts)) > STALE_SECONDS;
    }
}
