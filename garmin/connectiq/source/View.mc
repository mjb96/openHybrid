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
    const COL_SURFACE2 = 0x282C26;
    const COL_DIVIDER = 0x353A33;
    const COL_TEXT = 0xF3F2ED;
    const COL_TEXT2 = 0xACB0A8;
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

    // Width of a rounded selection/focus bar that stays inside the circular
    // display at its top/bottom edges. Rounded corners sit at y+radius, so the
    // chord is measured just inside the corners rather than at the raw top.
    function selectionWidth(y, height, cap) {
        var radius = 8;
        var topProbe = y + radius;
        var bottomProbe = y + height - radius;
        var d1 = topProbe > 130.0 ? topProbe - 130.0 : 130.0 - topProbe;
        var d2 = bottomProbe > 130.0 ? bottomProbe - 130.0 : 130.0 - bottomProbe;
        var worst = d1 > d2 ? d1 : d2;
        var inner = 130.0 * 130.0 - worst * worst;
        var chord = inner > 0.0 ? 2.0 * Math.sqrt(inner) : 100.0;
        var w = Math.floor(chord - 10.0).toNumber();
        if (w > cap) { w = cap; }
        if (w < 120) { w = 120; }
        return w;
    }

    function drawSelection(dc, y, height, width) {
        var w = selectionWidth(y, height, width);
        dc.setColor(COL_ACTION, COL_ACTION);
        dc.fillRoundedRectangle(130 - w / 2.0, y, w, height, 8);
        return w;
    }

    // Left/right aligned row inside a fixed chord-safe width. Used for plan
    // preview, settings, overview and logged-set tables.
    function drawPair(dc, y, left, right, width, font, leftColor, rightColor) {
        var rText = right == null ? "" : right.toString();
        var rw = dc.getTextWidthInPixels(rText, font);
        var maxRight = width * 0.56;
        if (rw > maxRight) {
            rText = fitWidth(dc, rText, font, maxRight);
            rw = dc.getTextWidthInPixels(rText, font);
        }
        var avail = width - rw - 8;
        if (avail < 32) { avail = 32; }
        var lText = fitWidth(dc, left, font, avail);
        var x0 = 130 - width / 2.0;
        var x1 = 130 + width / 2.0;
        dc.setColor(leftColor, Graphics.COLOR_TRANSPARENT);
        dc.drawText(x0, y, font, lText, Graphics.TEXT_JUSTIFY_LEFT);
        dc.setColor(rightColor, Graphics.COLOR_TRANSPARENT);
        dc.drawText(x1, y, font, rText, Graphics.TEXT_JUSTIFY_RIGHT);
    }

    // Compact warning/status pill for storage errors, stale sync or explicit
    // retry notices. Keeps error states visually distinct from normal hints.
    function drawNotice(dc, y, text, color) {
        if (text == null || text.length() == 0) { return; }
        var h = 20;
        var safe = Math.floor(chordSafeWidth(y, h) - 16.0).toNumber();
        if (safe > 190) { safe = 190; }
        var s = fitWidth(dc, text, _tiny, safe - 18);
        var w = dc.getTextWidthInPixels(s, _tiny) + 18;
        dc.setColor(COL_SURFACE2, COL_SURFACE2);
        dc.fillRoundedRectangle(130 - w / 2.0, y, w, h, 8);
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawText(130, y + 2, _tiny, s, Graphics.TEXT_JUSTIFY_CENTER);
    }

    function chordSafeWidth(y, height) {
        var top = y;
        var bottom = y + height;
        var d1 = top > 130.0 ? top - 130.0 : 130.0 - top;
        var d2 = bottom > 130.0 ? bottom - 130.0 : 130.0 - bottom;
        var worst = d1 > d2 ? d1 : d2;
        var inner = 130.0 * 130.0 - worst * worst;
        return inner > 0.0 ? 2.0 * Math.sqrt(inner) : 100.0;
    }

    function drawHeader(dc, text, color) {
        center(dc, 12, _tiny, color, text);
    }

    function drawSubheader(dc, text, color) {
        center(dc, 30, _tiny, color, text);
    }

    function noteColor() {
        var tone = _c.noteTone();
        if (same(tone, "ok")) { return COL_OK; }
        if (same(tone, "info")) { return COL_ACCENT; }
        return COL_WARN;
    }

    function drawNote(dc, y, fallbackText) {
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, y, note, noteColor());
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
        center(dc, 22, _tiny, COL_ACCENT, "OPENHYBRID");
        center(dc, 42, _title, COL_TEXT, "OH STRENGTH");
        drawDivider(dc, 84, 68);
        center(dc, 100, _bodyBold, COL_ACCENT, "Phone optional");
        center(dc, 130, _tiny, COL_TEXT2, "Plans cached on watch");
        center(dc, 148, _tiny, COL_TEXT2, "Log offline. Sync later.");
        center(dc, 184, _bodyBold, COL_ACCENT, "SELECT  START");
        drawNote(dc, 212, "HOLD UP MENU");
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
        center(dc, 12, _tiny, COL_ACCENT, "OPENHYBRID");
        var linked = _c.state()["lastPhoneAt"] > 0 && (_c.nowSeconds() - _c.state()["lastPhoneAt"]) < 300;
        var status = (linked ? "LINKED  " : "OFFLINE  ") + cache["order"].size().toString() + " PLANS";
        var statusY = 29;
        dc.setColor(linked ? COL_OK : COL_MUTED, linked ? COL_OK : COL_MUTED);
        dc.fillCircle(130 - dc.getTextWidthInPixels(status, _tiny) / 2 - 10, statusY + 8, 3);
        center(dc, statusY, _tiny, linked ? COL_OK : COL_TEXT2, status);
        var total = cache["order"].size() + 1;
        if (cache["order"].size() == 0) {
            center(dc, 70, _bodyBold, COL_TEXT, "No cached plans");
            center(dc, 98, _tiny, COL_TEXT2, "Start unplanned now");
            center(dc, 116, _tiny, COL_TEXT2, "or sync with OpenHybrid");
            center(dc, 152, _bodyBold, COL_ACCENT, "SELECT  UNPLANNED");
            drawNote(dc, 186, "HOLD UP MENU");
            return;
        }
        var selected = _c.ui()["menuIndex"];
        if (selected >= total) { selected = total - 1; }
        var first = 0;
        if (selected >= 4) { first = selected - 3; }
        var rowW = selectionWidth(50, 28, 210);
        for (var r = 0; r < 4; r++) {
            var idx = first + r;
            if (idx >= total) { break; }
            var y = 50 + r * 33;
            if (idx == selected) { drawSelection(dc, y, 28, 210); }
            var color = idx == selected ? COL_TEXT : COL_TEXT2;
            center(dc, y + 1, _bodyBold, color, fitWidth(dc, homeTitleForRow(idx), _bodyBold, rowW - 10));
        }
        center(dc, 177, _tiny, COL_TEXT2, fitWidth(dc, homeMetaForRow(selected), _tiny, 204));
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 197, note, noteColor());
            center(dc, 219, _tiny, COL_TEXT2, "HOLD UP MENU");
        } else {
            center(dc, 198, _tiny, COL_TEXT2, "UP/DN MOVE  SELECT");
            center(dc, 218, _tiny, COL_TEXT2, "HOLD UP MENU");
        }
    }

    function drawReady(dc) {
        var plan = _c.cachePlan(_c.choosePid());
        if (plan == null) { drawHome(dc); return; }
        var ex = plan["ex"];
        var setCount = 0;
        for (var i = 0; i < ex.size(); i++) { setCount += ex[i]["s"].size(); }
        var stale = _c.isStalePlan(plan);
        var pages = _c.readyPageCount();
        var page = _c.ui()["readyPage"];
        if (page < 0) { page = 0; }
        if (page >= pages) { page = pages - 1; }
        var header = stale ? "STALE PLAN" : "READY";
        if (pages > 1) { header = header + "  " + (page + 1).toString() + "/" + pages.toString(); }
        center(dc, 11, _tiny, stale ? COL_WARN : COL_ACCENT, header);
        drawTitleText(dc, plan["title"], 27, 194);
        var meta = ex.size().toString() + " ex   " + setCount.toString() + " sets";
        if (plan.hasKey("est")) { meta = meta + "   ~" + plan["est"].toString() + " min"; }
        center(dc, 59, _tiny, COL_TEXT2, fitWidth(dc, meta, _tiny, 196));
        var second = plan["unit"] + "   " + planKindLabel(plan);
        if (plan.hasKey("day")) { second = second + "   " + plan["day"]; }
        center(dc, 76, _tiny, stale ? COL_WARN : COL_TEXT2, fitWidth(dc, second, _tiny, 190));
        drawDivider(dc, 92, 84);
        var startIdx = page * 3;
        var rowW = 212;
        for (var r = 0; r < 3; r++) {
            var idx = startIdx + r;
            if (idx >= ex.size()) { break; }
            var tex = ex[idx];
            var nSets = tex["s"].size();
            var setLabel = nSets.toString() + " " + (nSets == 1 ? "set" : "sets");
            drawPair(dc, 101 + r * 22, tex["n"], setLabel, rowW, _body, COL_TEXT, COL_TEXT2);
        }
        center(dc, 172, _bodyBold, COL_ACCENT, "SELECT  START");
        var hint1 = pages > 1 ? "UP/DN PAGE  BACK PLANS" : "BACK PLANS";
        center(dc, 194, _tiny, COL_TEXT2, fitWidth(dc, hint1, _tiny, 196));
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 209, note, noteColor());
        } else {
            center(dc, 211, _tiny, COL_TEXT2, "HOLD UP MENU");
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
        drawExerciseName(dc, ex["n"], 27, 198);
        if (set == null) {
            drawDivider(dc, 78, 64);
            if (_c.completedCount() > 0) {
                center(dc, 90, _bodyBold, COL_OK, "All sets handled");
                center(dc, 118, _tiny, COL_TEXT2, "Review or jump via overview");
                center(dc, 160, _bodyBold, COL_ACCENT, "SELECT  REVIEW");
            } else {
                center(dc, 90, _bodyBold, COL_TEXT2, "No sets logged");
                center(dc, 118, _tiny, COL_TEXT2, "Restore skipped or use overview");
                center(dc, 158, _bodyBold, COL_ACCENT, "SELECT  OVERVIEW");
            }
            var emptyNote = _c.ui()["note"];
            if (emptyNote != null && emptyNote.length() > 0) {
                drawNotice(dc, 183, emptyNote, noteColor());
            } else {
                center(dc, 185, _tiny, COL_TEXT2, "BACK MENU   HOLD UP MENU");
            }
            return;
        }
        var unit = active["unit"];
        center(dc, 73, _tiny, COL_TEXT2, fitWidth(dc, targetLine(set, unit), _tiny, 212));
        var prev = prevLine(ex);
        if (prev.length() > 0) {
            center(dc, 90, _tiny, COL_TEXT2, fitWidth(dc, prev, _tiny, 206));
        } else {
            drawDivider(dc, 101, 128);
        }
        var primary = primaryValues(set, unit);
        drawHero(dc, 104, primary, 214, COL_TEXT, _big);

        var note = _c.ui()["note"];
        var setType = set["type"] == null ? "" : set["type"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 157, note, noteColor());
        } else if (_c.isStalePlan(active["plan"])) {
            center(dc, 158, _tiny, COL_WARN, "STALE PLAN - sync to refresh");
        } else {
            var meta = "DONE " + _c.completedCount().toString() + "/" + _c.totalSetCount().toString() + " SETS";
            var flag = "";
            if (setType.length() > 0) {
                flag = same(setType, "W") ? "WARM-UP" : (same(setType, "D") ? "DROP SET" : (same(setType, "F") ? "FAILURE" : ""));
            } else if (ex.hasKey("g")) {
                flag = "SUPERSET";
            }
            if (flag.length() > 0) { meta = flag + "   " + meta; }
            center(dc, 158, _tiny, flag.length() > 0 ? COL_ACCENT : COL_TEXT2, fitWidth(dc, meta, _tiny, 202));
        }
        center(dc, 179, _bodyBold, COL_ACCENT, "SELECT  LOG SET");
        center(dc, 203, _tiny, COL_TEXT2, fitWidth(dc, "UP/DN WT  BACK MENU", _tiny, 184));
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
        var prefix = "LAST  " + (setIdx + 1).toString() + "/" + ex["sets"].size().toString();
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
            var available = 198 - dc.getTextWidthInPixels(prefix, _tiny);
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
        dc.setPenWidth(3);
        dc.setColor(COL_DIVIDER, Graphics.COLOR_TRANSPARENT);
        dc.drawArc(130, 130, 112, Graphics.ARC_CLOCKWISE, 0, 0);
        if (fraction > 0.0) {
            dc.setPenWidth(5);
            dc.setColor(remaining <= 10 ? COL_WARN : COL_ACCENT, Graphics.COLOR_TRANSPARENT);
            if (fraction >= 0.995) {
                dc.drawArc(130, 130, 112, Graphics.ARC_CLOCKWISE, 0, 0);
            } else {
                var sweep = Math.round(360.0 * fraction).toNumber();
                if (sweep >= 360) { sweep = 359; }
                dc.drawArc(130, 130, 112, Graphics.ARC_CLOCKWISE, 90, 90 - sweep);
            }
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
        center(dc, 30, _tiny, COL_ACCENT, header);
        center(dc, 45, _huge, remaining <= 10 ? COL_WARN : COL_ACCENT, formatClock(remaining));
        var unit = active["unit"];
        var last = lastRestSummary(unit);
        if (last.length() > 0) {
            center(dc, 107, _tiny, COL_TEXT, fitWidth(dc, last, _tiny, 206));
        } else {
            center(dc, 107, _tiny, COL_TEXT2, "DONE " + _c.completedCount().toString() + "/" + _c.totalSetCount().toString() + " SETS");
        }
        center(dc, 125, _tiny, COL_TEXT2, fitWidth(dc, nextRestLabel(dc), _tiny, 200));
        center(dc, 148, _bodyBold, COL_ACCENT, "SELECT  SKIP REST");
        center(dc, 173, _tiny, COL_TEXT2, fitWidth(dc, "UP/DN +-15s  BACK MENU", _tiny, 192));
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 196, note, noteColor());
        } else if (_c.isStalePlan(active["plan"])) {
            center(dc, 200, _tiny, COL_WARN, "STALE PLAN");
        }
    }

    function drawPaused(dc) {
        var active = _c.state()["active"];
        center(dc, 12, _tiny, COL_ACCENT, "PAUSED");
        drawTitleText(dc, active["title"], 36, 194);
        drawDivider(dc, 76, 72);
        if (same(active["pausedFrom"], "resting") && active["pausedRest"] > 0) {
            center(dc, 88, _bodyBold, COL_WARN, "Rest paused at " + formatClock(active["pausedRest"]));
        } else {
            center(dc, 88, _bodyBold, COL_TEXT, "Workout saved on watch");
        }
        center(dc, 117, _tiny, COL_TEXT2, "DONE " + _c.completedCount().toString() + "/" + _c.totalSetCount().toString() + " SETS");
        center(dc, 148, _bodyBold, COL_ACCENT, "SELECT  RESUME");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 176, note, noteColor());
        } else {
            center(dc, 180, _tiny, COL_TEXT2, "BACK MENU");
        }
        center(dc, 204, _tiny, COL_TEXT2, "Sets stay on watch");
    }

    function pluralWord(n, singular, plural) {
        return n == 1 ? singular : plural;
    }

    function drawReview(dc) {
        var active = _c.state()["active"];
        if (active == null) { drawHome(dc); return; }
        center(dc, 10, _tiny, COL_ACCENT, "REVIEW");
        center(dc, 24, _bodyBold, COL_TEXT, fitWidth(dc, active["title"], _bodyBold, 204));
        var doneSets = _c.completedCount();
        var reps = _c.totalReps();
        var summary = doneSets.toString() + " " + pluralWord(doneSets, "SET", "SETS")
            + "   " + reps.toString() + " " + pluralWord(reps, "REP", "REPS");
        center(dc, 50, _bodyBold, COL_TEXT, fitWidth(dc, summary, _bodyBold, 198));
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
        center(dc, 77, _tiny, statusColor, fitWidth(dc, status, _tiny, 194));
        drawDivider(dc, 95, 70);
        var log = active["log"];
        var lines = [];
        for (var i = 0; i < log.size(); i++) {
            var sets = log[i]["sets"];
            var done = 0;
            for (var j = 0; j < sets.size(); j++) { if (sets[j]["done"] == true) { done++; } }
            if (done > 0) {
                lines.add({ "name" => log[i]["n"], "count" => done.toString() + "/" + sets.size().toString() });
            }
        }
        var shown = lines.size() > 3 ? 3 : lines.size();
        var rowW = 204;
        for (var r = 0; r < shown; r++) {
            drawPair(dc, 103 + r * 18, lines[r]["name"], lines[r]["count"], rowW, _tiny, COL_TEXT, COL_TEXT2);
        }
        if (lines.size() > 3) {
            center(dc, 103 + shown * 18, _tiny, COL_TEXT2, "+" + (lines.size() - shown).toString() + " more exercises");
        }
        center(dc, 169, _bodyBold, COL_ACCENT, "SELECT  FINISH");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 194, note, noteColor());
        } else {
            var hint = open > 0 ? "BACK RESUME" : "BACK MENU";
            center(dc, 190, _tiny, COL_TEXT2, hint);
            center(dc, 207, _tiny, COL_TEXT2, "HOLD UP MENU");
        }
    }

    function drawFinished(dc) {
        var active = _c.state()["active"];
        center(dc, 10, _tiny, COL_ACCENT, "COMPLETE");
        if (active["acked"] != true) {
            center(dc, 27, _title, COL_WARN, "PENDING SYNC");
            center(dc, 59, _tiny, COL_TEXT2, "Saved on watch - pending");
        } else {
            center(dc, 27, _title, COL_OK, "SYNCED");
            center(dc, 59, _tiny, COL_TEXT2, "Saved to OpenHybrid History");
        }
        drawDivider(dc, 77, 70);
        var actLine = "Garmin activity off";
        var actWarn = false;
        if (active["activity"] != null && active["activity"]["requested"] == true) {
            if (active["activity"]["saved"] == true) { actLine = "Garmin activity saved"; }
            else { actLine = "Garmin activity not saved"; actWarn = true; }
        }
        center(dc, 86, _tiny, actWarn ? COL_WARN : COL_TEXT2, actLine);
        var dur = _c.sessionDurationSeconds();
        center(dc, 106, _bodyBold, COL_TEXT, fitWidth(dc, _c.completedCount().toString() + "/" + _c.totalSetCount().toString() + " SETS   " + formatClock(dur), _bodyBold, 196));
        var hr = _c.hrSummary();
        if (hr != null) {
            center(dc, 132, _tiny, COL_TEXT, "HR AVG " + hr["avg"].toString() + "  MAX " + hr["max"].toString());
        } else {
            center(dc, 132, _tiny, COL_TEXT2, "HR summary not recorded");
        }
        center(dc, 148, _tiny, COL_TEXT2, fitWidth(dc, active["title"] + "  -  " + _c.completedExerciseCount().toString() + " ex", _tiny, 190));
        if (active["acked"] != true) {
            center(dc, 166, _bodyBold, COL_ACCENT, "SELECT  RETRY SYNC");
        } else {
            center(dc, 166, _bodyBold, COL_ACCENT, "SELECT  HOME");
        }
        center(dc, 190, _tiny, COL_TEXT2, "HOLD UP MENU");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 208, note, noteColor());
        }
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

    function editStepHint(field, unit) {
        if (same(field, "w")) {
            return "+/-" + formatWeight(_c.weightStep(), unit) + unit + "   HOLD FAST";
        }
        if (same(field, "r")) { return "+/-1 rep   HOLD FAST"; }
        if (same(field, "sec")) { return "+/-5s   HOLD FAST"; }
        return "+/-5m   HOLD FAST";
    }

    function drawEdit(dc) {
        var ui = _c.ui();
        var active = _c.state()["active"];
        var ex = _c.currentExercise();
        var fields = ui["editFields"];
        var fieldIdx = ui["editField"];
        if (fieldIdx < 0 || fieldIdx >= fields.size()) { return; }
        var header = "EDIT SET";
        if (fields.size() > 1) { header = header + "   " + (fieldIdx + 1).toString() + "/" + fields.size().toString(); }
        center(dc, 10, _tiny, COL_ACCENT, header);
        var label = "SET";
        var editExIdx = ui["editEx"];
        var activeLog = active["log"];
        if (editExIdx >= 0 && editExIdx < activeLog.size()) {
            var idx = _c.findSetIndex(editExIdx, ui["editId"]);
            label = fitWidth(dc, activeLog[editExIdx]["n"], _tiny, 138) + "   #" + (idx + 1).toString();
        }
        center(dc, 27, _tiny, COL_TEXT2, label);
        var field = fields[fieldIdx];
        var unit = active["unit"];
        center(dc, 55, _tiny, COL_ACCENT, editFieldName(field));
        drawHero(dc, 69, editFieldDisplay(field, unit), 208, COL_TEXT, _huge);
        var other = -1;
        for (var i = 0; i < fields.size(); i++) {
            if (i != fieldIdx) { other = i; }
        }
        if (other >= 0) {
            center(dc, 135, _tiny, COL_TEXT2, fitWidth(dc, editFieldName(fields[other]) + "   " + editFieldDisplay(fields[other], unit), _tiny, 188));
        } else {
            drawDivider(dc, 138, 84);
        }
        var last = fieldIdx >= fields.size() - 1;
        center(dc, 158, _bodyBold, COL_ACCENT, last ? "SELECT  SAVE SET" : "SELECT  NEXT FIELD");
        center(dc, 181, _tiny, COL_TEXT2, fitWidth(dc, editStepHint(field, unit), _tiny, 200));
        var note = ui["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 200, note, noteColor());
        } else {
            center(dc, 203, _tiny, COL_TEXT2, "BACK CANCEL");
        }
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
        center(dc, 10, _tiny, COL_ACCENT, "RATE SET");
        center(dc, 27, _tiny, COL_TEXT2, fitWidth(dc, ex["n"], _tiny, 136) + "   #" + (idx + 1).toString());
        var selected = ui["rirIndex"];
        drawHero(dc, 46, rirLabel(selected), 196, COL_ACCENT, _big);
        center(dc, 102, _tiny, COL_TEXT2, fitWidth(dc, rirDescription(selected), _tiny, 196));
        var spacing = 17;
        var left = 130 - (9 * spacing) / 2;
        dc.setColor(COL_DIVIDER, Graphics.COLOR_TRANSPARENT);
        dc.drawLine(left, 132, left + 9 * spacing, 132);
        for (var i = 0; i < 10; i++) {
            var x = left + i * spacing;
            var radius = i == selected ? 5 : 2;
            var dotColor = i == selected ? COL_ACCENT : (i < selected ? COL_TEXT2 : COL_MUTED);
            dc.setColor(dotColor, dotColor);
            dc.fillCircle(x, 132, radius);
        }
        center(dc, 146, _tiny, COL_TEXT2, selected == 0 ? "Unrated is not RIR 0" : "0 = none left   4+ = plenty");
        center(dc, 168, _bodyBold, COL_ACCENT, "SELECT  SAVE RATING");
        var note = ui["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 193, note, noteColor());
        } else {
            center(dc, 196, _tiny, COL_TEXT2, "UP/DN ADJUST  BACK");
        }
    }

    function drawSetType(dc) {
        var ui = _c.ui();
        var active = _c.state()["active"];
        var ex = _c.currentExercise();
        var idx = _c.currentSetIndex();
        var options = _c.setTypeOptions();
        center(dc, 10, _tiny, COL_ACCENT, "SET TYPE");
        center(dc, 27, _tiny, COL_TEXT2, ex == null ? "Current set" : fitWidth(dc, ex["n"], _tiny, 134) + "   #" + (idx + 1).toString());
        var selected = ui["setTypeIndex"];
        var rowW = selectionWidth(50, 26, 206);
        for (var i = 0; i < options.size(); i++) {
            var y = 51 + i * 29;
            if (i == selected) { drawSelection(dc, y - 1, 26, 206); }
            center(dc, y, _bodyBold, i == selected ? COL_TEXT : COL_TEXT2, fitWidth(dc, options[i]["label"], _bodyBold, rowW - 16));
        }
        var note = ui["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 170, note, noteColor());
        } else if (selected >= 0 && selected < options.size()) {
            center(dc, 173, _tiny, COL_TEXT2, fitWidth(dc, options[selected]["hint"], _tiny, 196));
        }
        center(dc, 197, _tiny, COL_TEXT2, "SELECT APPLY   BACK");
    }

    function loggedLeft(entry) {
        var l = _c.log();
        var exIdx = entry["ex"];
        if (!(l instanceof Array) || exIdx < 0 || exIdx >= l.size()) { return ""; }
        return "#" + entry["ordinal"].toString() + "  " + l[exIdx]["n"];
    }

    function loggedRight(entry, unit) {
        var l = _c.log();
        var exIdx = entry["ex"];
        if (!(l instanceof Array) || exIdx < 0 || exIdx >= l.size()) { return ""; }
        var set = _c.findSet(exIdx, entry["id"]);
        if (set == null) { return ""; }
        return setSummary(set, unit);
    }

    function drawLogged(dc) {
        var ui = _c.ui();
        var entries = ui["logged"];
        var selected = ui["loggedIndex"];
        var scroll = ui["loggedScroll"];
        center(dc, 10, _tiny, COL_ACCENT, "LOGGED  " + (selected + 1).toString() + "/" + entries.size().toString());
        center(dc, 27, _tiny, COL_TEXT2, "Select a set to edit");
        var active = _c.state()["active"];
        var unit = active == null ? "kg" : active["unit"];
        var rowW = selectionWidth(51, 26, 208);
        for (var r = 0; r < 5; r++) {
            var idx = scroll + r;
            if (idx >= entries.size()) { break; }
            var y = 52 + r * 26;
            if (idx == selected) { drawSelection(dc, y - 1, 25, 208); }
            var leftColor = idx == selected ? COL_TEXT : COL_TEXT;
            var rightColor = idx == selected ? COL_TEXT : COL_TEXT2;
            drawPair(dc, y + 3, loggedLeft(entries[idx]), loggedRight(entries[idx], unit), rowW - 4, _tiny, leftColor, rightColor);
        }
        center(dc, 189, _tiny, COL_TEXT2, "UP/DN MOVE   SELECT EDIT");
        center(dc, 207, _tiny, COL_TEXT2, "BACK CLOSE");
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
        center(dc, 10, _tiny, COL_ACCENT, pickerTitle(ui["pickerFor"]));
        if (!(items instanceof Array) || items.size() == 0) {
            center(dc, 29, _tiny, COL_TEXT2, "Cached exercises");
            center(dc, 88, _bodyBold, COL_TEXT, "No cached exercises");
            center(dc, 116, _tiny, COL_TEXT2, "Sync with phone to refresh");
            center(dc, 194, _tiny, COL_TEXT2, "BACK CLOSE");
            return;
        }
        var selected = ui["pickerIndex"];
        var scroll = ui["pickerScroll"];
        center(dc, 29, _tiny, COL_TEXT2, fitWidth(dc, "Cached exercises " + (selected + 1).toString() + "/" + items.size().toString(), _tiny, 166));
        var rowW = selectionWidth(51, 26, 208);
        for (var r = 0; r < 4; r++) {
            var idx = scroll + r;
            if (idx >= items.size()) { break; }
            var y = 52 + r * 30;
            if (idx == selected) { drawSelection(dc, y - 1, 26, 208); }
            center(dc, y, _body, idx == selected ? COL_TEXT : COL_TEXT2, fitWidth(dc, pickerItemLabel(items[idx]), _body, rowW - 10));
        }
        var note = ui["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 178, note, noteColor());
        } else {
            center(dc, 181, _tiny, COL_TEXT2, "UP/DN MOVE   SELECT PICK");
        }
        center(dc, 202, _tiny, COL_TEXT2, "BACK CANCEL");
    }

    function overviewState(ex) {
        var sets = ex["sets"];
        var done = 0;
        var pending = 0;
        var skipped = 0;
        for (var i = 0; i < sets.size(); i++) {
            if (sets[i]["done"] == true) { done++; }
            else if (sets[i]["skipped"] == true) { skipped++; }
            else { pending++; }
        }
        if (pending == 0 && skipped == 0) { return "DONE"; }
        if (pending == 0 && skipped > 0) { return "SKIP"; }
        return done.toString() + "/" + sets.size().toString();
    }

    function drawOverview(dc) {
        var ui = _c.ui();
        var l = _c.log();
        if (!(l instanceof Array)) { return; }
        var selected = ui["overviewIndex"];
        var scroll = ui["overviewScroll"];
        center(dc, 10, _tiny, COL_ACCENT, "EXERCISES");
        center(dc, 29, _tiny, COL_TEXT2, fitWidth(dc, "Jump to pending  " + (selected + 1).toString() + "/" + l.size().toString(), _tiny, 168));
        var rowW = selectionWidth(51, 26, 208);
        for (var r = 0; r < 4; r++) {
            var idx = scroll + r;
            if (idx >= l.size()) { break; }
            var y = 52 + r * 30;
            if (idx == selected) { drawSelection(dc, y - 1, 26, 208); }
            var leftColor = idx == selected ? COL_TEXT : COL_TEXT;
            var rightColor = idx == selected ? COL_TEXT : COL_TEXT2;
            drawPair(dc, y, l[idx]["n"], overviewState(l[idx]), rowW - 12, _body, leftColor, rightColor);
        }
        var note = ui["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 178, note, noteColor());
        } else {
            center(dc, 181, _tiny, COL_TEXT2, "UP/DN MOVE   SELECT JUMP");
        }
        center(dc, 202, _tiny, COL_TEXT2, "BACK CLOSE");
    }

    function drawConfirmDiscard(dc) {
        center(dc, 12, _tiny, COL_DANGER, "DISCARD");
        center(dc, 39, _title, COL_TEXT, "Discard workout?");
        drawDivider(dc, 79, 70);
        center(dc, 91, _tiny, COL_TEXT2, "All logged sets on this watch");
        center(dc, 109, _tiny, COL_TEXT2, "will be removed and NOT saved");
        center(dc, 127, _tiny, COL_TEXT2, "to OpenHybrid or Garmin.");
        center(dc, 158, _bodyBold, COL_DANGER, "SELECT  DISCARD");
        center(dc, 184, _bodyBold, COL_ACCENT, "BACK  KEEP");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 208, note, noteColor());
        } else {
            center(dc, 212, _tiny, COL_TEXT2, "Cannot undo");
        }
    }

    // ---- menu / settings ----------------------------------------------------

    function drawMenu(dc) {
        var ui = _c.ui();
        var items = _c.menuItems();
        var selected = ui["menuIndex"];
        var scroll = ui["menuScroll"];
        center(dc, 10, _tiny, COL_ACCENT, "MENU  " + (selected + 1).toString() + "/" + items.size().toString());
        var rowW = selectionWidth(39, 26, 210);
        for (var r = 0; r < 5; r++) {
            var idx = scroll + r;
            if (idx >= items.size()) { break; }
            var y = 40 + r * 26;
            if (idx == selected) { drawSelection(dc, y - 1, 26, 210); }
            center(dc, y, _body, idx == selected ? COL_TEXT : COL_TEXT2, fitWidth(dc, items[idx]["label"], _body, rowW - 10));
        }
        center(dc, 188, _tiny, COL_TEXT2, "UP/DN MOVE   SELECT");
        center(dc, 205, _tiny, COL_TEXT2, "BACK CLOSE");
    }

    function drawSettings(dc) {
        var ui = _c.ui();
        var items = _c.settingsItems();
        var selected = ui["settingsIndex"];
        center(dc, 10, _tiny, COL_ACCENT, "SETTINGS  " + (selected + 1).toString() + "/" + items.size().toString());
        center(dc, 27, _tiny, COL_TEXT2, "Synced from phone");
        var scroll = 0;
        if (selected >= 5) { scroll = selected - 4; }
        var rowW = selectionWidth(52, 26, 212);
        for (var r = 0; r < 5; r++) {
            var idx = scroll + r;
            if (idx >= items.size()) { break; }
            var y = 54 + r * 27;
            if (idx == selected) { drawSelection(dc, y - 1, 26, 212); }
            var leftColor = idx == selected ? COL_TEXT : COL_TEXT;
            var rightColor = idx == selected ? COL_TEXT : COL_TEXT2;
            drawPair(dc, y, items[idx]["label"], items[idx]["value"], rowW - 12, _body, leftColor, rightColor);
        }
        var note = ui["note"];
        if (note != null && note.length() > 0) {
            drawNotice(dc, 184, note, noteColor());
        } else {
            center(dc, 188, _tiny, COL_TEXT2, "SELECT SYNC / INFO");
        }
        center(dc, 207, _tiny, COL_TEXT2, "BACK CLOSE");
    }
}
