import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Time;
import Toybox.WatchUi;

class OHView extends WatchUi.View {
    // Studio dark tokens (warm charcoal, paper text, restrained teal).
    const COL_BG = 0x151614;
    const COL_SURFACE = 0x20231F;
    const COL_DIVIDER = 0x353A33;
    const COL_TEXT = 0xF3F2ED;
    const COL_TEXT2 = 0xB4B9B0;
    const COL_ACCENT = 0x9FE4CF;
    const COL_ACTION = 0x0C7E6D;
    const COL_WARN = 0xFBBF24;
    const COL_OK = 0x34D399;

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

    function text(dc, x, y, font, color, value, justify) {
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawText(x, y, font, value, justify);
    }

    function center(dc, y, font, color, value) {
        var h = Graphics.getFontHeight(font);
        var cy = y + h / 2.0;
        var dy = cy - 130.0;
        var inner = 130.0 * 130.0 - dy * dy;
        var chord = inner > 0.0 ? 2.0 * Math.sqrt(inner) : 80.0;
        var maxW = chord - 14.0;
        var s = value == null ? "" : value.toString();
        if (dc.getTextWidthInPixels(s, font) > maxW) {
            while (s.length() > 2 && dc.getTextWidthInPixels(s + "..", font) > maxW) {
                s = s.substring(0, s.length() - 1);
            }
            s = s + "..";
        }
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawText(dc.getWidth() / 2, y, font, s, Graphics.TEXT_JUSTIFY_CENTER);
    }

    function same(a, b) {
        return OHProtocol.same(a, b);
    }

    function fit(value, maxChars) {
        if (value == null) { return ""; }
        var s = value.toString();
        if (s.length() <= maxChars) { return s; }
        if (maxChars <= 2) { return s.substring(0, maxChars); }
        return s.substring(0, maxChars - 2) + "..";
    }

    function numToText(n) {
        if (n == null) { return "0"; }
        return n.toNumber().toString();
    }

    function formatWeight(value, unit) {
        var scaleInt = (same(unit, "lb")) ? 10 : 100;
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

    function pad2(n) {
        return n < 10 ? "0" + n.toString() : n.toString();
    }

    function formatClock(seconds) {
        var s = Math.ceil(seconds.toDouble()).toNumber();
        if (s < 0) { s = 0; }
        if (s > 5999) { s = 5999; }
        var m = Math.floor(s / 60.0).toNumber();
        var rem = s - m * 60;
        return m.toString() + ":" + pad2(rem);
    }

    function hrLine() {
        var hr = _c.heartRate();
        if (hr == null) { return "HR --"; }
        return "HR " + hr.toString();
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

        var phase = _c.phase();
        if (same(phase, "waiting")) { drawWaiting(dc); }
        else if (same(phase, "ready")) { drawReady(dc); }
        else if (same(phase, "active")) { drawActive(dc); }
        else if (same(phase, "resting")) { drawResting(dc); }
        else if (same(phase, "review")) { drawReview(dc); }
        else if (same(phase, "finished")) { drawFinished(dc); }
    }

    function onUpdate(dc as Graphics.Dc) as Void {
        redraw(dc);
    }

    function drawWaiting(dc as Graphics.Dc) as Void {
        center(dc, 38, _bodyBold, COL_ACCENT, "OPENHYBRID");
        center(dc, 78, _title, COL_TEXT, "Waiting for workout");
        center(dc, 116, _tiny, COL_TEXT2, "No plan loaded on watch");
        center(dc, 144, _bodyBold, COL_ACCENT, "SELECT  LOAD DEMO");
        center(dc, 174, _tiny, COL_TEXT2, "or send from OpenHybrid");
        center(dc, 204, _tiny, COL_TEXT2, "MENU  options");
    }

    function drawReady(dc as Graphics.Dc) as Void {
        var plan = _c.plan();
        if (plan == null) { drawWaiting(dc); return; }
        var exCount = plan["ex"].size();
        var setCount = 0;
        for (var i = 0; i < exCount; i++) {
            setCount = setCount + plan["ex"][i]["s"].size();
        }
        center(dc, 16, _tiny, COL_ACCENT, "WORKOUT READY");
        center(dc, 46, _title, COL_TEXT, fit(plan["title"], 14));
        center(dc, 82, _body, COL_TEXT, exCount.toString() + " exercises  -  " + setCount.toString() + " sets");
        center(dc, 110, _tiny, COL_TEXT2, plan["unit"] + "  -  plan rev " + plan["rev"].toString());
        if (_c.isStale()) {
            center(dc, 136, _tiny, COL_WARN, "STALE PLAN - check OpenHybrid");
        } else {
            center(dc, 136, _tiny, COL_OK, "Plan current");
        }
        center(dc, 160, _bodyBold, COL_ACCENT, "SELECT  START");
        center(dc, 190, _tiny, COL_TEXT2, "MENU  options");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) { center(dc, 214, _tiny, COL_WARN, fit(note, 24)); }
    }

