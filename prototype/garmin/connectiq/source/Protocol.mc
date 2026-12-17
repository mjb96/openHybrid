import Toybox.Lang;
import Toybox.Math;

// OpenHybrid watch protocol v1.
// Small dictionaries only. All weights in a message use the declared `unit`
// (kg or lb); OpenHybrid converts once at its device boundary using its
// existing toCanonicalWeight()/fromCanonicalWeight() owner.
module OHProtocol {
    const VERSION = 1;
    const FIXTURE_SID = "str_fixture_fr255_upper_a";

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

    function field(dict, stringKey, symbolKey) {
        if (dict == null || !(dict instanceof Dictionary)) { return null; }
        if (dict.hasKey(stringKey)) { return dict[stringKey]; }
        if (symbolKey != null && dict.hasKey(symbolKey)) { return dict[symbolKey]; }
        return null;
    }

    function cleanString(value, maxLen) {
        if (!(value instanceof String)) { return null; }
        var s = value;
        if (s.length() == 0 || s.length() > maxLen) { return null; }
        for (var i = 0; i < s.length(); i++) {
            var ch = s.substring(i, i + 1);
            // Reject control characters; printable ASCII is enough for the prototype protocol.
            if (ch.equals("\n") || ch.equals("\r") || ch.equals("\t")) { return null; }
        }
        return s;
    }

    function normaliseUnit(raw) {
        if (!(raw instanceof String)) { return null; }
        if (same(raw, "kg")) { return "kg"; }
        if (same(raw, "lb") || same(raw, "lbs")) { return "lb"; }
        return null;
    }

    // Validate + normalise one plan message. Returns null when invalid.
    function validatePlan(msg) {
        if (msg == null || !(msg instanceof Dictionary)) { return null; }
        var v = field(msg, "v", :v);
        if (!isInteger(v) || v.toNumber() != VERSION) { return null; }
        var t = field(msg, "t", :t);
        if (!(t instanceof String) || !same(t, "plan")) { return null; }
        var sid = cleanString(field(msg, "sid", :sid), 64);
        if (sid == null || sid.find(" ") != null) { return null; }
        var rev = field(msg, "rev", :rev);
        if (!isInteger(rev) || rev.toNumber() < 1) { return null; }
        var ts = field(msg, "ts", :ts);
        if (!isNumeric(ts) || ts.toNumber() <= 0) { return null; }
        var unit = normaliseUnit(field(msg, "unit", :unit));
        if (unit == null) { return null; }
        var title = cleanString(field(msg, "title", :title), 60);
        if (title == null) { return null; }
        var rawExercises = field(msg, "ex", :ex);
        if (!(rawExercises instanceof Array) || rawExercises.size() < 1 || rawExercises.size() > 12) { return null; }

        var exercises = [];
        for (var i = 0; i < rawExercises.size(); i++) {
            var rawEx = rawExercises[i];
            if (rawEx == null || !(rawEx instanceof Dictionary)) { return null; }
            var name = cleanString(field(rawEx, "n", :n), 40);
            if (name == null) { return null; }
            var rest = field(rawEx, "rest", :rest);
            if (!isNumeric(rest)) { return null; }
            var restSec = Math.round(rest.toFloat()).toNumber();
            if (restSec < 0 || restSec > 600) { return null; }
            var rawSets = field(rawEx, "s", :s);
            if (!(rawSets instanceof Array) || rawSets.size() < 1 || rawSets.size() > 20) { return null; }
            var sets = [];
            for (var j = 0; j < rawSets.size(); j++) {
                var rawSet = rawSets[j];
                if (rawSet == null || !(rawSet instanceof Dictionary)) { return null; }
                var reps = field(rawSet, "r", :r);
                var weight = field(rawSet, "w", :w);
                if (!isInteger(reps) || !isNumeric(weight)) { return null; }
                var r = reps.toNumber();
                if (r < 1 || r > 100) { return null; }
                var w = weight.toDouble();
                if (w < 0.0 || w > 1500.0) { return null; }
                sets.add({ "r" => r, "w" => w });
            }
            exercises.add({ "n" => name, "rest" => restSec, "s" => sets });
        }
        return {
            "v" => VERSION,
            "t" => "plan",
            "sid" => sid,
            "rev" => rev.toNumber(),
            "ts" => ts.toNumber(),
            "unit" => unit,
            "title" => title,
            "ex" => exercises
        };
    }

    function validateAck(msg) {
        if (msg == null || !(msg instanceof Dictionary)) { return null; }
        var v = field(msg, "v", :v);
        if (!isInteger(v) || v.toNumber() != VERSION) { return null; }
        var t = field(msg, "t", :t);
        if (!(t instanceof String) || !same(t, "ack")) { return null; }
        var sid = cleanString(field(msg, "sid", :sid), 64);
        if (sid == null) { return null; }
        var rev = field(msg, "rev", :rev);
        if (!isInteger(rev) || rev.toNumber() < 1) { return null; }
        var ok = field(msg, "ok", :ok);
        if (!(ok instanceof Boolean) || ok != true) { return null; }
        var ts = field(msg, "ts", :ts);
        if (!isNumeric(ts)) { return null; }
        return { "v" => VERSION, "t" => "ack", "sid" => sid, "rev" => rev.toNumber(), "ts" => ts.toNumber(), "ok" => true };
    }

    // Bundled two-exercise fixture for simulator work while phone transfer is wired.
    // Two exercises, two sets each; 90 s and 60 s rest.
    function fixturePlan(nowSeconds) {
        return {
            "v" => VERSION,
            "t" => "plan",
            "sid" => FIXTURE_SID,
            "rev" => 1,
            "ts" => nowSeconds,
            "unit" => "kg",
            "title" => "Upper A",
            "ex" => [
                { "n" => "Bench Press", "rest" => 90, "s" => [
                    { "r" => 8, "w" => 60.0 },
                    { "r" => 8, "w" => 60.0 }
                ] },
                { "n" => "Dumbbell Row", "rest" => 60, "s" => [
                    { "r" => 10, "w" => 24.0 },
                    { "r" => 10, "w" => 24.0 }
                ] }
            ]
        };
    }
}
