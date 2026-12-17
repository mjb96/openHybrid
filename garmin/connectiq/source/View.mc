import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.Time;
import Toybox.WatchUi;

class OHView extends WatchUi.View {
    // Studio dark tokens: warm charcoal, paper text, restrained teal.
    const COL_BG = 0x151614;
    const COL_SURFACE = 0x20231F;
    const COL_DIVIDER = 0x353A33;
    const COL_TEXT = 0xF3F2ED;
    const COL_TEXT2 = 0xB4B9B0;
    const COL_ACCENT = 0x9FE4CF;
    const COL_ACTION = 0x0C7E6D;
    const COL_WARN = 0xFBBF24;
    const COL_OK = 0x34D399;
    const COL_DANGER = 0xF87171;

    var _c;
    var _tiny;
    var _body;
    var _bodyBold;
    var _title;
    var _big;
    var _huge;
    var _ready;

    function initialize(controller) {
        View.initialize();
        _c = controller;
        _ready = false;
    }

    function loadFonts() {
        if (_ready) { return; }
        _tiny = WatchUi.loadResource(Rez.Fonts.Tiny);
        _body = WatchUi.loadResource(Rez.Fonts.Body);
        _bodyBold = WatchUi.loadResource(Rez.Fonts.BodyBold);
        _title = WatchUi.loadResource(Rez.Fonts.Title);
        _big = WatchUi.loadResource(Rez.Fonts.Big);
        _huge = WatchUi.loadResource(Rez.Fonts.Huge);
        _ready = true;
    }

    function onLayout(dc as Graphics.Dc) as Void {
        loadFonts();
    }

    function same(a, b) { return OHProtocol.same(a, b); }

    function fitWidth(dc, value, font, maxWidth) {
        var s = value == null ? "" : value.toString();
        if (dc.getTextWidthInPixels(s, font) <= maxWidth) { return s; }
        while (s.length() > 2 && dc.getTextWidthInPixels(s + "..", font) > maxWidth) {
            s = s.substring(0, s.length() - 1);
        }
        return s + "..";
    }

    function fit(value, maxChars) {
        if (value == null) { return ""; }
        var s = value.toString();
        if (s.length() <= maxChars) { return s; }
        if (maxChars <= 2) { return s.substring(0, maxChars); }
        return s.substring(0, maxChars - 2) + "..";
    }

    function center(dc, y, font, color, value) {
        var h = Graphics.getFontHeight(font);
        var cy = y + h / 2.0;
        var dy = cy - 130.0;
        var inner = 130.0 * 130.0 - dy * dy;
        var chord = inner > 0.0 ? 2.0 * Math.sqrt(inner) : 80.0;
        var maxW = chord - 16.0;
        var s = fitWidth(dc, value, font, maxW);
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawText(dc.getWidth() / 2, y, font, s, Graphics.TEXT_JUSTIFY_CENTER);
    }

    function centerBold(dc, y, font, color, value) {
        center(dc, y, font, color, value);
    }

    function pad2(n) {
        return n < 10 ? "0" + n.toString() : n.toString();
    }

    function formatWeight(value, unit) {
        if (value == null) { return "-"; }
        var scaleInt = same(unit, "lb") ? 10 : 100;
        var scaled = Math.round(value.toDouble() * scaleInt).toNumber();
        if (scaled < 0) { scaled = 0; }
        var whole = Math.floor(scaled / scaleInt).toNumber();
        var frac = scaled - whole * scaleInt;
        if (frac == 0) { return whole.toString(); }
        if (same(unit, "lb")) { return whole.toString() + "." + frac.toString(); }
        if (frac < 10) { return whole.toString() + ".0" + frac.toString(); }
        if (frac % 10 == 0) { return whole.toString() + "." + (frac / 10).toString(); }
        return whole.toString() + "." + frac.toString();
    }

    function formatNum(value) {
        if (value == null) { return "0"; }
        var rounded = Math.round(value.toDouble()).toNumber();
        var diff = value.toDouble() - rounded.toDouble();
        if (diff < 0.0) { diff = -diff; }
        if (diff < 0.05) { return rounded.toString(); }
        return formatWeight(value.toDouble(), "kg");
    }

    function formatClock(seconds) {
        var s = Math.ceil(seconds.toDouble()).toNumber();
        if (s < 0) { s = 0; }
        var h = Math.floor(s / 3600.0).toNumber();
        var m = Math.floor((s - h * 3600) / 60.0).toNumber();
        var rem = s - h * 3600 - m * 60;
        if (h > 0) { return h.toString() + ":" + pad2(m) + ":" + pad2(rem); }
        return m.toString() + ":" + pad2(rem);
    }

    function hrTop() {
        if (_c.config()["hr"] != true) { return ""; }
        var hr = _c.heartRate();
        return hr == null ? "  HR --" : "  HR " + hr.toString();
    }

