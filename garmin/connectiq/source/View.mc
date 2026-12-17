import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.Time;
import Toybox.WatchUi;

// OH Strength — Studio watch UI for the 260 x 260 round MIP display.
//
// Visual rules:
//   - warm charcoal ground, paper text, teal accent for the one primary action;
//   - context (small accent) -> subject (title) -> hero value -> action -> hint;
//   - ample rhythm, no decorative card stacks, no text that only explains
//     the UI when it competes with the lift;
//   - high contrast for indoor/outdoor training; danger/warn only when real.
class OHView extends WatchUi.View {
    const COL_BG = 0x151614;
    const COL_SURFACE = 0x20231F;
    const COL_DIVIDER = 0x353A33;
    const COL_TEXT = 0xF3F2ED;
    const COL_TEXT2 = 0xB4B9B0;
    const COL_MUTED = 0x7C8378;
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

    // ---- geometry / drawing primitives -------------------------------------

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

    function drawDivider(dc, y, width) {
        dc.setColor(COL_DIVIDER, Graphics.COLOR_TRANSPARENT);
        dc.drawLine(130 - width / 2, y, 130 + width / 2, y);
    }

    function drawSelection(dc, y, height, width) {
        dc.setColor(COL_ACTION, COL_ACTION);
        dc.fillRectangle(130 - width / 2, y, width, height);
    }

    function drawHeader(dc, text, color) {
        center(dc, 12, _tiny, color, text);
    }

    function drawSubheader(dc, text, color) {
        center(dc, 30, _tiny, color, text);
    }

