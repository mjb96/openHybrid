import Toybox.ActivityMonitor;
import Toybox.Application;
import Toybox.Communications;
import Toybox.Lang;
import Toybox.Math;
import Toybox.System;
import Toybox.Time;
import Toybox.WatchUi;

class OHController {
    const STORAGE_KEY = "oh_garmin_state_v1";
    const BACKUP_KEY = "oh_garmin_state_backup_v1";
    const DEMO_KEY = "oh_garmin_demo_step_v1";
    const STALE_SECONDS = 21600; // 6 h; shown as STALE PLAN, never hides logging.
    const RETRY_SECONDS = 15;
    const WEIGHT_STEP_KG = 2.5;
    const WEIGHT_STEP_LB = 5.0;

    var _state;
    var _ui;
    var _hr;
    var _lastSendAt;
    var _showNotes;

    function initialize() {
        _state = loadState();
        _ui = emptyUi();
        _hr = null;
        _lastSendAt = 0;
        _showNotes = true;
        System.println("OH|init|phase=" + _state["phase"]);
    }

    function same(a, b) {
        return OHProtocol.same(a, b);
    }

    function nowSeconds() {
        return Time.now().value();
    }

    function emptyUi() {
        return {
            "mode" => "none",
            "menuIndex" => 0,
            "menuScroll" => 0,
            "editEx" => 0,
            "editId" => -1,
            "editField" => 0,
            "editW" => 0.0,
            "editR" => 1,
            "logged" => [],
            "loggedIndex" => 0,
            "note" => ""
        };
    }

    function freshState() {
        return {
            "schema" => 1,
            "plan" => null,
            "phase" => "waiting",
            "log" => null,
            "cursorEx" => 0,
            "cursorId" => -1,
            "startedAt" => 0,
            "endedAt" => 0,
            "restEndsAt" => 0,
            "restTotal" => 0,
            "rev" => 0,
            "finalRev" => 0,
            "acked" => false,
            "ackedAt" => 0,
            "nextSetId" => 0,
            "lastReject" => ""
        };
    }

    function validPhase(value) {
        return same(value, "waiting") || same(value, "ready") || same(value, "active")
            || same(value, "resting") || same(value, "review") || same(value, "finished");
    }

    function stateLooksUsable(value) {
        if (!(value instanceof Dictionary)) { return false; }
        if (!value.hasKey("schema") || value["schema"] != 1) { return false; }
        if (!value.hasKey("phase") || !validPhase(value["phase"])) { return false; }
        if (!value.hasKey("log") || !value.hasKey("plan")) { return false; }
        if (!same(value["phase"], "waiting") && !(value["plan"] instanceof Dictionary)) { return false; }
        if (same(value["phase"], "active") || same(value["phase"], "resting") || same(value["phase"], "review") || same(value["phase"], "finished")) {
            if (!(value["log"] instanceof Array)) { return false; }
        }
        return true;
    }

    function loadState() {
        var raw = null;
        try {
            raw = Application.Storage.getValue(STORAGE_KEY);
        } catch (e) {
            raw = null;
        }
        if (raw == null) { return freshState(); }
        if (!stateLooksUsable(raw)) {
            try { Application.Storage.setValue(BACKUP_KEY, raw); } catch (e2) {}
            System.println("OH|storage|corrupt-preserved");
            return freshState();
        }
        // Fill fields added after the first prototype storage version.
        var stored = raw as Dictionary;
        var keys = ["cursorEx", "cursorId", "startedAt", "endedAt", "restEndsAt", "restTotal",
            "rev", "finalRev", "acked", "ackedAt", "nextSetId", "lastReject"];
        for (var i = 0; i < keys.size(); i++) {
            if (!stored.hasKey(keys[i])) {
                var def = freshState();
                stored[keys[i]] = def[keys[i]];
            }
        }
        return stored;
    }

    function saveState() {
        try {
            Application.Storage.setValue(STORAGE_KEY, _state);
            return true;
        } catch (e) {
            System.println("OH|storage|save-error");
            return false;
        }
    }

    function setStoreValue(key, value) {
        try { Application.Storage.setValue(key, value); } catch (e) { System.println("OH|storage|error"); }
    }

    function getStoreValue(key) {
        try { return Application.Storage.getValue(key); } catch (e) { return null; }
    }

    function state() { return _state; }
    function ui() { return _ui; }
    function heartRate() { return _hr; }
    function plan() { return _state["plan"]; }
    function log() { return _state["log"]; }
    function phase() { return _state["phase"]; }
    function isStale() {
        var p = _state["plan"];
        if (!(p instanceof Dictionary)) { return false; }
        return (nowSeconds() - p["ts"]) > STALE_SECONDS;
    }
    function unit() {
        var p = _state["plan"];
        return (p instanceof Dictionary) ? p["unit"] : "kg";
    }
    function weightStep() {
        return same(unit(), "lb") ? WEIGHT_STEP_LB : WEIGHT_STEP_KG;
    }
    function isAcked() { return _state["acked"] == true; }

    function putUiNote(note) {
        _ui["note"] = note;
    }