    function planKindLabel(plan) {
        var kind = plan["kind"];
        if (same(kind, "today")) { return "TODAY"; }
        if (same(kind, "program")) { return "PLAN"; }
        if (same(kind, "routine")) { return "ROUTINE"; }
        return "WORKOUT";
    }

    function loadSuffix(set) {
        var b = set["b"];
        if (b == null) { return ""; }
        if (same(b, "each")) { return " each"; }
        if (same(b, "per-side")) { return "/side"; }
        return "";
    }

    function loadModeShort(set) {
        var ld = set["ld"];
        if (ld == null || same(ld, "weighted")) { return ""; }
        if (same(ld, "bodyweight")) { return "BW"; }
        if (same(ld, "assisted")) { return "ASSIST"; }
        return "BAND";
    }

    function targetWeightText(set, unit) {
        var ld = set["ld"];
        var targetWeight = set.hasKey("pw") ? set["pw"] : null;
        if ((ld != null && !same(ld, "weighted")) && targetWeight == null) {
            return loadModeShort(set);
        }
        if (targetWeight == null) { return "BW"; }
        return formatWeight(targetWeight, unit) + " " + unit + loadSuffix(set);
    }

    function targetLine(set, unit) {
        var mode = set["mode"] == null ? "reps" : set["mode"];
        var w = targetWeightText(set, unit);
        if (same(mode, "reps")) {
            if (same(w, "BW")) { return "TARGET  " + set["pr"].toString() + " reps"; }
            return "TARGET  " + set["pr"].toString() + " x " + w;
        }
        if (same(mode, "time")) {
            if (same(w, "BW")) { return "TARGET  " + formatClock(set["pr"]); }
            return "TARGET  " + formatClock(set["pr"]) + " @ " + w;
        }
        if (same(w, "BW")) { return "TARGET  " + formatNum(set["pr"]) + " m"; }
        return "TARGET  " + formatNum(set["pr"]) + " m @ " + w;
    }

    function prevLine(ex) {
        if (ex == null || !ex.hasKey("prev") || ex["prev"] == null) { return ""; }
        var p = ex["prev"];
        var parts = "";
        if (p.hasKey("w")) { parts = parts + formatWeight(p["w"], _c.currentPlanUnit()) + _c.currentPlanUnit(); }
        if (p.hasKey("r")) {
            if (p.hasKey("w")) { parts = parts + " x " + p["r"].toString(); }
            else { parts = parts + p["r"].toString() + " reps"; }
        } else if (p.hasKey("sec")) { parts = parts + formatClock(p["sec"]); }
        if (p.hasKey("rir")) { parts = parts + "  RIR " + formatNum(p["rir"]); }
        if (parts.length() == 0) { return ""; }
        return "LAST  " + parts;
    }

    function primaryValues(set, unit) {
        var mode = set["mode"] == null ? "reps" : set["mode"];
        var ld = set["ld"];
        var bodyweight = (ld != null && !same(ld, "weighted")) && set["w"] == null;
        if (same(mode, "reps")) {
            if (bodyweight) { return set["r"].toString() + " reps"; }
            return formatWeight(set["w"], unit) + unit + " x " + set["r"].toString();
        }
        if (same(mode, "time")) {
            var dur = formatClock(set["sec"]);
            if (bodyweight) { return dur; }
            return formatWeight(set["w"], unit) + unit + "  " + dur;
        }
        var dist = formatNum(set["dist"]) + "m";
        if (bodyweight) { return dist; }
        return formatWeight(set["w"], unit) + unit + "  " + dist;
    }

    function splitWords(text) {
        var out = [];
        var start = 0;
        var len = text.length();
        for (var i = 0; i <= len; i++) {
            var atEnd = i >= len;
            if (atEnd || text.substring(i, i + 1).equals(" ")) {
                if (i > start) { out.add(text.substring(start, i)); }
                start = i + 1;
            }
        }
        return out;
    }