    function drawNote(dc, y, fallbackText) {
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) {
            center(dc, y, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 190));
        } else if (fallbackText != null && fallbackText.length() > 0) {
            center(dc, y, _tiny, COL_TEXT2, fitWidth(dc, fallbackText, _tiny, 190));
        }
    }

    function drawProgressBar(dc, y, width, height, fraction, color) {
        var clamped = fraction;
        if (clamped < 0.0) { clamped = 0.0; }
        if (clamped > 1.0) { clamped = 1.0; }
        dc.setColor(COL_DIVIDER, COL_DIVIDER);
        dc.fillRectangle(130 - width / 2, y, width, height);
        var fillW = Math.round(width * clamped).toNumber();
        if (fillW > 0) {
            dc.setColor(color, color);
            dc.fillRectangle(130 - width / 2, y, fillW, height);
        }
    }

    function drawStatusDot(dc, x, y, color) {
        dc.setColor(color, color);
        dc.fillCircle(x, y, 4);
    }

    // ---- formatting ---------------------------------------------------------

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
        return hr == null ? "--" : hr.toString();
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
        if (b == null || b.length() == 0) { return ""; }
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
        var isBodyweight = same(w, "BW");
        var prefix = "TARGET  ";
        if (same(mode, "reps")) {
            if (isBodyweight) { return prefix + set["pr"].toString() + " reps" + loadSuffix(set); }
            return prefix + set["pr"].toString() + " x " + w;
        }
        if (same(mode, "time")) {
            if (isBodyweight) { return prefix + formatClock(set["pr"]); }
            return prefix + formatClock(set["pr"]) + " @ " + w;
        }
        if (isBodyweight) { return prefix + formatNum(set["pr"]) + " m"; }
        return prefix + formatNum(set["pr"]) + " m @ " + w;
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

    function setSummary(set, unit) {
        if (set == null) { return ""; }
        return primaryValues(set, unit);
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

    function drawTitleText(dc, value, topY, maxW) {
        var text = value == null ? "" : value.toString();
        var font = dc.getTextWidthInPixels(text, _title) <= maxW ? _title : _bodyBold;
        dc.setColor(COL_TEXT, Graphics.COLOR_TRANSPARENT);
        dc.drawText(130, font == _title ? topY : topY + 3, font, fitWidth(dc, text, font, maxW), Graphics.TEXT_JUSTIFY_CENTER);
    }

    function drawExerciseName(dc, name, topY, maxW) {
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
        // Long exercise names use the regular body weight (narrower glyphs) and
        // wrap to two lines so realistic 30+ character names stay readable.
        if (dc.getTextWidthInPixels(name, _body) <= maxW) {
            dc.setColor(COL_TEXT, Graphics.COLOR_TRANSPARENT);
            dc.drawText(130, topY + 3, _body, fitWidth(dc, name, _body, maxW), Graphics.TEXT_JUSTIFY_CENTER);
            return;
        }
        var words = splitWords(name);
        var line1 = "";
        var line2 = "";
        var overflow = false;
        if (words != null) {
            for (var i = 0; i < words.size(); i++) {
                var word = words[i];
                var trial = line1.length() == 0 ? word : line1 + " " + word;
                if (line2.length() == 0 && dc.getTextWidthInPixels(trial, _body) <= maxW) {
                    line1 = trial;
                } else if (dc.getTextWidthInPixels(line2.length() == 0 ? word : line2 + " " + word, _body) <= maxW) {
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
        dc.drawText(130, topY + 2, _body, fitWidth(dc, line1, _body, maxW), Graphics.TEXT_JUSTIFY_CENTER);
        if (line2.length() > 0) {
            var suffix = overflow ? ".." : "";
            dc.drawText(130, topY + 24, _body, fitWidth(dc, line2 + suffix, _body, maxW), Graphics.TEXT_JUSTIFY_CENTER);
        }
    }

    function drawHero(dc, topY, text, maxW, color, startFont) {
        var font = startFont;
        var y = topY;
        if (dc.getTextWidthInPixels(text, font) > maxW) {
            if (font == _huge) {
                font = _big;
                y = topY + 4;
            } else if (font == _big) {
                font = _title;
                y = topY + 14;
            } else {
                font = _bodyBold;
                y = topY + 20;
            }
        }
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawText(130, y, font, fitWidth(dc, text, font, maxW), Graphics.TEXT_JUSTIFY_CENTER);
    }

    function drawProgressPips(dc, y, count, current, doneFlags) {
        if (count <= 0) { return; }
        var maxPips = 7;
        var step = 10;
        var left = 130 - ((count - 1) * step) / 2;
        for (var i = 0; i < count; i++) {
            if (i >= maxPips) { break; }
            var x = left + i * step;
            var color = COL_DIVIDER;
            if (i == current) { color = COL_ACCENT; }
            else if (doneFlags != null && i < doneFlags.size() && doneFlags[i] == true) { color = COL_TEXT2; }
            dc.setColor(color, color);
            dc.fillCircle(x, y, i == current ? 3 : 2);
        }
    }

    // ---- dispatch -----------------------------------------------------------

    function onUpdate(dc as Graphics.Dc) as Void {
        redraw(dc);
    }

    function redraw(dc as Graphics.Dc) as Void {
        loadFonts();
        dc.setColor(COL_BG, COL_BG);
        dc.clear();
        dc.setAntiAlias(true);
        var ui = _c.ui();
        var mode = ui["mode"];
        if (same(mode, "menu")) { drawMenu(dc); return; }
        if (same(mode, "edit")) { drawEdit(dc); return; }
        if (same(mode, "logged")) { drawLogged(dc); return; }
        if (same(mode, "rir")) { drawRir(dc); return; }
        if (same(mode, "settype")) { drawSetType(dc); return; }
        if (same(mode, "settings")) { drawSettings(dc); return; }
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

    // ---- welcome / plan selection / preview --------------------------------

    function drawWelcome(dc) {
        center(dc, 24, _tiny, COL_ACCENT, "OPENHYBRID");
        center(dc, 44, _title, COL_TEXT, "OH STRENGTH");
        drawDivider(dc, 86, 68);
        center(dc, 102, _bodyBold, COL_ACCENT, "Phone optional");
        center(dc, 132, _tiny, COL_TEXT2, "Plans cached on watch");
        center(dc, 150, _tiny, COL_TEXT2, "Log offline. Sync later.");
        center(dc, 186, _bodyBold, COL_ACCENT, "SELECT  START");
        drawNote(dc, 216, "BACK  OPTIONS");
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
        return "From recent or favourite exercises";
    }

    function drawHome(dc) {
        var cache = _c.cache();
        center(dc, 14, _tiny, COL_ACCENT, "OPENHYBRID");
        var linked = _c.state()["lastPhoneAt"] > 0 && (_c.nowSeconds() - _c.state()["lastPhoneAt"]) < 300;
        var status = (linked ? "LINKED  " : "OFFLINE  ") + cache["order"].size().toString() + " PLANS";
        var statusY = 31;
        dc.setColor(linked ? COL_OK : COL_MUTED, linked ? COL_OK : COL_MUTED);
        dc.fillCircle(130 - dc.getTextWidthInPixels(status, _tiny) / 2 - 10, statusY + 8, 3);
        center(dc, statusY, _tiny, linked ? COL_OK : COL_TEXT2, status);
        var total = cache["order"].size() + 1;
        if (cache["order"].size() == 0) {
            center(dc, 76, _bodyBold, COL_TEXT, "No cached plans");
            center(dc, 104, _tiny, COL_TEXT2, "Start unplanned now");
            center(dc, 122, _tiny, COL_TEXT2, "or sync with OpenHybrid");
            center(dc, 160, _bodyBold, COL_ACCENT, "SELECT  UNPLANNED");
            drawNote(dc, 192, "UP/DN MOVE  BACK OPTIONS");
            return;
        }
        var selected = _c.ui()["menuIndex"];
        if (selected >= total) { selected = total - 1; }
        var first = 0;
        if (selected >= 4) { first = selected - 3; }
        for (var r = 0; r < 4; r++) {
            var idx = first + r;
            if (idx >= total) { break; }
            var y = 50 + r * 33;
            if (idx == selected) { drawSelection(dc, y, 28, 212); }
            var color = idx == selected ? COL_TEXT : COL_TEXT2;
            center(dc, y + 1, _bodyBold, color, fitWidth(dc, homeTitleForRow(idx), _bodyBold, 204));
        }
        center(dc, 184, _tiny, COL_TEXT2, fitWidth(dc, homeMetaForRow(selected), _tiny, 204));
        center(dc, 202, _tiny, _c.ui()["note"] != null && _c.ui()["note"].length() > 0 ? COL_WARN : COL_TEXT2,
            _c.ui()["note"] != null && _c.ui()["note"].length() > 0 ? fitWidth(dc, _c.ui()["note"], _tiny, 190) : "UP/DN MOVE  SELECT");
        center(dc, 220, _tiny, COL_TEXT2, "HOLD UP  OPTIONS");
    }

    function drawReady(dc) {
        var plan = _c.cachePlan(_c.choosePid());
        if (plan == null) { drawHome(dc); return; }
        var ex = plan["ex"];
        var setCount = 0;
        for (var i = 0; i < ex.size(); i++) { setCount += ex[i]["s"].size(); }
        center(dc, 12, _tiny, _c.isStalePlan(plan) ? COL_WARN : COL_ACCENT,
            _c.isStalePlan(plan) ? "STALE PLAN" : "READY");
        drawTitleText(dc, plan["title"], 32, 200);
        var meta = ex.size().toString() + " ex  " + setCount.toString() + " sets";
        if (plan.hasKey("est")) { meta = meta + "  ~" + plan["est"].toString() + " min"; }
        center(dc, 64, _tiny, COL_TEXT2, fitWidth(dc, meta, _tiny, 196));
        var second = plan["unit"] + "  " + planKindLabel(plan).toLower();
        if (plan.hasKey("day")) { second = second + "  " + plan["day"]; }
        center(dc, 81, _tiny, _c.isStalePlan(plan) ? COL_WARN : COL_TEXT2, fitWidth(dc, second, _tiny, 184));
        drawDivider(dc, 98, 80);
        var shown = ex.size() > 3 ? 3 : ex.size();
        for (var r = 0; r < shown; r++) {
            var tex = ex[r];
            var nSets = tex["s"].size();
            var line = fitWidth(dc, tex["n"], _body, 146) + "   " + nSets.toString() + " " + (nSets == 1 ? "set" : "sets");
            center(dc, 108 + r * 22, _body, COL_TEXT, line);
        }
        center(dc, 176, _bodyBold, COL_ACCENT, "SELECT  START");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) {
            center(dc, 204, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 190));
        } else if (_c.isStalePlan(plan)) {
            center(dc, 204, _tiny, COL_WARN, "Sync with phone before starting");
        } else {
            center(dc, 204, _tiny, COL_TEXT2, "BACK PLANS   OPTIONS");
        }
    }

    // ---- active workout -----------------------------------------------------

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
            + "   EX " + (exIdx + 1).toString() + "/" + exCount.toString();
        center(dc, 10, _tiny, COL_ACCENT, top);
        drawExerciseName(dc, ex["n"], 30, 198);
        if (set == null) {
            center(dc, 92, _bodyBold, COL_OK, "All sets handled");
            center(dc, 120, _tiny, COL_TEXT2, "Review or jump via overview");
            center(dc, 164, _bodyBold, COL_ACCENT, "SELECT  REVIEW");
            center(dc, 192, _tiny, COL_TEXT2, "BACK OPTIONS");
            return;
        }
        var unit = active["unit"];
        center(dc, 76, _tiny, COL_TEXT2, fitWidth(dc, targetLine(set, unit), _tiny, 214));
        var prev = prevLine(ex);
        if (prev.length() > 0) {
            center(dc, 93, _tiny, COL_TEXT2, fitWidth(dc, prev, _tiny, 208));
        } else {
            drawDivider(dc, 104, 130);
        }
        var primary = primaryValues(set, unit);
        drawHero(dc, 107, primary, 214, COL_TEXT, _big);

        var note = _c.ui()["note"];
        var setType = set["type"] == null ? "" : set["type"];
        if (note != null && note.length() > 0) {
            center(dc, 160, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 206));
        } else if (_c.isStalePlan(active["plan"])) {
            center(dc, 160, _tiny, COL_WARN, "STALE PLAN - sync with phone");
        } else {
            var meta = "DONE " + _c.completedCount().toString() + "/" + _c.totalSetCount().toString() + " SETS";
            if (setType.length() > 0) {
                var typeName = same(setType, "W") ? "WARM-UP" : (same(setType, "D") ? "DROP" : (same(setType, "F") ? "FAILURE" : ""));
                meta = typeName + "   " + meta;
            }
            center(dc, 160, _tiny, setType.length() > 0 ? COL_WARN : COL_TEXT2, fitWidth(dc, meta, _tiny, 200));
        }
        center(dc, 176, _bodyBold, COL_ACCENT, "SELECT  LOG SET");
        center(dc, 201, _tiny, COL_TEXT2, fitWidth(dc, "UP/DN WT   BACK MENU", _tiny, 190));
    }

    function lastRestSummary(unit) {
        var active = _c.state()["active"];
        if (active == null) { return ""; }
        var last = _c.findLastLoggedSet();
        if (last == null) { return ""; }
        var exIdx = active["lastLoggedEx"];
        var log = active["log"];
        if (!(log instanceof Array) || exIdx < 0 || exIdx >= log.size()) { return ""; }
        var ex = log[exIdx];
        var setIdx = _c.findSetIndex(exIdx, active["lastLoggedId"]);
        var prefix = "SET " + (setIdx + 1).toString() + "/" + ex["sets"].size().toString();
        var out = prefix + "  " + setSummary(last, unit);
        if (last["rir"] != null) { out = out + "  RIR " + formatNum(last["rir"]); }
        return out;
    }

    function nextRestLabel(dc) {
        var set = _c.currentSet();
        if (set != null) {
            var ex = _c.currentExercise();
            var idx = _c.currentSetIndex();
            var prefix = "NEXT  " + (idx + 1).toString() + "/" + ex["sets"].size().toString() + "  ";
            var available = 196 - dc.getTextWidthInPixels(prefix, _tiny);
            if (available < 40) { available = 40; }
            return prefix + fitWidth(dc, dcNameFor(ex), _tiny, available);
        }
        return "NEXT  Review & finish";
    }

    function dcNameFor(ex) {
        return ex == null ? "" : ex["n"];
    }

    function drawRestRing(dc, remaining, total) {
        var fraction = 1.0;
        if (total > 0) { fraction = remaining.toDouble() / total.toDouble(); }
        if (fraction < 0.0) { fraction = 0.0; }
        if (fraction > 1.0) { fraction = 1.0; }
        dc.setAntiAlias(true);
        dc.setPenWidth(4);
        dc.setColor(COL_DIVIDER, Graphics.COLOR_TRANSPARENT);
        dc.drawArc(130, 130, 112, Graphics.ARC_CLOCKWISE, 0, 0);
        if (fraction > 0.0) {
            var sweep = Math.round(360.0 * fraction).toNumber();
            if (sweep >= 360) { sweep = 359; }
            dc.setColor(remaining <= 10 ? COL_WARN : COL_ACTION, Graphics.COLOR_TRANSPARENT);
            dc.drawArc(130, 130, 112, Graphics.ARC_CLOCKWISE, 90, 90 - sweep);
        }
        dc.setPenWidth(1);
    }

    function drawResting(dc) {
        var active = _c.state()["active"];
        var remaining = active["restEndsAt"] - _c.nowSeconds();
        if (remaining < 0) { remaining = 0; }
        var total = active["restTotal"];
        if (total <= 0) { total = active["restEndsAt"] - _c.nowSeconds() + 0; }
        if (total < remaining) { total = remaining; }
        drawRestRing(dc, remaining, total);
        var hr = _c.config()["hr"] == true ? hrTop() : "";
        var header = "REST";
        if (hr.length() > 0 && !same(hr, "--")) { header = header + "   HR " + hr; }
        center(dc, 14, _tiny, COL_ACCENT, header);
        center(dc, 44, _huge, remaining <= 10 ? COL_WARN : COL_ACCENT, formatClock(remaining));
        var unit = active["unit"];
        var last = lastRestSummary(unit);
        if (last.length() > 0) {
            center(dc, 108, _tiny, COL_TEXT, fitWidth(dc, last, _tiny, 198));
        } else {
            center(dc, 108, _tiny, COL_TEXT2, "DONE " + _c.completedCount().toString() + "/" + _c.totalSetCount().toString() + " SETS");
        }
        center(dc, 126, _tiny, COL_TEXT2, fitWidth(dc, nextRestLabel(dc), _tiny, 196));
        center(dc, 152, _bodyBold, COL_ACCENT, "SELECT  SKIP REST");
        center(dc, 178, _tiny, COL_TEXT2, fitWidth(dc, "UP/DN +-15s  BACK MORE", _tiny, 190));
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) {
            center(dc, 204, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 190));
        } else if (_c.isStalePlan(active["plan"])) {
            center(dc, 204, _tiny, COL_WARN, "STALE PLAN");
        }
    }

    function drawPaused(dc) {
        var active = _c.state()["active"];
        center(dc, 14, _tiny, COL_ACCENT, "PAUSED");
        drawTitleText(dc, active["title"], 38, 194);
        drawDivider(dc, 78, 72);
        if (same(active["pausedFrom"], "resting") && active["pausedRest"] > 0) {
            center(dc, 90, _bodyBold, COL_WARN, "Rest paused at " + formatClock(active["pausedRest"]));
        } else {
            center(dc, 90, _bodyBold, COL_TEXT, "Workout saved on watch");
        }
        center(dc, 120, _tiny, COL_TEXT2, "DONE " + _c.completedCount().toString() + "/" + _c.totalSetCount().toString() + " SETS");
        center(dc, 154, _bodyBold, COL_ACCENT, "SELECT  RESUME");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) {
            center(dc, 182, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 186));
        } else {
            center(dc, 182, _tiny, COL_TEXT2, "BACK OPTIONS");
        }
        center(dc, 204, _tiny, COL_TEXT2, "Sets stay on watch");
    }

    function pluralWord(n, singular, plural) {
        return n == 1 ? singular : plural;
    }

    function drawReview(dc) {
        var active = _c.state()["active"];
        if (active == null) { drawHome(dc); return; }
        center(dc, 12, _tiny, COL_ACCENT, "REVIEW");
        center(dc, 26, _bodyBold, COL_TEXT, fitWidth(dc, active["title"], _bodyBold, 204));
        var doneSets = _c.completedCount();
        var reps = _c.totalReps();
        var summary = doneSets.toString() + " " + pluralWord(doneSets, "SET", "SETS")
            + "   " + reps.toString() + " " + pluralWord(reps, "REP", "REPS");
        center(dc, 52, _bodyBold, COL_TEXT, fitWidth(dc, summary, _bodyBold, 198));
        var open = _c.pendingCount();
        var skipped = _c.skippedCount();
        var status = "TIME " + formatClock(_c.sessionDurationSeconds());
        var statusColor = COL_TEXT2;
        if (open > 0) {
            status = status + "   OPEN " + open.toString();
            statusColor = COL_WARN;
        } else if (skipped > 0) {
            status = status + "   SKIP " + skipped.toString();
        } else {
            status = status + "   ALL SETS";
            statusColor = COL_OK;
        }
        center(dc, 80, _tiny, statusColor, fitWidth(dc, status, _tiny, 194));
        drawDivider(dc, 98, 70);
        var log = active["log"];
        var lines = [];
        for (var i = 0; i < log.size(); i++) {
            var sets = log[i]["sets"];
            var done = 0;
            for (var j = 0; j < sets.size(); j++) { if (sets[j]["done"] == true) { done++; } }
            if (done > 0) {
                lines.add(fitWidth(dc, log[i]["n"], _tiny, 132) + "   " + done.toString() + "/" + sets.size().toString());
            }
        }
        var shown = lines.size() > 3 ? 3 : lines.size();
        for (var r = 0; r < shown; r++) { center(dc, 108 + r * 18, _tiny, COL_TEXT, lines[r]); }
        if (lines.size() > 3) {
            center(dc, 108 + shown * 18, _tiny, COL_TEXT2, "+" + (lines.size() - shown).toString() + " more exercises");
        }
        center(dc, 176, _bodyBold, COL_ACCENT, "SELECT  FINISH");
        center(dc, 200, _tiny, COL_TEXT2, "BACK RESUME  MENU");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) { center(dc, 220, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 188)); }
    }

    function drawFinished(dc) {
        var active = _c.state()["active"];
        center(dc, 12, _tiny, COL_ACCENT, "COMPLETE");
        if (active["acked"] != true) {
            center(dc, 30, _title, COL_WARN, "PENDING SYNC");
            center(dc, 62, _tiny, COL_TEXT2, "Saved on watch - pending");
        } else {
            center(dc, 30, _title, COL_OK, "SYNCED");
            center(dc, 62, _tiny, COL_TEXT2, "Saved to OpenHybrid History");
        }
        drawDivider(dc, 80, 70);
        var actLine = "Garmin activity off";
        if (active["activity"] != null && active["activity"]["requested"] == true) {
            if (active["activity"]["saved"] == true) { actLine = "Garmin activity saved"; }
            else { actLine = "Garmin activity not saved"; }
        }
        center(dc, 88, _tiny, active["activity"] != null && active["activity"]["requested"] == true && active["activity"]["saved"] != true ? COL_WARN : COL_TEXT2, actLine);
        var dur = _c.sessionDurationSeconds();
        center(dc, 108, _bodyBold, COL_TEXT, fitWidth(dc, _c.completedCount().toString() + "/" + _c.totalSetCount().toString() + " SETS   " + formatClock(dur), _bodyBold, 196));
        var hr = _c.hrSummary();
        if (hr != null) {
            center(dc, 134, _tiny, COL_TEXT, "HR AVG " + hr["avg"].toString() + "  MAX " + hr["max"].toString());
        } else {
            center(dc, 134, _tiny, COL_TEXT2, "HR summary not recorded");
        }
        center(dc, 150, _tiny, COL_TEXT2, fitWidth(dc, active["title"] + "  -  " + _c.completedExerciseCount().toString() + " ex", _tiny, 190));
        if (active["acked"] != true) {
            center(dc, 170, _bodyBold, COL_ACCENT, "SELECT  RETRY SYNC");
        } else {
            center(dc, 170, _bodyBold, COL_ACCENT, "SELECT  HOME");
        }
        center(dc, 194, _tiny, COL_TEXT2, "MENU OPTIONS");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) { center(dc, 216, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 188)); }
    }

    // ---- edit / RIR / set type / logged sets -------------------------------

    function editFieldName(field) {
        if (same(field, "w")) { return "WEIGHT"; }
        if (same(field, "r")) { return "REPS"; }
        if (same(field, "sec")) { return "DURATION"; }
        return "DISTANCE";
    }

    function editFieldDisplay(field, unit) {
        var ui = _c.ui();
        if (same(field, "w")) { return formatWeight(ui["editW"], unit) + " " + unit; }
        if (same(field, "r")) { return ui["editR"].toString(); }
        if (same(field, "sec")) { return formatClock(ui["editSec"]); }
        return formatNum(ui["editDist"]) + " m";
    }

    function drawEdit(dc) {
        var ui = _c.ui();
        var active = _c.state()["active"];
        var ex = _c.currentExercise();
        var label = "SET";
        if (ex != null) {
            var idx = _c.findSetIndex(ui["editEx"], ui["editId"]);
            label = fitWidth(dc, ex["n"], _tiny, 142) + "   #" + (idx + 1).toString();
        }
        center(dc, 12, _tiny, COL_ACCENT, "EDIT SET");
        center(dc, 30, _tiny, COL_TEXT2, label);
        var fields = ui["editFields"];
        var fieldIdx = ui["editField"];
        if (fieldIdx < 0 || fieldIdx >= fields.size()) { return; }
        var field = fields[fieldIdx];
        var unit = active["unit"];
        center(dc, 58, _tiny, COL_ACCENT, editFieldName(field));
        drawHero(dc, 72, editFieldDisplay(field, unit), 208, COL_TEXT, _huge);
        var other = -1;
        for (var i = 0; i < fields.size(); i++) {
            if (i != fieldIdx) { other = i; }
        }
        if (other >= 0) {
            center(dc, 140, _tiny, COL_TEXT2, fitWidth(dc, editFieldName(fields[other]) + "   " + editFieldDisplay(fields[other], unit), _tiny, 188));
        } else {
            center(dc, 140, _tiny, COL_TEXT2, "UP/DN ADJUST  HOLD FAST");
        }
        var last = fieldIdx >= fields.size() - 1;
        center(dc, 164, _bodyBold, COL_ACCENT, last ? "SELECT  SAVE SET" : "SELECT  NEXT FIELD");
        center(dc, 190, _tiny, COL_TEXT2, fitWidth(dc, "UP/DN ADJUST   BACK", _tiny, 190));
        var note = ui["note"];
        if (note != null && note.length() > 0) { center(dc, 214, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 182)); }
    }

    function rirLabel(index) {
        var labels = ["Unrated", "RIR 0", "RIR 0.5", "RIR 1", "RIR 1.5", "RIR 2", "RIR 2.5", "RIR 3", "RIR 3.5", "RIR 4+"];
        if (index < 0 || index >= labels.size()) { return "Unrated"; }
        return labels[index];
    }

    function rirDescription(index) {
        var lines = [
            "No rating recorded",
            "RIR 0 - no reps left",
            "RIR 0.5 - half a rep left",
            "RIR 1 - one rep left",
            "RIR 1.5 - between 1 and 2",
            "RIR 2 - two reps left",
            "RIR 2.5 - between 2 and 3",
            "RIR 3 - three reps left",
            "RIR 3.5 - between 3 and 4",
            "RIR 4+ - plenty left"
        ];
        if (index < 0 || index >= lines.size()) { return lines[0]; }
        return lines[index];
    }

    function drawRir(dc) {
        var ui = _c.ui();
        var active = _c.state()["active"];
        var ex = active["log"][ui["rirTargetEx"]];
        var idx = _c.findSetIndex(ui["rirTargetEx"], ui["rirTargetId"]);
        center(dc, 12, _tiny, COL_ACCENT, "RATE SET");
        center(dc, 30, _tiny, COL_TEXT2, fitWidth(dc, ex["n"], _tiny, 140) + "   #" + (idx + 1).toString());
        var selected = ui["rirIndex"];
        drawHero(dc, 48, rirLabel(selected), 196, COL_ACCENT, _big);
        center(dc, 106, _tiny, COL_TEXT2, fitWidth(dc, rirDescription(selected), _tiny, 196));
        // Compact 10-stop scale; selected stop is enlarged.
        var spacing = 17;
        var left = 130 - (9 * spacing) / 2;
        for (var i = 0; i < 10; i++) {
            var x = left + i * spacing;
            var radius = i == selected ? 5 : 2;
            dc.setColor(i == selected ? COL_ACCENT : (i < selected ? COL_TEXT2 : COL_DIVIDER), i == selected ? COL_ACCENT : (i < selected ? COL_TEXT2 : COL_DIVIDER));
            dc.fillCircle(x, 134, radius);
        }
        center(dc, 146, _tiny, COL_TEXT2, selected == 0 ? "Unrated is not RIR 0" : "0 = none left   4+ = plenty");
        center(dc, 170, _bodyBold, COL_ACCENT, "SELECT  SAVE RATING");
        center(dc, 196, _tiny, COL_TEXT2, fitWidth(dc, "UP/DN ADJUST  BACK", _tiny, 190));
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) { center(dc, 218, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 188)); }
    }

    function drawSetType(dc) {
        var ui = _c.ui();
        var active = _c.state()["active"];
        var ex = _c.currentExercise();
        var idx = _c.currentSetIndex();
        var options = _c.setTypeOptions();
        center(dc, 12, _tiny, COL_ACCENT, "SET TYPE");
        center(dc, 30, _tiny, COL_TEXT2, ex == null ? "Current set" : fitWidth(dc, ex["n"], _tiny, 140) + "   #" + (idx + 1).toString());
        var selected = ui["setTypeIndex"];
        for (var i = 0; i < options.size(); i++) {
            var y = 52 + i * 30;
            if (i == selected) { drawSelection(dc, y, 26, 200); }
            center(dc, y + 1, _bodyBold, i == selected ? COL_TEXT : COL_TEXT2, options[i]["label"]);
        }
        if (selected >= 0 && selected < options.size()) {
            center(dc, 176, _tiny, selected == 0 ? COL_TEXT2 : COL_WARN, fitWidth(dc, options[selected]["hint"], _tiny, 196));
        }
        center(dc, 200, _tiny, COL_TEXT2, "SELECT APPLY   BACK");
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
        var exPart = fitWidth(dc, ex["n"], _body, 116);
        return exPart + "  #" + entry["ordinal"].toString() + "  " + value;
    }

    function drawLogged(dc) {
        var ui = _c.ui();
        var entries = ui["logged"];
        center(dc, 12, _tiny, COL_ACCENT, "LOGGED SETS");
        center(dc, 30, _tiny, COL_TEXT2, "Select a set to edit");
        var selected = ui["loggedIndex"];
        var scroll = ui["loggedScroll"];
        for (var r = 0; r < 5; r++) {
            var idx = scroll + r;
            if (idx >= entries.size()) { break; }
            var y = 52 + r * 26;
            if (idx == selected) { drawSelection(dc, y - 1, 24, 212); }
            center(dc, y, _body, idx == selected ? COL_TEXT : COL_TEXT2, fitWidth(dc, loggedLabel(dc, entries[idx]), _body, 200));
        }
        center(dc, 190, _tiny, COL_TEXT2, "UP/DN MOVE  SELECT EDIT");
        center(dc, 208, _tiny, COL_TEXT2, "BACK CLOSE");
    }

    // ---- picker / overview / discard ---------------------------------------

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
        center(dc, 30, _tiny, COL_TEXT2, "Cached exercises");
        if (!(items instanceof Array) || items.size() == 0) {
            center(dc, 90, _bodyBold, COL_TEXT, "No cached exercises");
            center(dc, 120, _tiny, COL_TEXT2, "Sync with phone to refresh");
            center(dc, 204, _tiny, COL_TEXT2, "BACK CLOSE");
            return;
        }
        var selected = ui["pickerIndex"];
        var scroll = ui["pickerScroll"];
        for (var r = 0; r < 4; r++) {
            var idx = scroll + r;
            if (idx >= items.size()) { break; }
            var y = 54 + r * 30;
            if (idx == selected) { drawSelection(dc, y - 2, 27, 210); }
            center(dc, y, _body, idx == selected ? COL_TEXT : COL_TEXT2, fitWidth(dc, pickerItemLabel(items[idx]), _body, 194));
        }
        var note = ui["note"];
        if (note != null && note.length() > 0) {
            center(dc, 186, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 190));
        } else {
            center(dc, 186, _tiny, COL_TEXT2, "UP/DN MOVE  SELECT PICK");
        }
        center(dc, 206, _tiny, COL_TEXT2, "BACK CANCEL");
    }

    function overviewLabel(dc, ex) {
        var sets = ex["sets"];
        var done = 0;
        var pending = 0;
        var skipped = 0;
        for (var i = 0; i < sets.size(); i++) {
            if (sets[i]["done"] == true) { done++; }
            else if (sets[i]["skipped"] == true) { skipped++; }
            else { pending++; }
        }
        var stateText = done.toString() + "/" + sets.size().toString();
        if (pending == 0 && skipped == 0) { stateText = "DONE"; }
        else if (pending == 0 && skipped > 0) { stateText = "SKIP"; }
        return fitWidth(dc, ex["n"], _body, 146) + "   " + stateText;
    }

    function drawOverview(dc) {
        var ui = _c.ui();
        var l = _c.log();
        center(dc, 12, _tiny, COL_ACCENT, "EXERCISES");
        center(dc, 30, _tiny, COL_TEXT2, "Jump to a pending set");
        if (!(l instanceof Array)) { return; }
        var selected = ui["overviewIndex"];
        var scroll = ui["overviewScroll"];
        for (var r = 0; r < 4; r++) {
            var idx = scroll + r;
            if (idx >= l.size()) { break; }
            var y = 54 + r * 30;
            if (idx == selected) { drawSelection(dc, y - 2, 27, 220); }
            center(dc, y, _body, idx == selected ? COL_TEXT : COL_TEXT2, overviewLabel(dc, l[idx]));
        }
        var note = ui["note"];
        if (note != null && note.length() > 0) {
            center(dc, 186, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 188));
        } else {
            center(dc, 186, _tiny, COL_TEXT2, "UP/DN MOVE  SELECT JUMP");
        }
        center(dc, 206, _tiny, COL_TEXT2, "BACK CLOSE");
    }

    function drawConfirmDiscard(dc) {
        center(dc, 14, _tiny, COL_DANGER, "DISCARD");
        center(dc, 42, _title, COL_TEXT, "Discard workout?");
        drawDivider(dc, 82, 70);
        center(dc, 96, _tiny, COL_TEXT2, "All logged sets on this watch");
        center(dc, 114, _tiny, COL_TEXT2, "will be removed and NOT saved");
        center(dc, 132, _tiny, COL_TEXT2, "to OpenHybrid or Garmin.");
        center(dc, 166, _bodyBold, COL_DANGER, "SELECT  DISCARD");
        center(dc, 194, _bodyBold, COL_ACCENT, "BACK  KEEP");
        center(dc, 220, _tiny, COL_TEXT2, "Cannot undo");
    }

    // ---- menu / settings ----------------------------------------------------

    function drawMenu(dc) {
        var ui = _c.ui();
        var items = _c.menuItems();
        var selected = ui["menuIndex"];
        var scroll = ui["menuScroll"];
        center(dc, 12, _tiny, COL_ACCENT, "OPTIONS  " + (selected + 1).toString() + "/" + items.size().toString());
        for (var r = 0; r < 5; r++) {
            var idx = scroll + r;
            if (idx >= items.size()) { break; }
            var y = 40 + r * 26;
            if (idx == selected) { drawSelection(dc, y - 1, 24, 210); }
            center(dc, y, _body, idx == selected ? COL_TEXT : COL_TEXT2, fitWidth(dc, items[idx]["label"], _body, 194));
        }
        center(dc, 188, _tiny, COL_TEXT2, "UP/DN MOVE  SELECT");
        center(dc, 206, _tiny, COL_TEXT2, "BACK CLOSE");
    }

    function drawSettings(dc) {
        var ui = _c.ui();
        var items = _c.settingsItems();
        center(dc, 12, _tiny, COL_ACCENT, "SETTINGS");
        center(dc, 30, _tiny, COL_TEXT2, "Synced from phone");
        var selected = ui["settingsIndex"];
        var scroll = 0;
        if (selected >= 5) { scroll = selected - 4; }
        for (var r = 0; r < 5; r++) {
            var idx = scroll + r;
            if (idx >= items.size()) { break; }
            var y = 54 + r * 27;
            if (idx == selected) { drawSelection(dc, y - 1, 24, 216); }
            var color = idx == selected ? COL_TEXT : COL_TEXT2;
            var line = items[idx]["label"] + "   " + items[idx]["value"];
            center(dc, y, _body, color, fitWidth(dc, line, _body, 194));
        }
        var note = ui["note"];
        if (note != null && note.length() > 0) {
            center(dc, 190, _tiny, COL_WARN, fitWidth(dc, note, _tiny, 190));
        } else {
            center(dc, 190, _tiny, COL_TEXT2, "SELECT SYNC / INFO");
        }
        center(dc, 210, _tiny, COL_TEXT2, "BACK CLOSE");
    }
}