    function logState(tag) {
        var p = _state["plan"];
        var sid = (p instanceof Dictionary) ? p["sid"] : "-";
        var exName = "-";
        var setNum = 0;
        var ex = currentExercise();
        if (ex != null) {
            exName = ex["n"];
            var idx = currentSetIndex();
            setNum = idx + 1;
        }
        var remaining = 0;
        if (same(_state["phase"], "resting") && _state["restEndsAt"] > 0) {
            remaining = _state["restEndsAt"] - nowSeconds();
            if (remaining < 0) { remaining = 0; }
        }
        var hrText = (_hr == null) ? "--" : _hr.toString();
        var mode = _ui["mode"];
        System.println("OH|" + tag + "|phase=" + _state["phase"]
            + "|sid=" + sid
            + "|planRev=" + ((p instanceof Dictionary) ? p["rev"] : 0)
            + "|rev=" + _state["rev"]
            + "|ex=" + (_state["cursorEx"] + 1)
            + "|set=" + setNum
            + "|exName=" + exName
            + "|rest=" + remaining
            + "|hr=" + hrText
            + "|stale=" + (isStale() ? "yes" : "no")
            + "|acked=" + (_state["acked"] ? "yes" : "no")
            + "|mode=" + mode);
    }

    // ---- state helpers -----------------------------------------------------

    function findSetIndex(exIdx, id) {
        var l = _state["log"];
        if (!(l instanceof Array) || exIdx < 0 || exIdx >= l.size()) { return -1; }
        var sets = l[exIdx]["sets"];
        for (var i = 0; i < sets.size(); i++) {
            if (sets[i]["id"] == id) { return i; }
        }
        return -1;
    }

    function currentExercise() {
        var l = _state["log"];
        if (!(l instanceof Array)) { return null; }
        var exIdx = _state["cursorEx"];
        if (exIdx < 0 || exIdx >= l.size()) { return null; }
        return l[exIdx];
    }

    function currentSet() {
        var ex = currentExercise();
        if (ex == null) { return null; }
        var idx = findSetIndex(_state["cursorEx"], _state["cursorId"]);
        if (idx < 0) { return null; }
        return ex["sets"][idx];
    }

    function currentSetIndex() {
        var ex = currentExercise();
        if (ex == null) { return -1; }
        return findSetIndex(_state["cursorEx"], _state["cursorId"]);
    }

    function firstPendingId(exIdx) {
        var l = _state["log"];
        if (!(l instanceof Array) || exIdx < 0 || exIdx >= l.size()) { return -1; }
        var sets = l[exIdx]["sets"];
        for (var i = 0; i < sets.size(); i++) {
            var s = sets[i];
            if (!s["done"] && !s["skipped"]) { return s["id"]; }
        }
        return -1;
    }

    function hasPendingInExercise(exIdx) {
        return firstPendingId(exIdx) >= 0;
    }

    function hasPendingAnywhere() {
        var l = _state["log"];
        if (!(l instanceof Array)) { return false; }
        for (var i = 0; i < l.size(); i++) {
            if (hasPendingInExercise(i)) { return true; }
        }
        return false;
    }

    function chooseFirstPendingIn(exIdx) {
        var id = firstPendingId(exIdx);
        if (id < 0) { return false; }
        _state["cursorEx"] = exIdx;
        _state["cursorId"] = id;
        return true;
    }

    function chooseNextPendingAfter(exIdx, id) {
        var l = _state["log"];
        if (!(l instanceof Array)) { return false; }
        // Prefer the next pending set in the same exercise.
        var idx = findSetIndex(exIdx, id);
        if (idx >= 0) {
            var sets = l[exIdx]["sets"];
            for (var i = idx + 1; i < sets.size(); i++) {
                if (!sets[i]["done"] && !sets[i]["skipped"]) {
                    _state["cursorEx"] = exIdx;
                    _state["cursorId"] = sets[i]["id"];
                    return true;
                }
            }
        }
        // Then the next exercise with pending work (wrapping once).
        var count = l.size();
        for (var step = 1; step <= count; step++) {
            var candidate = (exIdx + step) % count;
            if (chooseFirstPendingIn(candidate)) { return true; }
        }
        return false;
    }

    function chooseAnyPending() {
        var l = _state["log"];
        if (!(l instanceof Array)) { return false; }
        for (var i = 0; i < l.size(); i++) {
            if (chooseFirstPendingIn(i)) { return true; }
        }
        return false;
    }

    function copyPlanIntoLog(plan) {
        var log = [];
        var id = 0;
        var exercises = plan["ex"];
        for (var i = 0; i < exercises.size(); i++) {
            var pex = exercises[i];
            var sets = [];
            for (var j = 0; j < pex["s"].size(); j++) {
                var ps = pex["s"][j];
                sets.add({
                    "id" => id,
                    "r" => ps["r"],
                    "w" => ps["w"].toDouble(),
                    "pr" => ps["r"],
                    "pw" => ps["w"].toDouble(),
                    "done" => false,
                    "skipped" => false,
                    "planned" => true
                });
                id++;
            }
            log.add({ "n" => pex["n"], "rest" => pex["rest"], "sets" => sets });
        }
        return { "log" => log, "nextId" => id };
    }