    function drawExerciseName(dc, name, topY) {
        var maxW = 186.0;
        var phaseNow = _c.phase();
        if (dc.getTextWidthInPixels(name, _title) <= maxW) {
            dc.setColor(COL_TEXT, Graphics.COLOR_TRANSPARENT);
            dc.drawText(130, topY, _title, fitWidth(dc, name, _title, maxW), Graphics.TEXT_JUSTIFY_CENTER);
            return;
        }
        if (dc.getTextWidthInPixels(name, _bodyBold) <= maxW) {
            dc.setColor(COL_TEXT, Graphics.COLOR_TRANSPARENT);
            dc.drawText(130, topY + 3, _bodyBold, fitWidth(dc, name, _bodyBold, maxW), Graphics.TEXT_JUSTIFY_CENTER);
            return;
        }
        // Wrap to at most two readable lines instead of shrinking excessively.
        var words = splitWords(name);
        var line1 = "";
        var line2 = "";
        var overflow = false;
        if (words != null) {
            for (var i = 0; i < words.size(); i++) {
                var word = words[i];
                var trial = line1.length() == 0 ? word : line1 + " " + word;
                if (line2.length() == 0 && dc.getTextWidthInPixels(trial, _bodyBold) <= maxW) {
                    line1 = trial;
                } else if (dc.getTextWidthInPixels(line2.length() == 0 ? word : line2 + " " + word, _bodyBold) <= maxW) {
                    line2 = line2.length() == 0 ? word : line2 + " " + word;
                } else {
                    overflow = true;
                    break;
                }
            }
            if (overflow && line2.length() == 0) { line1 = words[0]; }
        }
        if (line1.length() == 0) { line1 = name; }
        dc.setColor(COL_TEXT, Graphics.COLOR_TRANSPARENT);
        dc.drawText(130, topY, _bodyBold, fitWidth(dc, line1, _bodyBold, maxW), Graphics.TEXT_JUSTIFY_CENTER);
        if (line2.length() > 0) {
            var suffix = overflow ? ".." : "";
            dc.drawText(130, topY + 22, _bodyBold, fitWidth(dc, line2 + suffix, _bodyBold, maxW), Graphics.TEXT_JUSTIFY_CENTER);
        }
    }

    function onUpdate(dc as Graphics.Dc) as Void {
        redraw(dc);
    }

    function redraw(dc as Graphics.Dc) as Void {
        loadFonts();
        dc.setColor(COL_BG, COL_BG);
        dc.clear();
        var ui = _c.ui();
        var mode = ui["mode"];
        if (same(mode, "menu")) { drawMenu(dc); return; }
        if (same(mode, "edit")) { drawEdit(dc); return; }
        if (same(mode, "logged")) { drawLogged(dc); return; }
        if (same(mode, "rir")) { drawRir(dc); return; }
        if (same(mode, "picker")) { drawPicker(dc); return; }
        if (same(mode, "overview")) { drawOverview(dc); return; }
        if (same(mode, "confirm_discard")) { drawConfirmDiscard(dc); return; }
        var phase = _c.phase();
        if (same(phase, "welcome")) { drawWelcome(dc); }
        else if (same(phase, "home")) { drawHome(dc); }
        else if (same(phase, "ready")) { drawReady(dc); }
        else if (same(phase, "active")) { drawActive(dc); }
        else if (same(phase, "resting")) { drawResting(dc); }
        else if (same(phase, "paused")) { drawPaused(dc); }
        else if (same(phase, "review")) { drawReview(dc); }
        else if (same(phase, "finished")) { drawFinished(dc); }
    }