    function drawActive(dc as Graphics.Dc) as Void {
        var plan = _c.plan();
        var log = _c.log();
        if (plan == null || !(log instanceof Array)) { drawWaiting(dc); return; }
        var exIdx = _c.state()["cursorEx"];
        var ex = _c.currentExercise();
        var set = _c.currentSet();
        var totalEx = log.size();
        if (ex == null) { drawWaiting(dc); return; }
        var sets = ex["sets"];
        var setIdx = _c.currentSetIndex();
        var setTotal = sets.size();
        var setNumber = (setIdx >= 0) ? setIdx + 1 : setTotal;
        var top = "SET " + setNumber.toString() + "/" + setTotal.toString() + "  " + hrLine();
        center(dc, 14, _tiny, COL_TEXT, top);
        center(dc, 38, _title, COL_TEXT, fit(ex["n"], 15));
        if (set == null) {
            center(dc, 82, _body, COL_TEXT2, "All sets handled for this exercise");
            center(dc, 116, _bodyBold, COL_ACCENT, "MENU  NEXT EXERCISE");
            center(dc, 152, _tiny, COL_TEXT2, "Or finish from the menu");
            return;
        }
        var unit = plan["unit"];
        var planLine = "PLAN  " + set["pr"].toString() + " x " + formatWeight(set["pw"], unit) + " " + unit;
        center(dc, 72, _tiny, COL_TEXT2, planLine);
        dc.setColor(COL_DIVIDER, Graphics.COLOR_TRANSPARENT);
        dc.drawLine(58, 92, 202, 92);

        center(dc, 96, _bodyBold, COL_ACCENT, "WEIGHT  " + formatWeight(set["w"], unit) + " " + unit);
        center(dc, 122, _bodyBold, COL_TEXT, "REPS  " + set["r"].toString());
        center(dc, 150, _bodyBold, COL_ACCENT, "SELECT  LOG SET");
        center(dc, 176, _tiny, COL_TEXT2, "UP/DN WT  MENU MORE");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) {
            center(dc, 198, _tiny, COL_WARN, fit(note, 26));
        } else if (_c.isStale()) {
            center(dc, 198, _tiny, COL_WARN, "STALE PLAN");
        } else {
            center(dc, 198, _tiny, COL_TEXT2, "EX " + (exIdx + 1).toString() + "/" + totalEx.toString());
        }
    }

    function nextRestLabel() {
        var set = _c.currentSet();
        if (set != null) {
            var ex = _c.currentExercise();
            var idx = _c.currentSetIndex();
            var exIdx = _c.state()["cursorEx"];
            return "NEXT  " + fit(ex["n"], 12) + " " + (idx + 1).toString() + "/" + ex["sets"].size().toString();
        }
        return "NEXT  Review & finish";
    }

    function drawResting(dc as Graphics.Dc) as Void {
        var st = _c.state();
        var remaining = st["restEndsAt"] - Time.now().value();
        if (remaining < 0) { remaining = 0; }
        center(dc, 14, _tiny, COL_TEXT, "REST  " + hrLine());
        center(dc, 42, _tiny, COL_TEXT2, nextRestLabel());
        center(dc, 78, _huge, COL_ACCENT, formatClock(remaining));
        center(dc, 148, _bodyBold, COL_ACCENT, "SELECT  SKIP REST");
        center(dc, 176, _tiny, COL_TEXT2, "MENU  more");
        if (_c.isStale()) { center(dc, 201, _tiny, COL_WARN, "STALE PLAN"); }
    }

    function drawReview(dc as Graphics.Dc) as Void {
        var plan = _c.plan();
        if (plan == null) { drawWaiting(dc); return; }
        center(dc, 16, _tiny, COL_ACCENT, "REVIEW");
        center(dc, 40, _bodyBold, COL_TEXT, fit(plan["title"], 18));
        var done = _c.completedCount();
        var skipped = _c.skippedCount();
        var summary = done.toString() + " sets logged";
        if (skipped > 0) { summary = summary + "  -  " + skipped.toString() + " skipped"; }
        center(dc, 66, _tiny, COL_TEXT2, summary);

        var rows = [];
        var log = _c.log();
        if (log instanceof Array) {
            for (var i = 0; i < log.size(); i++) {
                var sets = log[i]["sets"];
                for (var j = 0; j < sets.size(); j++) {
                    var s = sets[j];
                    if (!s["done"]) { continue; }
                    rows.add(fit(log[i]["n"], 10) + "  " + s["r"].toString() + " x "
                        + formatWeight(s["w"], plan["unit"]) + " " + plan["unit"]);
                }
            }
        }
        var maxRows = 4;
        var shown = rows.size() > maxRows ? maxRows : rows.size();
        for (var r = 0; r < shown; r++) {
            center(dc, 86 + r * 18, _tiny, COL_TEXT, rows[r]);
        }
        if (rows.size() > maxRows) {
            center(dc, 86 + maxRows * 18, _tiny, COL_TEXT2, "+" + (rows.size() - maxRows).toString() + " more");
        }
        center(dc, 166, _bodyBold, COL_ACCENT, "SELECT  FINISH");
        center(dc, 196, _tiny, COL_TEXT2, "BACK resume  MENU more");
        var note = _c.ui()["note"];
        if (note != null && note.length() > 0) { center(dc, 216, _tiny, COL_WARN, fit(note, 24)); }
    }

    function drawFinished(dc as Graphics.Dc) as Void {
        var plan = _c.plan();
        center(dc, 16, _tiny, COL_ACCENT, "COMPLETE");
        if (!_c.isAcked()) {
            center(dc, 52, _title, COL_WARN, "PENDING SYNC");
            center(dc, 92, _tiny, COL_TEXT2, "Saved on watch - retry sync");
            center(dc, 112, _tiny, COL_TEXT2, "Local copy kept until confirmed");
            center(dc, 148, _bodyBold, COL_ACCENT, "SELECT  RETRY SYNC");
        } else {
            center(dc, 52, _title, COL_OK, "SYNCED");
            center(dc, 92, _tiny, COL_TEXT2, "OpenHybrid History confirmed");
            center(dc, 112, _tiny, COL_TEXT2, "One entry - plan untouched");
            center(dc, 148, _bodyBold, COL_ACCENT, "SELECT  NEW WORKOUT");
        }
        var title = plan != null ? fit(plan["title"], 16) : "Workout";
        center(dc, 182, _tiny, COL_TEXT, title + "  -  " + _c.completedCount().toString() + " sets");
        center(dc, 204, _tiny, COL_TEXT2, "MENU  options");
    }

    function drawMenu(dc as Graphics.Dc) as Void {
        var ui = _c.ui();
        var items = _c.menuItems();
        center(dc, 16, _tiny, COL_ACCENT, "OPTIONS");
        var scroll = ui["menuScroll"];
        var selected = ui["menuIndex"];
        var rows = 5;
        for (var r = 0; r < rows; r++) {
            var idx = scroll + r;
            if (idx >= items.size()) { break; }
            var y = 48 + r * 27;
            if (idx == selected) {
                dc.setColor(COL_ACTION, COL_ACTION);
                dc.fillRectangle(34, y - 2, 192, 25);
                center(dc, y, _body, COL_TEXT, fit(items[idx]["label"], 20));
            } else {
                center(dc, y, _body, COL_TEXT, fit(items[idx]["label"], 20));
            }
        }
        center(dc, 186, _tiny, COL_TEXT2, "UP/DN MOVE  SEL PICK");
        center(dc, 204, _tiny, COL_TEXT2, "BACK close");
    }

    function drawEdit(dc as Graphics.Dc) as Void {
        var ui = _c.ui();
        var log = _c.log();
        var exIdx = ui["editEx"];
        var ex = null;
        if (log instanceof Array && exIdx >= 0 && exIdx < log.size()) { ex = log[exIdx]; }
        var label = "EDIT SET";
        if (ex != null) {
            var idx = -1;
            var sets = ex["sets"];
            for (var i = 0; i < sets.size(); i++) {
                if (sets[i]["id"] == ui["editId"]) { idx = i; }
            }
            label = fit(ex["n"], 13) + "  #" + (idx + 1).toString();
        }
        center(dc, 16, _tiny, COL_ACCENT, "EDIT SET");
        center(dc, 42, _tiny, COL_TEXT2, label);
        var unit = _c.unit();
        var wColor = ui["editField"] == 0 ? COL_ACCENT : COL_TEXT;
        var rColor = ui["editField"] == 1 ? COL_ACCENT : COL_TEXT;
        var wPrefix = ui["editField"] == 0 ? "> " : "  ";
        var rPrefix = ui["editField"] == 1 ? "> " : "  ";
        center(dc, 80, _bodyBold, wColor, wPrefix + "WEIGHT  " + formatWeight(ui["editW"], unit) + " " + unit);
        center(dc, 110, _bodyBold, rColor, rPrefix + "REPS  " + ui["editR"].toString());
        center(dc, 148, _tiny, COL_TEXT2, "UP/DN adjust selected field");
        center(dc, 170, _bodyBold, COL_ACCENT, "SELECT  " + (ui["editField"] == 0 ? "NEXT FIELD" : "SAVE"));
        center(dc, 198, _tiny, COL_TEXT2, "BACK  cancel");
    }

    function loggedEntryLabel(entry) {
        var log = _c.log();
        var exIdx = entry["ex"];
        if (!(log instanceof Array) || exIdx < 0 || exIdx >= log.size()) { return ""; }
        var ex = log[exIdx];
        var setIdx = -1;
        var sets = ex["sets"];
        for (var i = 0; i < sets.size(); i++) {
            if (sets[i]["id"] == entry["id"]) { setIdx = i; }
        }
        if (setIdx < 0) { return ""; }
        var s = sets[setIdx];
        return fit(ex["n"], 11) + " #" + (setIdx + 1).toString() + "  "
            + s["r"].toString() + "x" + formatWeight(s["w"], _c.unit()) + " " + _c.unit();
    }

    function drawLogged(dc as Graphics.Dc) as Void {
        var ui = _c.ui();
        var entries = ui["logged"];
        center(dc, 16, _tiny, COL_ACCENT, "LOGGED SETS");
        center(dc, 38, _tiny, COL_TEXT2, "Pick a set to correct");
        var selected = ui["loggedIndex"];
        var maxRows = 5;
        var first = 0;
        if (selected >= maxRows) { first = selected - maxRows + 1; }
        for (var r = 0; r < maxRows; r++) {
            var idx = first + r;
            if (idx >= entries.size()) { break; }
            var y = 62 + r * 25;
            var label = loggedEntryLabel(entries[idx]);
            if (idx == selected) {
                dc.setColor(COL_ACTION, COL_ACTION);
                dc.fillRectangle(26, y - 2, 208, 23);
                center(dc, y, _tiny, COL_TEXT, fit(label, 28));
            } else {
                center(dc, y, _tiny, COL_TEXT, fit(label, 28));
            }
        }
        center(dc, 186, _tiny, COL_TEXT2, "UP/DN move  SELECT edit");
        center(dc, 204, _tiny, COL_TEXT2, "BACK close");
    }
}