    function resetForPlan(plan) {
        var copied = copyPlanIntoLog(plan);
        _state["plan"] = plan;
        _state["log"] = copied["log"];
        _state["nextSetId"] = copied["nextId"];
        _state["phase"] = "ready";
        _state["cursorEx"] = 0;
        _state["cursorId"] = firstPendingId(0);
        _state["startedAt"] = 0;
        _state["endedAt"] = 0;
        _state["restEndsAt"] = 0;
        _state["restTotal"] = 0;
        _state["rev"] = 0;
        _state["finalRev"] = 0;
        _state["acked"] = false;
        _state["ackedAt"] = 0;
        _state["lastReject"] = "";
        _ui = emptyUi();
    }

    function acceptPlanInternal(plan, source) {
        if (same(_state["phase"], "active") || same(_state["phase"], "resting")
            || same(_state["phase"], "review")) {
            _state["lastReject"] = "busy";
            logState("plan-rejected-busy");
            saveState();
            return false;
        }
        if (same(_state["phase"], "finished") && !_state["acked"]) {
            _state["lastReject"] = "pending-sync";
            logState("plan-rejected-pending-sync");
            saveState();
            return false;
        }
        var old = _state["plan"];
        if (old instanceof Dictionary) {
            if (same(old["sid"], plan["sid"])) {
                if (plan["rev"] <= old["rev"]) {
                    _state["lastReject"] = "stale-rev";
                    logState("plan-rejected-stale-rev");
                    return false;
                }
            }
        }
        resetForPlan(plan);
        saveState();
        logState("plan-accepted-" + source);
        return true;
    }

    function handlePlanMessage(raw) {
        var plan = OHProtocol.validatePlan(raw);
        if (plan == null) {
            _state["lastReject"] = "invalid-plan";
            logState("plan-rejected-invalid");
            return false;
        }
        return acceptPlanInternal(plan, "phone");
    }

    function loadFixture() {
        System.println("OHCTRL|loadFixture|phase=" + _state["phase"]);
        if (same(_state["phase"], "active") || same(_state["phase"], "resting")
            || same(_state["phase"], "review")
            || (same(_state["phase"], "finished") && !_state["acked"])) {
            _state["lastReject"] = "busy";
            logState("fixture-rejected-busy");
            return false;
        }
        var plan = OHProtocol.fixturePlan(nowSeconds());
        System.println("OHCTRL|fixturePlanBuilt");
        resetForPlan(plan);
        System.println("OHCTRL|resetDone|phase=" + _state["phase"]);
        saveState();
        logState("fixture-loaded");
        return true;
    }

    function startWorkout() {
        if (!same(_state["phase"], "ready") || _state["plan"] == null) { return false; }
        _state["startedAt"] = nowSeconds();
        _state["phase"] = "active";
        if (!chooseFirstPendingIn(0) && !chooseAnyPending()) {
            _state["cursorEx"] = 0;
            _state["cursorId"] = -1;
        }
        _state["rev"] = _state["rev"] + 1;
        saveState();
        logState("workout-started");
        return true;
    }

    function applyWeightDelta(delta, tag) {
        var set = currentSet();
        if (set == null || set["done"] || set["skipped"]) { return false; }
        var step = same(unit(), "lb") ? 1 : 100; // 0.1 lb / 0.01 kg rounding precision
        var next = set["w"] + delta;
        if (next < 0) { next = 0.0; }
        if (next > 1500.0) { next = 1500.0; }
        next = Math.round(next * step) / step;
        if (next == set["w"]) { return false; }
        set["w"] = next;
        _state["rev"] = _state["rev"] + 1;
        putUiNote("");
        saveState();
        logState(tag);
        return true;
    }

    function setCurrentReps(value, tag) {
        var set = currentSet();
        if (set == null || set["done"] || set["skipped"]) { return false; }
        var reps = Math.round(value);
        if (reps < 1) { reps = 1; }
        if (reps > 100) { reps = 100; }
        if (reps == set["r"]) { return false; }
        set["r"] = reps;
        _state["rev"] = _state["rev"] + 1;
        putUiNote("");
        saveState();
        logState(tag);
        return true;
    }

    function adjustWeight(direction) {
        if (!same(_state["phase"], "active")) { return false; }
        return applyWeightDelta(direction * weightStep(), direction > 0 ? "weight-up" : "weight-down");
    }

    function adjustReps(direction) {
        var set = currentSet();
        if (set == null || !same(_state["phase"], "active")) { return false; }
        return setCurrentReps(set["r"] + direction, direction > 0 ? "reps-up" : "reps-down");
    }