    function drawWelcome(dc) {
        center(dc, 16, _tiny, COL_ACCENT, "OPENHYBRID");
        center(dc, 40, _title, COL_TEXT, "OH STRENGTH");
        center(dc, 78, _bodyBold, COL_ACCENT, "Phone optional");
        center(dc, 102, _tiny, COL_TEXT2, "Cached plans stay on watch");
        center(dc, 122, _tiny, COL_TEXT2, "Log sets offline - sync later");
        center(dc, 152, _tiny, COL_TEXT, "UP/DN MOVE  SELECT CHOOSE");
        center(dc, 172, _tiny, COL_TEXT, "BACK OPENS OPTIONS");
        center(dc, 200, _bodyBold, COL_ACCENT, "SELECT  START");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) { center(dc, 224, _tiny, COL_WARN, fit(note, 28)); }
    }

    function homeTitleForRow(idx) {
        var cache = _c.cache();
        var order = cache["order"];
        if (idx >= 0 && idx < order.size()) {
            var pid = order[idx];
            var plan = cache["plans"][pid];
            if (plan == null) { return "Unavailable"; }
            return planKindLabel(plan) + "  " + plan["title"];
        }
        return "START UNPLANNED";
    }

    function homeMetaForRow(idx) {
        var cache = _c.cache();
        var order = cache["order"];
        if (idx >= 0 && idx < order.size()) {
            var pid = order[idx];
            var plan = cache["plans"][pid];
            if (plan == null) { return "Plan unavailable - resync"; }
            var ex = plan["ex"];
            var sets = 0;
            for (var i = 0; i < ex.size(); i++) { sets += ex[i]["s"].size(); }
            var meta = ex.size().toString() + " ex  " + sets.toString() + " sets";
            if (plan.hasKey("est")) { meta = meta + "  ~" + plan["est"].toString() + " min"; }
            if (_c.isStalePlan(plan)) { meta = meta + "  STALE"; }
            return meta;
        }
        return "Start from recent or favourite exercise";
    }

    function drawHome(dc) {
        var cache = _c.cache();
        center(dc, 10, _tiny, COL_ACCENT, "OPENHYBRID");
        var linked = _c.state()["lastPhoneAt"] > 0 && (_c.nowSeconds() - _c.state()["lastPhoneAt"]) < 300;
        var status = (linked ? "LINKED" : "OFFLINE") + "  " + cache["order"].size().toString() + " PLANS";
        center(dc, 26, _tiny, linked ? COL_OK : COL_TEXT2, status);
        var total = _c.state()["cache"]["order"].size() + 1;
        if (total <= 1 && cache["order"].size() == 0) {
            center(dc, 76, _bodyBold, COL_TEXT, "No cached plans");
            center(dc, 102, _tiny, COL_TEXT2, "Start unplanned or sync");
            center(dc, 122, _tiny, COL_TEXT2, "with OpenHybrid on phone");
        } else {
            var selected = _c.ui()["menuIndex"];
            if (selected >= total) { selected = total - 1; }
            var first = 0;
            if (selected >= 4) { first = selected - 3; }
            for (var r = 0; r < 4; r++) {
                var idx = first + r;
                if (idx >= total) { break; }
                var y = 54 + r * 34;
                if (idx == selected) {
                    dc.setColor(COL_ACTION, COL_ACTION);
                    dc.fillRectangle(22, y - 1, 216, 28);
                }
                var color = idx == selected ? COL_TEXT : COL_TEXT2;
                center(dc, y, _bodyBold, color, fitWidth(dc, homeTitleForRow(idx), _bodyBold, 194));
            }
            center(dc, 188, _tiny, COL_TEXT2, fitWidth(dc, homeMetaForRow(selected), _tiny, 200));
        }
        var note = _c.ui()["note"];
        center(dc, 206, _tiny, note != null && note.length() > 0 ? COL_WARN : COL_TEXT2,
            note != null && note.length() > 0 ? fit(note, 26) : "UP/DN MOVE  SELECT");
        if (note == null || note.length() == 0) { center(dc, 224, _tiny, COL_TEXT2, "MENU OPTIONS"); }
        else { center(dc, 224, _tiny, COL_TEXT2, "MENU OPTIONS"); }
    }

    function drawReady(dc) {
        var plan = _c.cachePlan(_c.choosePid());
        if (plan == null) { drawHome(dc); return; }
        var ex = plan["ex"];
        var setCount = 0;
        for (var i = 0; i < ex.size(); i++) { setCount += ex[i]["s"].size(); }
        center(dc, 10, _tiny, COL_ACCENT, _c.isStalePlan(plan) ? "STALE PLAN" : "READY");
        center(dc, 32, _title, COL_TEXT, fitWidth(dc, plan["title"], _title, 200));
        var meta = ex.size().toString() + " ex  " + setCount.toString() + " sets";
        if (plan.hasKey("est")) { meta = meta + "  ~" + plan["est"].toString() + " min"; }
        center(dc, 64, _tiny, COL_TEXT2, meta);
        var second = plan["unit"] + "  -  " + planKindLabel(plan).toLower();
        if (plan.hasKey("day")) { second = second + "  " + plan["day"]; }
        center(dc, 80, _tiny, _c.isStalePlan(plan) ? COL_WARN : COL_TEXT2, second);
        var shown = ex.size() > 3 ? 3 : ex.size();
        for (var r = 0; r < shown; r++) {
            var tex = ex[r];
            var line = fitWidth(dc, tex["n"], _body, 156) + "  " + tex["s"].size().toString() + " sets";
            center(dc, 104 + r * 21, _body, COL_TEXT, line);
        }
        if (ex.size() > 3) { center(dc, 104 + shown * 21, _tiny, COL_TEXT2, "+" + (ex.size() - shown).toString() + " more exercises"); }
        center(dc, 174, _bodyBold, COL_ACCENT, "SELECT  START");
        center(dc, 198, _tiny, COL_TEXT2, "BACK PLANS  HOLD UP");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) { center(dc, 222, _tiny, COL_WARN, fit(note, 26)); }
        else if (_c.isStalePlan(plan)) { center(dc, 222, _tiny, COL_WARN, "Refresh with phone before starting"); }
    }

    function drawActive(dc) {
        var active = _c.state()["active"];
        if (active == null) { drawHome(dc); return; }
        var ex = _c.currentExercise();
        var set = _c.currentSet();
        if (ex == null) { drawHome(dc); return; }
        var log = active["log"];
        var exCount = log.size();
        var exIdx = active["cursorEx"];
        var sets = ex["sets"];
        var setIdx = _c.currentSetIndex();
        var setNumber = setIdx >= 0 ? setIdx + 1 : sets.size();
        var top = "SET " + setNumber.toString() + "/" + sets.size().toString()
            + "  EX " + (exIdx + 1).toString() + "/" + exCount.toString();
        center(dc, 10, _tiny, COL_TEXT, top);
        drawExerciseName(dc, ex["n"], 30);
        if (set == null) {
            center(dc, 88, _body, COL_TEXT2, "All sets handled");
            center(dc, 118, _tiny, COL_TEXT2, "Use overview to jump back");
            center(dc, 162, _bodyBold, COL_ACCENT, "SELECT  REVIEW");
            center(dc, 190, _tiny, COL_TEXT2, "BACK OPTIONS");
            return;
        }
        var unit = active["unit"];
        center(dc, 76, _tiny, COL_TEXT2, fitWidth(dc, targetLine(set, unit), _tiny, 214));
        var prev = prevLine(ex);
        if (prev.length() > 0) { center(dc, 93, _tiny, COL_TEXT2, fitWidth(dc, prev, _tiny, 208)); }

        var primary = primaryValues(set, unit);
        var font = _big;
        var y = 110;
        if (dc.getTextWidthInPixels(primary, _big) > 210) {
            font = _title;
            y = 128;
            if (dc.getTextWidthInPixels(primary, _title) > 210) {
                font = _bodyBold;
                y = 136;
            }
        }
        dc.setColor(COL_TEXT, Graphics.COLOR_TRANSPARENT);
        dc.drawText(130, y, font, fitWidth(dc, primary, font, 210), Graphics.TEXT_JUSTIFY_CENTER);

        var note = _c.ui()["note"];
        var hrText = _c.config()["hr"] == true ? ("  " + hrTop()) : "";
        if (note != null && note.length() > 0) {
            center(dc, 160, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 196));
        } else if (_c.isStalePlan(active["plan"])) {
            center(dc, 160, _tiny, COL_WARN, "STALE PLAN - refresh");
        } else {
            center(dc, 160, _tiny, COL_TEXT2, "DONE " + _c.completedCount().toString() + "/" + _c.totalSetCount().toString() + " SETS" + hrText);
        }
        center(dc, 178, _bodyBold, COL_ACCENT, "SELECT  LOG SET");
        center(dc, 201, _tiny, COL_TEXT2, "UP/DN WT  BACK MORE");
        center(dc, 220, _tiny, COL_TEXT2, "HOLD UP  MENU");
    }

    function nextRestLabel() {
        var set = _c.currentSet();
        if (set != null) {
            var ex = _c.currentExercise();
            var idx = _c.currentSetIndex();
            return "NEXT  " + fit(ex["n"], 13) + "  " + (idx + 1).toString() + "/" + ex["sets"].size().toString();
        }
        return "NEXT  Review & finish";
    }

    function drawResting(dc) {
        var active = _c.state()["active"];
        var remaining = active["restEndsAt"] - _c.nowSeconds();
        if (remaining < 0) { remaining = 0; }
        center(dc, 12, _tiny, COL_TEXT, "REST" + hrTop());
        center(dc, 36, _tiny, COL_TEXT2, nextRestLabel());
        center(dc, 66, _huge, COL_ACCENT, formatClock(remaining));
        center(dc, 138, _tiny, COL_TEXT2, "DONE " + _c.completedCount().toString() + "/" + _c.totalSetCount().toString() + " SETS");
        center(dc, 158, _bodyBold, COL_ACCENT, "SELECT  SKIP REST");
        center(dc, 184, _tiny, COL_TEXT2, "UP/DN +-15s  BACK MORE");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) { center(dc, 208, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 200)); }
        else { center(dc, 208, _tiny, COL_TEXT2, "BACK  RATE SET"); }
        if (_c.isStalePlan(active["plan"])) { center(dc, 226, _tiny, COL_WARN, "STALE PLAN"); }
    }

    function drawPaused(dc) {
        var active = _c.state()["active"];
        center(dc, 16, _tiny, COL_ACCENT, "PAUSED");
        center(dc, 40, _title, COL_TEXT, fitWidth(dc, active["title"], _title, 190));
        center(dc, 78, _body, COL_TEXT, "Workout saved on watch");
        if (same(active["pausedFrom"], "resting") && active["pausedRest"] > 0) {
            center(dc, 104, _tiny, COL_WARN, "Rest paused at " + formatClock(active["pausedRest"]));
        } else {
            center(dc, 104, _tiny, COL_TEXT2, "Rest timer is not running");
        }
        center(dc, 128, _tiny, COL_TEXT2, "DONE " + _c.completedCount().toString() + "/" + _c.totalSetCount().toString() + " SETS");
        center(dc, 158, _bodyBold, COL_ACCENT, "SELECT  RESUME");
        center(dc, 184, _tiny, COL_TEXT2, "BACK OPTIONS  MENU");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) { center(dc, 210, _tiny, COL_WARN, fit(note, 26)); }
        else { center(dc, 210, _tiny, COL_TEXT2, "Sets stay on watch"); }
    }

    function drawReview(dc) {
        var active = _c.state()["active"];
        if (active == null) { drawHome(dc); return; }
        center(dc, 10, _tiny, COL_ACCENT, "REVIEW");
        center(dc, 30, _bodyBold, COL_TEXT, fitWidth(dc, active["title"], _bodyBold, 200));
        var summary = _c.completedCount().toString() + " sets  " + _c.completedExerciseCount().toString() + " ex  " + _c.totalReps().toString() + " reps";
        center(dc, 56, _tiny, COL_TEXT2, summary);
        var dur = _c.sessionDurationSeconds();
        center(dc, 72, _tiny, COL_TEXT2, "TIME " + formatClock(dur));
        var open = _c.pendingCount();
        if (open > 0) {
            center(dc, 92, _tiny, COL_WARN, "OPEN: " + open.toString() + " sets not logged");
        } else {
            center(dc, 92, _tiny, COL_OK, "All sets handled");
        }
        var log = active["log"];
        var lines = [];
        for (var i = 0; i < log.size(); i++) {
            var sets = log[i]["sets"];
            var done = 0;
            for (var j = 0; j < sets.size(); j++) { if (sets[j]["done"] == true) { done++; } }
            if (done > 0) {
                lines.add(fitWidth(dc, log[i]["n"], _tiny, 136) + "  " + done.toString() + "/" + sets.size().toString());
            }
        }
        var shown = lines.size() > 3 ? 3 : lines.size();
        for (var r = 0; r < shown; r++) { center(dc, 114 + r * 17, _tiny, COL_TEXT, lines[r]); }
        if (lines.size() > 3) { center(dc, 114 + shown * 17, _tiny, COL_TEXT2, "+" + (lines.size() - shown).toString() + " more exercises"); }
        center(dc, 174, _bodyBold, COL_ACCENT, "SELECT  FINISH");
        center(dc, 198, _tiny, COL_TEXT2, "BACK RESUME  MENU");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) { center(dc, 220, _tiny, COL_WARN, fit(note, 26)); }
    }

    function drawFinished(dc) {
        var active = _c.state()["active"];
        center(dc, 10, _tiny, COL_ACCENT, "COMPLETE");
        if (active["acked"] != true) {
            center(dc, 32, _title, COL_WARN, "PENDING SYNC");
            center(dc, 66, _tiny, COL_TEXT2, "Saved on watch - pending");
        } else {
            center(dc, 32, _title, COL_OK, "SYNCED");
            center(dc, 66, _tiny, COL_TEXT2, "Saved to OpenHybrid History");
        }
        var actLine = "Garmin activity off";
        if (active["activity"]["requested"] == true) {
            if (active["activity"]["saved"] == true) { actLine = "Garmin activity saved"; }
            else { actLine = "Garmin activity not saved"; }
        }
        center(dc, 84, _tiny, active["activity"]["requested"] && active["activity"]["saved"] != true ? COL_WARN : COL_TEXT2, actLine);
        var dur = _c.sessionDurationSeconds();
        center(dc, 108, _tiny, COL_TEXT, "TIME " + formatClock(dur) + "  SETS " + _c.completedCount().toString() + "/" + _c.totalSetCount().toString());
        var hr = _c.hrSummary();
        if (hr != null) {
            center(dc, 124, _tiny, COL_TEXT, "HR AVG " + hr["avg"].toString() + "  MAX " + hr["max"].toString());
        } else {
            center(dc, 124, _tiny, COL_TEXT2, "HR summary not recorded");
        }
        center(dc, 142, _tiny, COL_TEXT2, fitWidth(dc, active["title"] + "  -  " + _c.completedExerciseCount().toString() + " ex", _tiny, 196));
        if (active["acked"] != true) {
            center(dc, 172, _bodyBold, COL_ACCENT, "SELECT  RETRY SYNC");
        } else {
            center(dc, 172, _bodyBold, COL_ACCENT, "SELECT  HOME");
        }
        center(dc, 196, _tiny, COL_TEXT2, "MENU OPTIONS");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) { center(dc, 218, _tiny, COL_WARN, fit(note, 26)); }
    }

    function drawMenu(dc) {
        var ui = _c.ui();
        var items = _c.menuItems();
        center(dc, 12, _tiny, COL_ACCENT, "OPTIONS");
        var scroll = ui["menuScroll"];
        var selected = ui["menuIndex"];
        for (var r = 0; r < 5; r++) {
            var idx = scroll + r;
            if (idx >= items.size()) { break; }
            var y = 42 + r * 26;
            if (idx == selected) {
                dc.setColor(COL_ACTION, COL_ACTION);
                dc.fillRectangle(26, y - 1, 208, 24);
            }
            center(dc, y, _body, idx == selected ? COL_TEXT : COL_TEXT2, fitWidth(dc, items[idx]["label"], _body, 190));
        }
        center(dc, 188, _tiny, COL_TEXT2, "UP/DN MOVE  SELECT PICK");
        center(dc, 206, _tiny, COL_TEXT2, "BACK CLOSE");
    }

    function editFieldLabel(ui, field, unit) {
        if (same(field, "w")) { return "WEIGHT  " + formatWeight(ui["editW"], unit) + " " + unit; }
        if (same(field, "r")) { return "REPS  " + ui["editR"].toString(); }
        if (same(field, "sec")) { return "DURATION  " + formatClock(ui["editSec"]); }
        return "DISTANCE  " + formatNum(ui["editDist"]) + " m";
    }

    function drawEdit(dc) {
        var ui = _c.ui();
        var active = _c.state()["active"];
        var ex = _c.currentExercise();
        var label = "SET";
        if (ex != null) {
            var idx = _c.findSetIndex(ui["editEx"], ui["editId"]);
            label = fitWidth(dc, ex["n"], _tiny, 140) + "  #" + (idx + 1).toString();
        }
        center(dc, 12, _tiny, COL_ACCENT, "EDIT SET");
        center(dc, 32, _tiny, COL_TEXT2, label);
        var fields = ui["editFields"];
        var unit = active["unit"];
        var startY = fields.size() == 1 ? 82 : 64;
        for (var i = 0; i < fields.size(); i++) {
            var field = fields[i];
            var selected = i == ui["editField"];
            var prefix = selected ? "> " : "  ";
            var color = selected ? COL_ACCENT : COL_TEXT;
            var y = startY + i * 32;
            center(dc, y, _bodyBold, color, prefix + editFieldLabel(ui, field, unit));
        }
        center(dc, 146, _tiny, COL_TEXT2, "UP/DN adjust (hold = fast)");
        var last = ui["editField"] >= fields.size() - 1;
        center(dc, 170, _bodyBold, COL_ACCENT, last ? "SELECT  SAVE" : "SELECT  NEXT FIELD");
        center(dc, 198, _tiny, COL_TEXT2, "BACK  CANCEL");
        var note = ui["note"];
        if (note != null && note.length() > 0) { center(dc, 220, _tiny, COL_WARN, fit(note, 26)); }
    }

    function rirLabel(index) {
        var labels = ["Unrated", "RIR 0", "RIR 0.5", "RIR 1", "RIR 1.5", "RIR 2", "RIR 2.5", "RIR 3", "RIR 3.5", "RIR 4+"];
        if (index < 0 || index >= labels.size()) { return "Unrated"; }
        return labels[index];
    }

    function drawRir(dc) {
        var ui = _c.ui();
        var active = _c.state()["active"];
        var ex = active["log"][ui["rirTargetEx"]];
        var idx = _c.findSetIndex(ui["rirTargetEx"], ui["rirTargetId"]);
        center(dc, 10, _tiny, COL_ACCENT, "RATE SET / RIR");
        center(dc, 28, _tiny, COL_TEXT2, fitWidth(dc, ex["n"], _tiny, 150) + "  #" + (idx + 1).toString());
        var scroll = ui["rirScroll"];
        var selected = ui["rirIndex"];
        for (var r = 0; r < 5; r++) {
            var i = scroll + r;
            if (i >= 10) { break; }
            var y = 54 + r * 24;
            if (i == selected) {
                dc.setColor(COL_ACTION, COL_ACTION);
                dc.fillRectangle(42, y - 1, 176, 22);
            }
            center(dc, y, _body, i == selected ? COL_TEXT : COL_TEXT2, fitWidth(dc, rirLabel(i), _body, 166));
        }
        center(dc, 184, _tiny, COL_TEXT2, "0 = none left  4+ = plenty");
        center(dc, 202, _tiny, COL_TEXT2, "SELECT SAVE  BACK");
        center(dc, 220, _tiny, COL_TEXT2, "Unrated is not RIR 0");
    }

    function loggedLabel(dc, entry) {
        var l = _c.log();
        var exIdx = entry["ex"];
        if (!(l instanceof Array) || exIdx < 0 || exIdx >= l.size()) { return ""; }
        var ex = l[exIdx];
        var set = _c.findSet(exIdx, entry["id"]);
        if (set == null) { return ""; }
        var mode = set["mode"] == null ? "reps" : set["mode"];
        var value = "";
        if (same(mode, "reps")) { value = set["r"].toString(); }
        else if (same(mode, "time")) { value = formatClock(set["sec"]); }
        else { value = formatNum(set["dist"]) + "m"; }
        var exPart = fitWidth(dc, ex["n"], _body, 108);
        return exPart + " #" + entry["ordinal"].toString() + " " + value;
    }

    function drawLogged(dc) {
        var ui = _c.ui();
        var entries = ui["logged"];
        center(dc, 12, _tiny, COL_ACCENT, "LOGGED SETS");
        center(dc, 32, _tiny, COL_TEXT2, "Pick a set to correct");
        var selected = ui["loggedIndex"];
        var scroll = ui["loggedScroll"];
        for (var r = 0; r < 5; r++) {
            var idx = scroll + r;
            if (idx >= entries.size()) { break; }
            var y = 56 + r * 25;
            if (idx == selected) {
                dc.setColor(COL_ACTION, COL_ACTION);
                dc.fillRectangle(20, y - 1, 220, 23);
            }
            center(dc, y, _body, idx == selected ? COL_TEXT : COL_TEXT2, fitWidth(dc, loggedLabel(dc, entries[idx]), _body, 206));
        }
        center(dc, 188, _tiny, COL_TEXT2, "UP/DN MOVE  SELECT EDIT");
        center(dc, 206, _tiny, COL_TEXT2, "BACK CLOSE");
    }

    function pickerTitle(forWhat) {
        if (same(forWhat, "unplanned")) { return "UNPLANNED"; }
        if (same(forWhat, "add")) { return "ADD EXERCISE"; }
        return "SUBSTITUTE";
    }

    function pickerItemLabel(item) {
        var label = item["n"];
        if (item.hasKey("ld") && !same(item["ld"], "weighted")) {
            if (same(item["ld"], "bodyweight")) { label = label + "  BW"; }
            else if (same(item["ld"], "assisted")) { label = label + "  ASSIST"; }
            else { label = label + "  BAND"; }
        } else if (item.hasKey("m") && same(item["m"], "time")) {
            label = label + "  TIME";
        }
        return label;
    }

    function drawPicker(dc) {
        var ui = _c.ui();
        var items = _c.cache()["exercises"];
        center(dc, 12, _tiny, COL_ACCENT, pickerTitle(ui["pickerFor"]));
        center(dc, 32, _tiny, COL_TEXT2, "Cached exercises");
        if (!(items instanceof Array) || items.size() == 0) {
            center(dc, 96, _body, COL_TEXT, "No cached exercises");
            center(dc, 126, _tiny, COL_TEXT2, "Sync with phone to refresh");
            center(dc, 206, _tiny, COL_TEXT2, "BACK CLOSE");
            return;
        }
        var selected = ui["pickerIndex"];
        var scroll = ui["pickerScroll"];
        for (var r = 0; r < 4; r++) {
            var idx = scroll + r;
            if (idx >= items.size()) { break; }
            var y = 58 + r * 31;
            if (idx == selected) {
                dc.setColor(COL_ACTION, COL_ACTION);
                dc.fillRectangle(22, y - 2, 216, 29);
            }
            center(dc, y, _body, idx == selected ? COL_TEXT : COL_TEXT2, fitWidth(dc, pickerItemLabel(items[idx]), _body, 194));
        }
        var note = ui["note"];
        center(dc, 190, _tiny, note != null && note.length() > 0 ? COL_WARN : COL_TEXT2,
            note != null && note.length() > 0 ? fit(note, 28) : ("UP/DN MOVE  SELECT PICK"));
        center(dc, 210, _tiny, COL_TEXT2, "BACK CANCEL");
    }

    function overviewLabel(dc, ex) {
        var sets = ex["sets"];
        var done = 0;
        var pending = 0;
        for (var i = 0; i < sets.size(); i++) {
            if (sets[i]["done"] == true) { done++; }
            else if (sets[i]["skipped"] != true) { pending++; }
        }
        var stateText = pending > 0 ? (done.toString() + "/" + sets.size().toString()) : "DONE";
        return fitWidth(dc, ex["n"], _body, 148) + "  " + stateText;
    }

    function drawOverview(dc) {
        var ui = _c.ui();
        var l = _c.log();
        center(dc, 12, _tiny, COL_ACCENT, "OVERVIEW");
        center(dc, 32, _tiny, COL_TEXT2, "Select exercise");
        if (!(l instanceof Array)) { return; }
        var selected = ui["overviewIndex"];
        var scroll = ui["overviewScroll"];
        for (var r = 0; r < 4; r++) {
            var idx = scroll + r;
            if (idx >= l.size()) { break; }
            var y = 56 + r * 29;
            if (idx == selected) {
                dc.setColor(COL_ACTION, COL_ACTION);
                dc.fillRectangle(18, y - 1, 224, 26);
            }
            center(dc, y, _body, idx == selected ? COL_TEXT : COL_TEXT2, overviewLabel(dc, l[idx]));
        }
        var note = ui["note"];
        center(dc, 186, _tiny, note != null && note.length() > 0 ? COL_WARN : COL_TEXT2,
            note != null && note.length() > 0 ? fit(note, 28) : "UP/DN MOVE  SELECT JUMP");
        center(dc, 206, _tiny, COL_TEXT2, "BACK CLOSE");
    }

    function drawConfirmDiscard(dc) {
        center(dc, 16, _tiny, COL_DANGER, "DISCARD");
        center(dc, 50, _title, COL_TEXT, "Discard?");
        center(dc, 88, _tiny, COL_TEXT2, "All logged sets on this watch");
        center(dc, 106, _tiny, COL_TEXT2, "will be removed and NOT saved");
        center(dc, 124, _tiny, COL_TEXT2, "to OpenHybrid or Garmin.");
        center(dc, 158, _bodyBold, COL_WARN, "SELECT  DISCARD");
        center(dc, 186, _bodyBold, COL_ACCENT, "BACK  KEEP");
        center(dc, 214, _tiny, COL_TEXT2, "Cannot undo");
    }
}