    function logCurrentSet() {
        if (!same(_state["phase"], "active")) { return false; }
        var set = currentSet();
        if (set == null || set["done"] || set["skipped"]) {
            putUiNote("No pending set");
            return false;
        }
        if (!OHProtocol.isInteger(set["r"]) || set["r"] < 1) { putUiNote("Enter at least 1 rep"); return false; }
        if (set["w"] < 0) { putUiNote("Weight cannot be negative"); return false; }
        var exIdx = _state["cursorEx"];
        var setIdx = findSetIndex(exIdx, set["id"]);
        set["done"] = true;
        set["skipped"] = false;
        _state["rev"] = _state["rev"] + 1;
        putUiNote("");
        var hasNext = chooseNextPendingAfter(exIdx, set["id"]);
        if (!hasNext) {
            _state["cursorId"] = -1;
        }
        var restSec = _state["log"][exIdx]["rest"].toNumber();
        if (restSec > 0) {
            _state["restTotal"] = restSec;
            _state["restEndsAt"] = nowSeconds() + restSec;
            _state["phase"] = "resting";
        } else {
            _state["phase"] = hasPendingAnywhere() ? "active" : "review";
        }
        saveState();
        logState("set-logged");
        System.println("OH|logged-set|id=" + set["id"].toString() + "|ex=" + _state["log"][exIdx]["n"]
            + "|r=" + set["r"].toString() + "|w=" + set["w"].toString() + "|unit=" + unit());
        sendProgress();
        return true;
    }

    function correctLoggedSet(exIdx, id, newW, newR) {
        if (same(_state["phase"], "finished")) { putUiNote("Finished session is locked"); return false; }
        if (!(_state["log"] instanceof Array) || exIdx < 0 || exIdx >= _state["log"].size()) { return false; }
        var idx = findSetIndex(exIdx, id);
        if (idx < 0) { return false; }
        var set = _state["log"][exIdx]["sets"][idx];
        if (!set["done"]) { return false; }
        var reps = Math.round(newR);
        if (reps < 1) { reps = 1; }
        if (reps > 100) { reps = 100; }
        var w = newW;
        if (w < 0) { w = 0.0; }
        if (w > 1500.0) { w = 1500.0; }
        set["r"] = reps;
        set["w"] = w.toDouble();
        _state["rev"] = _state["rev"] + 1;
        putUiNote("");
        saveState();
        logState("set-corrected");
        System.println("OH|corrected-set|id=" + set["id"].toString() + "|ex=" + _state["log"][exIdx]["n"]
            + "|r=" + set["r"].toString() + "|w=" + set["w"].toString() + "|unit=" + unit());
        sendProgress();
        return true;
    }

    function skipCurrentSet() {
        if (!same(_state["phase"], "active")) { return false; }
        var set = currentSet();
        if (set == null || set["done"] || set["skipped"]) { return false; }
        var exIdx = _state["cursorEx"];
        set["skipped"] = true;
        _state["rev"] = _state["rev"] + 1;
        putUiNote("");
        if (!chooseNextPendingAfter(exIdx, set["id"])) {
            _state["cursorId"] = -1;
            _state["phase"] = "review";
        } else {
            _state["phase"] = "active";
        }
        saveState();
        logState("set-skipped");
        return true;
    }

    function addSet() {
        if (!same(_state["phase"], "active")) { return false; }
        var l = _state["log"];
        if (!(l instanceof Array) || l.size() == 0) { return false; }
        var exIdx = _state["cursorEx"];
        if (exIdx < 0 || exIdx >= l.size()) { exIdx = 0; }
        var ex = l[exIdx];
        var sets = ex["sets"];
        var base = null;
        var current = currentSet();
        if (current != null) { base = current; }
        else if (sets.size() > 0) { base = sets[sets.size() - 1]; }
        var baseR = base != null ? base["r"] : 1;
        var baseW = base != null ? base["w"] : 0.0;
        var basePr = base != null ? base["pr"] : baseR;
        var basePw = base != null ? base["pw"] : baseW;
        var id = _state["nextSetId"];
        _state["nextSetId"] = id + 1;
        sets.add({
            "id" => id,
            "r" => baseR,
            "w" => baseW,
            "pr" => basePr,
            "pw" => basePw,
            "done" => false,
            "skipped" => false,
            "planned" => false
        });
        _state["cursorEx"] = exIdx;
        _state["cursorId"] = id;
        _state["rev"] = _state["rev"] + 1;
        putUiNote("");
        saveState();
        logState("set-added");
        return true;
    }

    function moveExercise(direction) {
        if (!same(_state["phase"], "active") || !(_state["log"] instanceof Array)) { return false; }
        var count = _state["log"].size();
        if (count <= 1) { return false; }
        var start = _state["cursorEx"];
        for (var step = 1; step <= count; step++) {
            var candidate = (start + step * direction + count * 10) % count;
            if (chooseFirstPendingIn(candidate)) {
                _state["rev"] = _state["rev"] + 1;
                putUiNote("");
                saveState();
                logState("exercise-moved");
                return true;
            }
        }
        return false;
    }

    function enterReview() {
        if (completedCount() == 0) {
            putUiNote("Log at least one set");
            logState("review-blocked-empty");
            return false;
        }
        _state["restEndsAt"] = 0;
        _state["restTotal"] = 0;
        _state["phase"] = "review";
        _ui["mode"] = "none";
        saveState();
        logState("review");
        return true;
    }

    function resumeLogging() {
        if (!same(_state["phase"], "review") && !same(_state["phase"], "resting")) { return false; }
        if (!hasPendingAnywhere()) {
            putUiNote("No pending sets");
            return false;
        }
        if (!chooseFirstPendingIn(0)) { chooseAnyPending(); }
        // Prefer the first pending set at or after the previous exercise.
        var l = _state["log"];
        var prev = _state["cursorEx"];
        for (var step = 0; step < l.size(); step++) {
            var candidate = (prev + step) % l.size();
            if (chooseFirstPendingIn(candidate)) { break; }
        }
        _state["restEndsAt"] = 0;
        _state["restTotal"] = 0;
        _state["phase"] = "active";
        _ui["mode"] = "none";
        saveState();
        logState("resume-logging");
        return true;
    }

    function skipRest() {
        if (!same(_state["phase"], "resting")) { return false; }
        _state["restEndsAt"] = 0;
        _state["restTotal"] = 0;
        if (!hasPendingAnywhere()) {
            _state["phase"] = "review";
        } else {
            if (currentSet() == null) { chooseAnyPending(); }
            _state["phase"] = "active";
        }
        saveState();
        logState("rest-skipped");
        return true;
    }

    function completedCount() {
        var l = _state["log"];
        if (!(l instanceof Array)) { return 0; }
        var count = 0;
        for (var i = 0; i < l.size(); i++) {
            var sets = l[i]["sets"];
            for (var j = 0; j < sets.size(); j++) {
                if (sets[j]["done"]) { count++; }
            }
        }
        return count;
    }

    function skippedCount() {
        var l = _state["log"];
        if (!(l instanceof Array)) { return 0; }
        var count = 0;
        for (var i = 0; i < l.size(); i++) {
            var sets = l[i]["sets"];
            for (var j = 0; j < sets.size(); j++) {
                if (sets[j]["skipped"]) { count++; }
            }
        }
        return count;
    }

    function completedExercisePayload() {
        var out = [];
        var l = _state["log"];
        if (!(l instanceof Array)) { return out; }
        for (var i = 0; i < l.size(); i++) {
            var sets = l[i]["sets"];
            var doneSets = [];
            for (var j = 0; j < sets.size(); j++) {
                var s = sets[j];
                if (s["done"]) {
                    doneSets.add({ "r" => s["r"], "w" => s["w"].toDouble() });
                }
            }
            if (doneSets.size() > 0) {
                out.add({ "n" => l[i]["n"], "s" => doneSets });
            }
        }
        return out;
    }

    function finishedPayload() {
        var p = _state["plan"];
        return {
            "v" => OHProtocol.VERSION,
            "t" => "done",
            "sid" => p["sid"],
            "rev" => _state["finalRev"],
            "ts" => _state["endedAt"],
            "unit" => p["unit"],
            "title" => p["title"],
            "startedAt" => _state["startedAt"],
            "endedAt" => _state["endedAt"],
            "ex" => completedExercisePayload()
        };
    }

    function progressPayload() {
        var p = _state["plan"];
        var remaining = 0;
        if (same(_state["phase"], "resting") && _state["restEndsAt"] > 0) {
            remaining = _state["restEndsAt"] - nowSeconds();
            if (remaining < 0) { remaining = 0; }
        }
        var setIdx = currentSetIndex();
        return {
            "v" => OHProtocol.VERSION,
            "t" => "progress",
            "sid" => p["sid"],
            "rev" => _state["rev"],
            "ts" => nowSeconds(),
            "unit" => p["unit"],
            "title" => p["title"],
            "cur" => { "ex" => _state["cursorEx"] + 1, "set" => setIdx + 1, "rest" => remaining },
            "ex" => completedExercisePayload()
        };
    }

    function sendProgress() {
        if (_state["plan"] == null) { return; }
        if (!same(_state["phase"], "active") && !same(_state["phase"], "resting") && !same(_state["phase"], "review")) { return; }
        if (completedCount() == 0) { return; }
        transmit(progressPayload(), "progress");
        logState("progress-tx");
    }

    function sendDone() {
        if (!same(_state["phase"], "finished") || _state["plan"] == null || _state["acked"]) { return false; }
        _lastSendAt = nowSeconds();
        var payload = finishedPayload();
        var ex = payload["ex"];
        var doneCount = 0;
        for (var i = 0; i < ex.size(); i++) { doneCount = doneCount + ex[i]["s"].size(); }
        System.println("OH|done-payload|sid=" + payload["sid"] + "|rev=" + payload["rev"].toString()
            + "|unit=" + payload["unit"] + "|exercises=" + ex.size().toString()
            + "|sets=" + doneCount.toString() + "|endedAt=" + payload["endedAt"].toString());
        transmit(payload, "done");
        logState("done-tx");
        return true;
    }

    function finishWorkout() {
        if (!same(_state["phase"], "review")) { return false; }
        if (completedCount() == 0) {
            putUiNote("Log at least one set");
            logState("finish-blocked-empty");
            return false;
        }
        var t = nowSeconds();
        _state["endedAt"] = t;
        _state["finalRev"] = _state["rev"] + 1;
        _state["rev"] = _state["finalRev"];
        _state["restEndsAt"] = 0;
        _state["restTotal"] = 0;
        _state["phase"] = "finished";
        _state["acked"] = false;
        _state["ackedAt"] = 0;
        _ui = emptyUi();
        saveState();
        logState("workout-finished");
        sendDone();
        return true;
    }

    function newSessionWait() {
        if (!same(_state["phase"], "finished") || !_state["acked"]) { return false; }
        _state["plan"] = null;
        _state["log"] = null;
        _state["phase"] = "waiting";
        _state["cursorEx"] = 0;
        _state["cursorId"] = -1;
        _state["startedAt"] = 0;
        _state["endedAt"] = 0;
        _state["restEndsAt"] = 0;
        _state["restTotal"] = 0;
        _state["rev"] = 0;
        _state["finalRev"] = 0;
        _state["acked"] = false;
        _state["ackedAt"] = 0;
        _state["nextSetId"] = 0;
        _state["lastReject"] = "";
        _ui = emptyUi();
        saveState();
        logState("new-session-waiting");
        return true;
    }

    // ---- incoming messages ------------------------------------------------

    function handleIncoming(raw) {
        if (!(raw instanceof Dictionary)) {
            _state["lastReject"] = "invalid-message";
            logState("rx-rejected");
            return false;
        }
        var t = OHProtocol.field(raw, "t", :t);
        if (!(t instanceof String)) {
            _state["lastReject"] = "invalid-type";
            logState("rx-rejected");
            return false;
        }
        if (same(t, "plan")) {
            return handlePlanMessage(raw);
        }
        if (same(t, "ack")) {
            var ack = OHProtocol.validateAck(raw);
            if (ack == null) {
                _state["lastReject"] = "invalid-ack";
                logState("ack-rejected-invalid");
                return false;
            }
            var p = _state["plan"];
            if (!same(_state["phase"], "finished") || p == null || !same(p["sid"], ack["sid"])) {
                _state["lastReject"] = "ack-mismatch";
                logState("ack-rejected-mismatch");
                return false;
            }
            if (_state["acked"]) {
                logState("ack-duplicate");
                return false;
            }
            if (ack["rev"] < _state["finalRev"]) {
                _state["lastReject"] = "ack-stale-rev";
                logState("ack-rejected-stale-rev");
                return false;
            }
            _state["acked"] = true;
            _state["ackedAt"] = nowSeconds();
            saveState();
            logState("acked");
            return true;
        }
        _state["lastReject"] = "unknown-type";
        logState("rx-rejected");
        return false;
    }

    function transmit(payload, tag) {
        try {
            Communications.transmit(payload, null, new OHSendListener(tag));
        } catch (e) {
            System.println("OH|tx-error|" + tag);
        }
    }

    // ---- heart rate -------------------------------------------------------

    function refreshHeartRate() {
        try {
            if (Toybox has :ActivityMonitor && ActivityMonitor has :getHeartRateHistory) {
                var iterator = ActivityMonitor.getHeartRateHistory(1, true);
                if (iterator != null) {
                    var sample = iterator.next();
                    if (sample != null && sample.heartRate != null) {
                        var value = sample.heartRate;
                        if (OHProtocol.isInteger(value)) {
                            var bpm = value.toNumber();
                            if (bpm > 0 && bpm != ActivityMonitor.INVALID_HR_SAMPLE && bpm < 250) {
                                _hr = bpm;
                                return;
                            }
                        }
                    }
                }
            }
        } catch (e) {
            _hr = null;
            return;
        }
        _hr = null;
    }

    // ---- lifecycle --------------------------------------------------------

    function resume() {
        refreshHeartRate();
        if (same(_state["phase"], "resting") && _state["restEndsAt"] > 0) {
            if (nowSeconds() >= _state["restEndsAt"]) {
                _state["restEndsAt"] = 0;
                _state["restTotal"] = 0;
                _state["phase"] = hasPendingAnywhere() ? "active" : "review";
                if (same(_state["phase"], "active") && currentSet() == null) { chooseAnyPending(); }
                saveState();
                logState("resume-rest-expired");
            } else {
                logState("resume-resting");
            }
        } else {
            logState("resume");
        }
        if (same(_state["phase"], "finished") && !_state["acked"]) {
            sendDone();
        }
    }

    function tick() {
        refreshHeartRate();
        var t = nowSeconds();
        if (same(_state["phase"], "resting") && _state["restEndsAt"] > 0 && t >= _state["restEndsAt"]) {
            _state["restEndsAt"] = 0;
            _state["restTotal"] = 0;
            if (hasPendingAnywhere()) {
                if (currentSet() == null) { chooseAnyPending(); }
                _state["phase"] = "active";
            } else {
                _state["phase"] = "review";
            }
            saveState();
            logState("rest-ended");
        }
        if (same(_state["phase"], "finished") && !_state["acked"]
            && t - _lastSendAt >= RETRY_SECONDS) {
            sendDone();
        }
    }

    // ---- menu and input ---------------------------------------------------

    function activeMenuItems() {
        var items = [];
        if (same(_state["phase"], "active")) {
            items.add({ "id" => "edit_reps", "label" => "Edit reps" });
            items.add({ "id" => "edit_weight", "label" => "Edit weight" });
            items.add({ "id" => "prev_ex", "label" => "Previous exercise" });
            items.add({ "id" => "next_ex", "label" => "Next exercise" });
            items.add({ "id" => "add_set", "label" => "Add set" });
            items.add({ "id" => "skip_set", "label" => "Skip set" });
            items.add({ "id" => "logged", "label" => "Correct logged set" });
            items.add({ "id" => "review", "label" => "Finish & review" });
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        } else if (same(_state["phase"], "resting")) {
            items.add({ "id" => "skip_rest", "label" => "Skip rest" });
            items.add({ "id" => "logged", "label" => "Correct logged set" });
            items.add({ "id" => "review", "label" => "Finish & review" });
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        } else if (same(_state["phase"], "review")) {
            items.add({ "id" => "resume", "label" => "Back to logging" });
            items.add({ "id" => "logged", "label" => "Correct logged set" });
            items.add({ "id" => "finish", "label" => "Finish & save" });
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        } else if (same(_state["phase"], "ready")) {
            items.add({ "id" => "start", "label" => "Start workout" });
            items.add({ "id" => "fixture", "label" => "Load demo fixture" });
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        } else if (same(_state["phase"], "waiting")) {
            items.add({ "id" => "fixture", "label" => "Load demo fixture" });
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        } else if (same(_state["phase"], "finished")) {
            if (!_state["acked"]) {
                items.add({ "id" => "retry", "label" => "Retry sync" });
            } else {
                items.add({ "id" => "new_session", "label" => "New session" });
            }
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        }
        return items;
    }

    function menuItems() {
        return activeMenuItems();
    }

    function openMenu() {
        _ui["mode"] = "menu";
        _ui["menuIndex"] = 0;
        _ui["menuScroll"] = 0;
        _ui["note"] = "";
        logState("menu-open");
    }

    function closeOverlay() {
        _ui["mode"] = "none";
        _ui["note"] = "";
    }

    function openEdit(exIdx, id, field) {
        var idx = findSetIndex(exIdx, id);
        if (idx < 0) { return false; }
        var set = _state["log"][exIdx]["sets"][idx];
        _ui["mode"] = "edit";
        _ui["editEx"] = exIdx;
        _ui["editId"] = id;
        _ui["editField"] = field;
        _ui["editW"] = set["w"].toDouble();
        _ui["editR"] = set["r"];
        _ui["note"] = "";
        logState("edit-open");
        return true;
    }

    function cancelEdit() {
        _ui["mode"] = "none";
        _ui["note"] = "";
        logState("edit-cancel");
    }

    function commitEdit() {
        var exIdx = _ui["editEx"];
        var id = _ui["editId"];
        var idx = findSetIndex(exIdx, id);
        if (idx < 0) { cancelEdit(); return false; }
        var set = _state["log"][exIdx]["sets"][idx];
        var newW = _ui["editW"].toDouble();
        var newR = _ui["editR"];
        var changed = (newW != set["w"].toDouble()) || (newR != set["r"]);
        _ui["mode"] = "none";
        _ui["note"] = "";
        if (!changed) {
            logState("edit-unchanged");
            return false;
        }
        if (set["done"]) {
            return correctLoggedSet(exIdx, id, newW, newR);
        }
        set["w"] = newW;
        set["r"] = newR;
        _state["rev"] = _state["rev"] + 1;
        saveState();
        logState("edit-saved");
        return true;
    }

    function openLoggedList() {
        var entries = [];
        var l = _state["log"];
        if (l instanceof Array) {
            for (var i = 0; i < l.size(); i++) {
                var sets = l[i]["sets"];
                var ordinal = 0;
                for (var j = 0; j < sets.size(); j++) {
                    var s = sets[j];
                    if (s["done"]) {
                        ordinal++;
                        entries.add({ "ex" => i, "id" => s["id"], "ordinal" => ordinal });
                    }
                }
            }
        }
        if (entries.size() == 0) {
            _ui["mode"] = "none";
            putUiNote("No logged sets yet");
            logState("logged-empty");
            return false;
        }
        _ui["logged"] = entries;
        _ui["loggedIndex"] = 0;
        _ui["note"] = "";
        _ui["mode"] = "logged";
        logState("logged-open");
        return true;
    }

    function executeMenuItem(id) {
        if (same(id, "exit")) {
            saveState();
            System.exit();
            return;
        }
        if (same(id, "edit_reps")) {
            if (currentSet() != null) { openEdit(_state["cursorEx"], _state["cursorId"], 1); return; }
            closeOverlay(); return;
        }
        if (same(id, "edit_weight")) {
            if (currentSet() != null) { openEdit(_state["cursorEx"], _state["cursorId"], 0); return; }
            closeOverlay(); return;
        }
        if (same(id, "logged")) {
            if (!openLoggedList()) { closeOverlay(); }
            return;
        }
        closeOverlay();
        if (same(id, "start")) { startWorkout(); }
        else if (same(id, "fixture")) { loadFixture(); }
        else if (same(id, "prev_ex")) { moveExercise(-1); }
        else if (same(id, "next_ex")) { moveExercise(1); }
        else if (same(id, "add_set")) { addSet(); }
        else if (same(id, "skip_set")) { skipCurrentSet(); }
        else if (same(id, "review")) { enterReview(); }
        else if (same(id, "finish")) { finishWorkout(); }
        else if (same(id, "skip_rest")) { skipRest(); }
        else if (same(id, "resume")) { resumeLogging(); }
        else if (same(id, "retry")) { sendDone(); }
        else if (same(id, "new_session")) { newSessionWait(); }
    }

    function adjustEditField(direction) {
        if (_ui["editField"] == 0) {
            var step = same(unit(), "lb") ? WEIGHT_STEP_LB : WEIGHT_STEP_KG;
            var next = _ui["editW"] + direction * step;
            if (next < 0) { next = 0.0; }
            if (next > 1500.0) { next = 1500.0; }
            var scale = same(unit(), "lb") ? 10 : 100;
            _ui["editW"] = Math.round(next * scale) / scale;
        } else {
            var reps = _ui["editR"] + direction;
            if (reps < 1) { reps = 1; }
            if (reps > 100) { reps = 100; }
            _ui["editR"] = reps;
        }
    }

    function handleUp() {
        var mode = _ui["mode"];
        if (same(mode, "menu")) {
            var items = activeMenuItems();
            if (_ui["menuIndex"] > 0) { _ui["menuIndex"] = _ui["menuIndex"] - 1; }
            if (_ui["menuIndex"] < _ui["menuScroll"]) { _ui["menuScroll"] = _ui["menuIndex"]; }
            return;
        }
        if (same(mode, "edit")) { adjustEditField(1); return; }
        if (same(mode, "logged")) {
            if (_ui["loggedIndex"] > 0) { _ui["loggedIndex"] = _ui["loggedIndex"] - 1; }
            return;
        }
        if (same(_state["phase"], "active")) { adjustWeight(1); }
    }

    function handleDown() {
        var mode = _ui["mode"];
        if (same(mode, "menu")) {
            var items = activeMenuItems();
            if (_ui["menuIndex"] < items.size() - 1) { _ui["menuIndex"] = _ui["menuIndex"] + 1; }
            if (_ui["menuIndex"] >= _ui["menuScroll"] + 5) { _ui["menuScroll"] = _ui["menuIndex"] - 4; }
            return;
        }
        if (same(mode, "edit")) { adjustEditField(-1); return; }
        if (same(mode, "logged")) {
            var entries = _ui["logged"];
            if (_ui["loggedIndex"] < entries.size() - 1) { _ui["loggedIndex"] = _ui["loggedIndex"] + 1; }
            return;
        }
        if (same(_state["phase"], "active")) { adjustWeight(-1); }
    }

    function handleSelect() {
        var mode = _ui["mode"];
        System.println("OHCTRL|handleSelect|mode=" + mode + "|phase=" + _state["phase"]);
        if (same(mode, "menu")) {
            var items = activeMenuItems();
            var idx = _ui["menuIndex"];
            if (idx >= 0 && idx < items.size()) {
                executeMenuItem(items[idx]["id"]);
            }
            return;
        }
        if (same(mode, "edit")) {
            if (_ui["editField"] == 0) {
                _ui["editField"] = 1;
            } else {
                commitEdit();
            }
            return;
        }
        if (same(mode, "logged")) {
            var entries = _ui["logged"];
            var idx = _ui["loggedIndex"];
            if (idx >= 0 && idx < entries.size()) {
                var entry = entries[idx];
                openEdit(entry["ex"], entry["id"], 0);
            }
            return;
        }
        var phaseValue = _state["phase"];
        if (same(phaseValue, "waiting")) { loadFixture(); return; }
        if (same(phaseValue, "ready")) { startWorkout(); return; }
        if (same(phaseValue, "active")) { logCurrentSet(); return; }
        if (same(phaseValue, "resting")) { skipRest(); return; }
        if (same(phaseValue, "review")) { finishWorkout(); return; }
        if (same(phaseValue, "finished")) {
            if (!_state["acked"]) { sendDone(); }
            else { newSessionWait(); }
        }
    }

    function handleBack() {
        var mode = _ui["mode"];
        if (!same(mode, "none")) {
            if (same(mode, "edit")) { cancelEdit(); return true; }
            if (same(mode, "logged")) { openMenu(); return true; }
            if (same(mode, "menu")) { closeOverlay(); return true; }
            return true;
        }
        if (same(_state["phase"], "review")) {
            // BACK never leaves a workout silently: resume if work is pending,
            // otherwise show explicit options (Finish & save / Exit).
            if (hasPendingAnywhere()) {
                _state["phase"] = "active";
                if (currentSet() == null) { chooseAnyPending(); }
                saveState();
                logState("review-back");
            } else {
                openMenu();
            }
            return true;
        }
        if (same(_state["phase"], "active") || same(_state["phase"], "resting")
            || (same(_state["phase"], "finished") && !_state["acked"])) {
            // Never let BACK accidentally leave a running/pending workout:
            // options include an explicit Exit to watch.
            openMenu();
            return true;
        }
        // Waiting/ready/acked finished: let the system close the app; state is saved locally.
        saveState();
        return false;
    }

    function handleMenu() {
        var mode = _ui["mode"];
        if (same(mode, "none")) { openMenu(); }
        else if (same(mode, "menu")) { closeOverlay(); }
    }
}

class OHSendListener extends Communications.ConnectionListener {
    var _tag;
    function initialize(tag) {
        Communications.ConnectionListener.initialize();
        _tag = tag;
    }
    function onComplete() as Void {
        System.println("OH|tx-ok|" + _tag);
    }
    function onError() as Void {
        System.println("OH|tx-err|" + _tag);
    }
}
