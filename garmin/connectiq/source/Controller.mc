import Toybox.Application;
import Toybox.Communications;
import Toybox.Lang;
import Toybox.Math;
import Toybox.System;
import Toybox.Time;
import Toybox.WatchUi;

class OHController {
    const STORE_KEY = "oh_garmin_state_v2";
    const BACKUP_KEY = "oh_garmin_state_v2_backup";
    const SCHEMA = 2;
    const RETRY_SECONDS = 15;
    const LONG_REST_CAP = 600;
    const RIR_VALUES = [null, 0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0];

    var _state;
    var _ui;
    var _recorder;
    var _hr;
    var _lastSendAt;
    var _lastHr;
    var _testStorageFailures;

    function initialize() {
        _state = loadState();
        _ui = emptyUi();
        _recorder = new OHRecorder();
        _hr = null;
        _lastSendAt = 0;
        _lastHr = null;
        _testStorageFailures = 0;
        _recorder.configure(_state["config"]["activity"] == true);
        System.println("OH|init|phase=" + _state["phase"] + "|schema=" + _state["schema"]);
    }

    function recorder() { return _recorder; }
    function isRecording() { return _recorder.isRecording(); }
    function same(a, b) { return OHProtocol.same(a, b); }
    function nowSeconds() { return Time.now().value(); }

    function emptyUi() {
        return {
            "mode" => "none",
            "menuIndex" => 0,
            "menuScroll" => 0,
            "editEx" => -1,
            "editId" => "",
            "editFields" => [],
            "editField" => 0,
            "editW" => 0.0,
            "editR" => 1,
            "editSec" => 30.0,
            "editDist" => 10.0,
            "logged" => [],
            "loggedIndex" => 0,
            "loggedScroll" => 0,
            "pickerFor" => "",
            "pickerIndex" => 0,
            "pickerScroll" => 0,
            "pickerReturn" => "none",
            "overviewIndex" => 0,
            "overviewScroll" => 0,
            "rirTargetEx" => -1,
            "rirTargetId" => "",
            "rirIndex" => 0,
            "rirScroll" => 0,
            "rirReturn" => "none",
            "setTypeIndex" => 0,
            "settingsIndex" => 0,
            "readyPage" => 0,
            "note" => "",
            "noteTone" => "warn"
        };
    }

    function defaultConfig() {
        return {
            "rev" => 0, "ts" => 0, "unit" => "kg", "restVib" => true, "restWarn" => true,
            "hr" => true, "activity" => true, "cacheUpcoming" => true, "ck" => ""
        };
    }

    function freshState() {
        return {
            "schema" => SCHEMA,
            "seenGuide" => false,
            "phase" => "welcome",
            "cache" => { "rev" => 0, "key" => "", "plans" => {}, "order" => [], "today" => "", "exercises" => [] },
            "cacheStage" => null,
            "config" => defaultConfig(),
            "selectedPid" => "",
            "active" => null,
            "lastPhoneAt" => 0,
            "lastAction" => "",
            "nextWidCounter" => 0
        };
    }

    function validPhase(value) {
        return same(value, "welcome") || same(value, "home") || same(value, "ready")
            || same(value, "active") || same(value, "resting") || same(value, "paused")
            || same(value, "review") || same(value, "finished");
    }

    function stateLooksUsable(raw) {
        if (!(raw instanceof Dictionary)) { return false; }
        if (!raw.hasKey("schema") || raw["schema"] != SCHEMA) { return false; }
        if (!raw.hasKey("phase") || !validPhase(raw["phase"])) { return false; }
        if (!raw.hasKey("cache") || !(raw["cache"] instanceof Dictionary)) { return false; }
        if (!raw.hasKey("config") || !(raw["config"] instanceof Dictionary)) { return false; }
        if (same(raw["phase"], "active") || same(raw["phase"], "resting") || same(raw["phase"], "paused")
            || same(raw["phase"], "review") || same(raw["phase"], "finished")) {
            if (!raw.hasKey("active") || !(raw["active"] instanceof Dictionary)) { return false; }
            if (!raw["active"].hasKey("log") || !(raw["active"]["log"] instanceof Array)) { return false; }
        }
        return true;
    }

    function loadState() {
        var raw = null;
        try { raw = Application.Storage.getValue(STORE_KEY); } catch (e) { raw = null; }
        if (raw == null) { return freshState(); }
        if (!stateLooksUsable(raw)) {
            try { Application.Storage.setValue(BACKUP_KEY, raw); } catch (e2) {}
            System.println("OH|storage|corrupt-preserved");
            var fresh = freshState();
            fresh["phase"] = "home";
            fresh["seenGuide"] = true;
            return fresh;
        }
        var stored = raw as Dictionary;
        var cache = stored["cache"];
        if (!cache.hasKey("plans") || !(cache["plans"] instanceof Dictionary)) { cache["plans"] = {}; }
        if (!cache.hasKey("order") || !(cache["order"] instanceof Array)) { cache["order"] = []; }
        if (!cache.hasKey("exercises") || !(cache["exercises"] instanceof Array)) { cache["exercises"] = []; }
        if (!cache.hasKey("today")) { cache["today"] = ""; }
        if (!cache.hasKey("rev")) { cache["rev"] = 0; }
        if (!cache.hasKey("key")) { cache["key"] = ""; }
        if (!stored.hasKey("cacheStage")) { stored["cacheStage"] = null; }
        if (!stored.hasKey("lastPhoneAt")) { stored["lastPhoneAt"] = 0; }
        if (!stored.hasKey("nextWidCounter")) { stored["nextWidCounter"] = 0; }
        var cfg = stored["config"];
        var def = defaultConfig();
        var keys = ["rev", "ts", "unit", "restVib", "restWarn", "hr", "activity", "cacheUpcoming", "ck"];
        for (var i = 0; i < keys.size(); i++) {
            if (!cfg.hasKey(keys[i])) { cfg[keys[i]] = def[keys[i]]; }
        }
        if (same(stored["phase"], "active") || same(stored["phase"], "resting") || same(stored["phase"], "paused")
            || same(stored["phase"], "review") || same(stored["phase"], "finished")) {
            var active = stored["active"];
            if (!(active instanceof Dictionary)) {
                stored["active"] = null;
                stored["phase"] = "home";
            }
        }
        return stored;
    }

    function saveState() {
        if (_testStorageFailures > 0) {
            _testStorageFailures = _testStorageFailures - 1;
            System.println("OH|storage|simulated-save-error");
            return false;
        }
        try {
            Application.Storage.setValue(STORE_KEY, _state);
            return true;
        } catch (e) {
            System.println("OH|storage|save-error");
            return false;
        }
    }

    // Simulator/demo-only failure injection for persistence regression flows.
    // Never called by the production UI; logs make the injected failure
    // explicit in evidence runs.
    function failNextStorageWritesForTest(count) {
        _testStorageFailures = count == null ? 1 : count;
        System.println("OH|storage|test-fail-next=" + _testStorageFailures.toString());
    }

    function cloneValue(value) {
        if (value instanceof Dictionary) {
            var copy = {};
            var keys = value.keys();
            for (var i = 0; i < keys.size(); i++) {
                copy[keys[i]] = cloneValue(value[keys[i]]);
            }
            return copy;
        }
        if (value instanceof Array) {
            var list = [];
            for (var j = 0; j < value.size(); j++) {
                list.add(cloneValue(value[j]));
            }
            return list;
        }
        return value;
    }

    // Save-or-rollback transaction for durable workout mutations. The caller
    // must treat false as "nothing changed" and must not log success, transmit
    // progress/done or claim sync.
    function commitState(before, failureNote, tag) {
        if (saveState()) { return true; }
        _state = before;
        putUiNote(failureNote);
        System.println("OH|storage|fail|" + tag);
        return false;
    }

    function state() { return _state; }
    function ui() { return _ui; }
    function heartRate() { return _hr; }
    function phase() { return _state["phase"]; }
    function active() { return _state["active"]; }
    function config() { return _state["config"]; }
    function cache() { return _state["cache"]; }
    function plan() {
        var active = _state["active"];
        return active != null ? active["plan"] : null;
    }
    function log() {
        var active = _state["active"];
        return active != null ? active["log"] : null;
    }
    function currentPlanUnit() {
        var active = _state["active"];
        if (active != null) { return active["unit"]; }
        if (same(_state["phase"], "ready") && _state["selectedPid"].length() > 0) {
            var p = _state["cache"]["plans"][_state["selectedPid"]];
            if (p != null) { return p["unit"]; }
        }
        return _state["config"]["unit"];
    }
    function weightStep() { return same(currentPlanUnit(), "lb") ? 5.0 : 2.5; }
    function isStalePlan(p) { return OHProtocol.isStale(p, nowSeconds()); }

    // Input repeat policy, consumed by OHDelegate. Value/list surfaces that
    // own UP/DOWN repeat; primary workout/selection screens reserve hold-UP
    // for the Garmin menu behavior instead.
    function repeatUpMode() {
        var mode = _ui["mode"];
        return same(mode, "edit") || same(mode, "rir") || same(mode, "settype")
            || same(mode, "menu") || same(mode, "logged") || same(mode, "picker")
            || same(mode, "overview") || same(mode, "settings");
    }

    function repeatDownMode() {
        if (repeatUpMode()) { return true; }
        if (!same(_ui["mode"], "none")) { return false; }
        var p = _state["phase"];
        return same(p, "home") || same(p, "ready");
    }

    function repeatAccelerates() { return same(_ui["mode"], "edit"); }

    function readyPageCount() {
        var plan = cachePlan(choosePid());
        if (plan == null || !(plan["ex"] instanceof Array)) { return 1; }
        var n = plan["ex"].size();
        return Math.floor((n + 2) / 3.0).toNumber();
    }

    function putUiNote(note) {
        _ui["note"] = note == null ? "" : note;
        _ui["noteTone"] = "warn";
    }

    function putUiNoteTone(note, tone) {
        _ui["note"] = note == null ? "" : note;
        _ui["noteTone"] = (note == null || note.length() == 0 || tone == null) ? "warn" : tone;
    }

    function noteTone() { return _ui["noteTone"]; }

    function logState(tag) {
        var active = _state["active"];
        var wid = "-";
        var title = "-";
        var rev = 0;
        var exName = "-";
        var setNum = 0;
        var rest = 0;
        if (active != null) {
            wid = active["wid"];
            title = active["title"];
            rev = active["rev"];
            if (active["log"] instanceof Array && active["log"].size() > 0) {
                var exIdx = active["cursorEx"];
                if (exIdx >= 0 && exIdx < active["log"].size()) {
                    var ex = active["log"][exIdx];
                    exName = ex["n"];
                    setNum = findSetIndex(exIdx, active["cursorId"]) + 1;
                }
            }
            if (same(_state["phase"], "resting") && active["restEndsAt"] > 0) {
                rest = active["restEndsAt"] - nowSeconds();
                if (rest < 0) { rest = 0; }
            } else if (same(_state["phase"], "paused") && active["pausedRest"] > 0) {
                rest = active["pausedRest"];
            }
        }
        var hrText = _hr == null ? "--" : _hr.toString();
        System.println("OH|" + tag + "|phase=" + _state["phase"]
            + "|wid=" + wid + "|title=" + title + "|rev=" + rev.toString()
            + "|ex=" + exName + "|set=" + setNum.toString() + "|rest=" + rest.toString()
            + "|hr=" + hrText + "|phone=" + (_state["lastPhoneAt"] > 0 ? "seen" : "none")
            + "|mode=" + _ui["mode"]);
    }

    // ---- state helpers -----------------------------------------------------

    function choosePid() {
        if (_state["selectedPid"].length() > 0 && _state["cache"]["plans"].hasKey(_state["selectedPid"])) {
            return _state["selectedPid"];
        }
        var order = _state["cache"]["order"];
        if (order.size() > 0) { return order[0]; }
        return "";
    }

    function cachePlan(pid) {
        if (!_state["cache"]["plans"].hasKey(pid)) { return null; }
        return _state["cache"]["plans"][pid];
    }

    function findSetIndex(exIdx, id) {
        var l = log();
        if (!(l instanceof Array) || exIdx < 0 || exIdx >= l.size()) { return -1; }
        var sets = l[exIdx]["sets"];
        for (var i = 0; i < sets.size(); i++) {
            if (same(sets[i]["i"], id)) { return i; }
        }
        return -1;
    }

    function findSet(exIdx, id) {
        var idx = findSetIndex(exIdx, id);
        if (idx < 0) { return null; }
        return log()[exIdx]["sets"][idx];
    }

    function currentExercise() {
        var l = log();
        var active = _state["active"];
        if (!(l instanceof Array) || active == null) { return null; }
        var exIdx = active["cursorEx"];
        if (exIdx < 0 || exIdx >= l.size()) { return null; }
        return l[exIdx];
    }

    function currentSet() {
        var active = _state["active"];
        if (active == null) { return null; }
        return findSet(active["cursorEx"], active["cursorId"]);
    }

    function currentSetIndex() {
        var active = _state["active"];
        if (active == null) { return -1; }
        return findSetIndex(active["cursorEx"], active["cursorId"]);
    }

    function isPendingSet(s) {
        return s != null && s["done"] != true && s["skipped"] != true;
    }

    function firstPendingId(exIdx) {
        var l = log();
        if (!(l instanceof Array) || exIdx < 0 || exIdx >= l.size()) { return ""; }
        var sets = l[exIdx]["sets"];
        for (var i = 0; i < sets.size(); i++) {
            if (isPendingSet(sets[i])) { return sets[i]["i"]; }
        }
        return "";
    }

    function hasPendingInExercise(exIdx) {
        return firstPendingId(exIdx).length() > 0;
    }

    function hasPendingAnywhere() {
        var l = log();
        if (!(l instanceof Array)) { return false; }
        for (var i = 0; i < l.size(); i++) {
            if (hasPendingInExercise(i)) { return true; }
        }
        return false;
    }

    function chooseFirstPendingIn(exIdx) {
        var id = firstPendingId(exIdx);
        if (id.length() == 0) { return false; }
        _state["active"]["cursorEx"] = exIdx;
        _state["active"]["cursorId"] = id;
        return true;
    }

    function chooseNextPendingAfter(exIdx, id) {
        var l = log();
        if (!(l instanceof Array)) { return false; }
        var idx = findSetIndex(exIdx, id);
        if (idx >= 0) {
            var sets = l[exIdx]["sets"];
            for (var i = idx + 1; i < sets.size(); i++) {
                if (isPendingSet(sets[i])) {
                    _state["active"]["cursorEx"] = exIdx;
                    _state["active"]["cursorId"] = sets[i]["i"];
                    return true;
                }
            }
        }
        var count = l.size();
        for (var step = 1; step <= count; step++) {
            var candidate = (exIdx + step) % count;
            if (chooseFirstPendingIn(candidate)) { return true; }
        }
        return false;
    }

    function chooseAnyPending() {
        var l = log();
        if (!(l instanceof Array)) { return false; }
        for (var i = 0; i < l.size(); i++) {
            if (chooseFirstPendingIn(i)) { return true; }
        }
        return false;
    }

    function completedCount() {
        var l = log();
        if (!(l instanceof Array)) { return 0; }
        var count = 0;
        for (var i = 0; i < l.size(); i++) {
            var sets = l[i]["sets"];
            for (var j = 0; j < sets.size(); j++) {
                if (sets[j]["done"] == true) { count++; }
            }
        }
        return count;
    }

    function skippedCount() {
        var l = log();
        if (!(l instanceof Array)) { return 0; }
        var count = 0;
        for (var i = 0; i < l.size(); i++) {
            var sets = l[i]["sets"];
            for (var j = 0; j < sets.size(); j++) {
                if (sets[j]["skipped"] == true) { count++; }
            }
        }
        return count;
    }

    function pendingCount() {
        var l = log();
        if (!(l instanceof Array)) { return 0; }
        var count = 0;
        for (var i = 0; i < l.size(); i++) {
            var sets = l[i]["sets"];
            for (var j = 0; j < sets.size(); j++) {
                if (isPendingSet(sets[j])) { count++; }
            }
        }
        return count;
    }

    function totalSetCount() {
        var l = log();
        if (!(l instanceof Array)) { return 0; }
        var count = 0;
        for (var i = 0; i < l.size(); i++) { count += l[i]["sets"].size(); }
        return count;
    }

    function completedExerciseCount() {
        var l = log();
        if (!(l instanceof Array)) { return 0; }
        var count = 0;
        for (var i = 0; i < l.size(); i++) {
            var sets = l[i]["sets"];
            var any = false;
            for (var j = 0; j < sets.size(); j++) {
                if (sets[j]["done"] == true) { any = true; break; }
            }
            if (any) { count++; }
        }
        return count;
    }

    function totalReps() {
        var l = log();
        if (!(l instanceof Array)) { return 0; }
        var total = 0;
        for (var i = 0; i < l.size(); i++) {
            var sets = l[i]["sets"];
            for (var j = 0; j < sets.size(); j++) {
                var s = sets[j];
                if (s["done"] == true && (s["mode"] == null || same(s["mode"], "reps"))) {
                    total += s["r"];
                }
            }
        }
        return total;
    }

    function sessionDurationSeconds() {
        var active = _state["active"];
        if (active == null) { return 0; }
        var end = active["endedAt"];
        if (end <= 0) {
            if (same(_state["phase"], "paused") && active["pausedAt"] > 0) { end = active["pausedAt"]; }
            else { end = nowSeconds(); }
        }
        var elapsed = end - active["startedAt"];
        return elapsed > 0 ? elapsed : 0;
    }

    function hrSummary() {
        var active = _state["active"];
        if (active == null || active["hrCount"] < 5) { return null; }
        var avg = Math.round(active["hrSum"].toDouble() / active["hrCount"].toDouble()).toNumber();
        var max = active["hrMax"];
        if (avg < 20 || max < 20) { return null; }
        return { "avg" => avg, "max" => max };
    }

    function activePlanTitle() {
        var active = _state["active"];
        if (active != null) { return active["title"]; }
        var p = cachePlan(choosePid());
        return p != null ? p["title"] : "Workout";
    }

    // ---- cache / config ----------------------------------------------------

    function ensureStage(rev) {
        var stage = _state["cacheStage"];
        if (stage == null || stage["rev"] != rev) {
            stage = { "rev" => rev, "count" => -1, "plans" => {}, "order" => [], "exercises" => [], "chunks" => {} };
            _state["cacheStage"] = stage;
        }
        return stage;
    }

    function applyPlanToStage(plan) {
        var rev = plan.hasKey("cacheRev") ? plan["cacheRev"] : 0;
        if (rev <= _state["cache"]["rev"]) {
            System.println("OH|cache|plan-stale-rev|rev=" + rev.toString());
            return false;
        }
        var stage = ensureStage(rev);
        var pid = plan["pid"];
        if (!stage["plans"].hasKey(pid)) { stage["order"].add(pid); }
        stage["plans"][pid] = plan;
        return true;
    }

    function applyConfig(raw) {
        var cfg = OHProtocol.validateConfig(raw);
        if (cfg == null) { return false; }
        if (cfg["rev"] <= _state["config"]["rev"]) {
            System.println("OH|config|stale|rev=" + cfg["rev"].toString());
            return false;
        }
        if (!cfg.hasKey("ck")) { cfg["ck"] = ""; }
        _state["config"] = cfg;
        _recorder.configure(cfg["activity"] == true);
        return true;
    }

    function handleIncoming(raw) {
        if (!(raw instanceof Dictionary)) {
            putUiNote("Message ignored");
            logState("rx-rejected");
            return false;
        }
        _state["lastPhoneAt"] = nowSeconds();
        var t = raw["t"];
        if (!(t instanceof String)) { return false; }
        if (same(t, "config")) {
            var oldCfg = _state["config"];
            var okCfg = applyConfig(raw);
            if (okCfg) {
                if (!saveState()) {
                    _state["config"] = oldCfg;
                    _recorder.configure(oldCfg["activity"] == true);
                    putUiNote("Storage full - retry");
                    System.println("OH|storage|fail|config");
                    return false;
                }
                logState("config-applied");
            }
            return okCfg;
        }
        if (same(t, "ping")) {
            sendHello();
            if (same(_state["phase"], "finished") && _state["active"] != null && _state["active"]["acked"] != true) {
                sendDone();
            }
            logState("ping-received");
            return true;
        }
        if (same(t, "cacheStart")) {
            var start = OHProtocol.validateCacheStart(raw);
            if (start == null) { logState("cache-start-invalid"); return false; }
            if (start["rev"] <= _state["cache"]["rev"]) { logState("cache-start-stale"); return false; }
            var oldStageStart = _state["cacheStage"];
            _state["cacheStage"] = {
                "rev" => start["rev"], "count" => start["count"],
                "key" => start.hasKey("key") ? start["key"] : "",
                "plans" => {}, "order" => [], "exercises" => [], "chunks" => {}
            };
            if (!saveState()) {
                _state["cacheStage"] = oldStageStart;
                putUiNote("Storage full - retry");
                System.println("OH|storage|fail|cache-start");
                return false;
            }
            logState("cache-started");
            return true;
        }
        if (same(t, "plan")) {
            var plan = OHProtocol.validatePlan(raw);
            if (plan == null) { putUiNote("Plan update rejected"); _state["lastAction"] = "plan-invalid"; logState("plan-invalid"); return false; }
            var planRev = plan.hasKey("cacheRev") ? plan["cacheRev"] : 0;
            var oldStagePlan = _state["cacheStage"];
            var sameStage = oldStagePlan != null && oldStagePlan["rev"] == planRev;
            var stagePlan = ensureStage(planRev);
            var planPid = plan["pid"];
            var hadPlan = stagePlan["plans"].hasKey(planPid);
            var oldPlanValue = hadPlan ? stagePlan["plans"][planPid] : null;
            var accepted = applyPlanToStage(plan);
            if (accepted) {
                if (!saveState()) {
                    if (sameStage) {
                        if (hadPlan) { stagePlan["plans"][planPid] = oldPlanValue; }
                        else {
                            stagePlan["plans"].remove(planPid);
                            var cleaned = [];
                            var ord = stagePlan["order"];
                            for (var oi = 0; oi < ord.size(); oi++) {
                                if (!same(ord[oi], planPid)) { cleaned.add(ord[oi]); }
                            }
                            stagePlan["order"] = cleaned;
                        }
                    } else {
                        _state["cacheStage"] = oldStagePlan;
                    }
                    putUiNote("Storage full - retry");
                    System.println("OH|storage|fail|plan");
                    return false;
                }
                logState("plan-staged");
            }
            return accepted;
        }
        if (same(t, "planChunk")) {
            var chunk = OHProtocol.validatePlanChunk(raw);
            if (chunk == null) { putUiNote("Plan update rejected"); logState("chunk-invalid"); return false; }
            var meta = chunk["plan"];
            var rev = meta.hasKey("cacheRev") ? meta["cacheRev"] : 0;
            if (rev <= _state["cache"]["rev"]) { logState("chunk-stale"); return false; }
            var beforeChunk = _state["cacheStage"] == null ? null : cloneValue(_state["cacheStage"]);
            var stage = ensureStage(rev);
            var cid = chunk["cid"];
            if (!stage["chunks"].hasKey(cid)) { stage["chunks"][cid] = {}; }
            var byIndex = stage["chunks"][cid];
            if (!byIndex.hasKey(chunk["i"])) {
                byIndex[chunk["i"]] = chunk;
            }
            var total = chunk["n"];
            var chunkSaved = true;
            if (byIndex.size() >= total) {
                var ordered = [];
                var complete = true;
                for (var i = 0; i < total; i++) {
                    if (byIndex.hasKey(i)) { ordered.add(byIndex[i]); }
                    else { complete = false; break; }
                }
                if (complete) {
                    var merged = OHProtocol.mergePlanChunks(ordered);
                    if (merged != null) {
                        stage["chunks"].remove(cid);
                        applyPlanToStage(merged);
                        if (!saveState()) {
                            _state["cacheStage"] = beforeChunk;
                            putUiNote("Storage full - retry");
                            System.println("OH|storage|fail|plan-chunk");
                            return false;
                        }
                        logState("plan-chunk-merged");
                        return true;
                    }
                    _state["cacheStage"] = beforeChunk;
                    putUiNote("Plan chunk rejected");
                    logState("plan-chunk-merge-failed");
                    return false;
                }
            }
            if (!saveState()) {
                _state["cacheStage"] = beforeChunk;
                putUiNote("Storage full - retry");
                System.println("OH|storage|fail|plan-chunk");
                return false;
            }
            return true;
        }
        if (same(t, "exercises")) {
            var exMsg = OHProtocol.validateExercises(raw);
            if (exMsg == null) { logState("exercises-invalid"); return false; }
            if (exMsg["rev"] <= _state["cache"]["rev"]) { logState("exercises-stale"); return false; }
            var oldStageEx = _state["cacheStage"];
            var sameExStage = oldStageEx != null && oldStageEx["rev"] == exMsg["rev"];
            var oldExercises = sameExStage ? oldStageEx["exercises"] : null;
            var exStage = ensureStage(exMsg["rev"]);
            exStage["exercises"] = exMsg["items"];
            if (!saveState()) {
                if (sameExStage) { exStage["exercises"] = oldExercises; }
                else { _state["cacheStage"] = oldStageEx; }
                putUiNote("Storage full - retry");
                System.println("OH|storage|fail|exercises");
                return false;
            }
            logState("exercises-staged");
            return true;
        }
        if (same(t, "cacheEnd")) {
            var end = OHProtocol.validateCacheEnd(raw);
            if (end == null) { logState("cache-end-invalid"); return false; }
            var stage2 = _state["cacheStage"];
            if (stage2 == null || stage2["rev"] != end["rev"] || stage2["plans"].size() != end["count"]
                || (stage2["count"] >= 0 && stage2["count"] != end["count"])) {
                putUiNote("Cache sync - retry");
                logState("cache-incomplete");
                return false;
            }
            if (end["rev"] <= _state["cache"]["rev"]) { logState("cache-end-stale"); return false; }
            var today = "";
            if (end.hasKey("today")) {
                today = end["today"];
                if (!stage2["plans"].hasKey(today)) {
                    logState("cache-today-missing");
                    today = "";
                }
            }
            var oldCacheEnd = _state["cache"];
            var oldStageEnd = _state["cacheStage"];
            var oldSelectedEnd = _state["selectedPid"];
            var committedKey = "";
            if (end.hasKey("key")) { committedKey = end["key"]; }
            else if (stage2.hasKey("key")) { committedKey = stage2["key"]; }
            _state["cache"] = {
                "rev" => end["rev"],
                "key" => committedKey,
                "plans" => stage2["plans"],
                "order" => stage2["order"],
                "today" => today,
                "exercises" => stage2["exercises"]
            };
            _state["cacheStage"] = null;
            if (_state["selectedPid"].length() > 0 && !_state["cache"]["plans"].hasKey(_state["selectedPid"])) {
                _state["selectedPid"] = choosePid();
            }
            // Cache reconciliation never touches an active/pending workout: the
            // active plan/log remains its own snapshot until acked.
            if (!saveState()) {
                _state["cache"] = oldCacheEnd;
                _state["cacheStage"] = oldStageEnd;
                _state["selectedPid"] = oldSelectedEnd;
                putUiNote("Storage full - retry");
                System.println("OH|storage|fail|cache-commit");
                return false;
            }
            logState("cache-committed");
            return true;
        }
        if (same(t, "start")) {
            var startMsg = OHProtocol.validateStart(raw);
            if (startMsg == null) { logState("start-invalid"); return false; }
            if (!same(_state["phase"], "home") && !same(_state["phase"], "ready")
                && !same(_state["phase"], "welcome")
                && !(same(_state["phase"], "finished") && _state["active"] != null && _state["active"]["acked"] == true)) {
                logState("start-rejected-busy");
                return false;
            }
            var plan2 = cachePlan(startMsg["pid"]);
            if (plan2 == null) { logState("start-rejected-missing-plan"); return false; }
            _state["seenGuide"] = true;
            _state["selectedPid"] = startMsg["pid"];
            var started = startWorkoutFromPlan(plan2, startMsg["wid"]);
            if (started) { logState("phone-start"); }
            return started;
        }
        if (same(t, "timer")) {
            var timerMsg = OHProtocol.validateTimer(raw);
            if (timerMsg == null) { logState("timer-invalid"); return false; }
            var active = _state["active"];
            if (active == null || !same(active["wid"], timerMsg["wid"])) { logState("timer-wrong-workout"); return false; }
            if (timerMsg["rev"] <= active["timerRev"]) { logState("timer-stale"); return false; }
            var beforeTimer = cloneValue(_state);
            active["timerRev"] = timerMsg["rev"];
            if (same(_state["phase"], "resting")) {
                var timerApplied = applyTimerAction(timerMsg["action"], timerMsg.hasKey("sec") ? timerMsg["sec"] : -1);
                if (!timerApplied) { _state = beforeTimer; return false; }
                if (!commitState(beforeTimer, "Storage full - retry", "timer")) { return false; }
                sendProgress();
                logState("phone-timer-" + timerMsg["action"]);
                return true;
            }
            if (same(_state["phase"], "paused") && same(active["pausedFrom"], "resting")) {
                if (same(timerMsg["action"], "skip")) { active["pausedFrom"] = "active"; active["pausedRest"] = 0; }
                else { adjustPausedRest(timerMsg["action"], timerMsg.hasKey("sec") ? timerMsg["sec"] : -1); }
                if (!commitState(beforeTimer, "Storage full - retry", "timer-paused")) { return false; }
                logState("phone-timer-paused-" + timerMsg["action"]);
                return true;
            }
            logState("timer-no-rest");
            return false;
        }
        if (same(t, "ack")) {
            var ack = OHProtocol.validateAck(raw);
            if (ack == null) { logState("ack-invalid"); return false; }
            var active2 = _state["active"];
            if (active2 == null || !same(_state["phase"], "finished")) { logState("ack-mismatch"); return false; }
            if (!same(active2["wid"], ack["wid"])) { logState("ack-mismatch"); return false; }
            if (active2["acked"] == true) { logState("ack-duplicate"); return true; }
            if (ack["rev"] < active2["finalRev"]) { logState("ack-stale-rev"); return false; }
            var beforeAck = cloneValue(_state);
            active2["acked"] = true;
            active2["ackedAt"] = nowSeconds();
            if (!commitState(beforeAck, "Not synced - retry", "ack")) {
                return false;
            }
            putUiNote("");
            OHFeedback.vibrateShort();
            logState("acked");
            return true;
        }
        logState("rx-unknown");
        return false;
    }

    function buildHello() {
        var unit = currentPlanUnit();
        var stateName = "idle";
        var hello = {
            "v" => OHProtocol.VERSION, "t" => "hello", "ts" => nowSeconds(),
            "app" => OHProtocol.APP_VERSION, "proto" => OHProtocol.VERSION, "unit" => unit,
            "caps" => ["v2", "rir", "hr", "activity", "chunk", "doneChunk"],
            "state" => stateName, "cacheRev" => _state["cache"]["rev"],
            "cacheKey" => _state["cache"]["key"],
            "configRev" => _state["config"]["rev"],
            "configKey" => _state["config"]["ck"]
        };
        var active = _state["active"];
        if (active != null && (same(_state["phase"], "active") || same(_state["phase"], "resting")
            || same(_state["phase"], "paused") || same(_state["phase"], "review"))) {
            hello["state"] = "active";
            hello["wid"] = active["wid"];
            hello["pid"] = active["pid"];
            hello["rev"] = active["rev"];
            hello["timerRev"] = active["timerRev"];
        } else if (active != null && same(_state["phase"], "finished")) {
            hello["state"] = "finished";
            hello["wid"] = active["wid"];
            hello["pid"] = active["pid"];
            hello["rev"] = active["finalRev"];
            if (active["acked"] != true) { hello["pending"] = true; }
        }
        return hello;
    }

    function sendHello() {
        transmit(buildHello(), "hello");
        _state["lastAction"] = "hello-sent";
    }

    function transmit(payload, tag) {
        try {
            Communications.transmit(payload, null, new OHSendListener(tag, method(:onTxDone)));
        } catch (e) {
            System.println("OH|tx-error|" + tag);
        }
    }

    function onTxDone(tag, ok) {
        // Transmit completion is not phone save confirmation; only `ack` is.
        System.println("OH|tx-done|" + tag + "|" + (ok ? "ok" : "err") + "|acked=" + (_state["active"] != null && _state["active"]["acked"] == true ? "yes" : "no"));
    }

    // ---- plan / session lifecycle ------------------------------------------

    function copySetToLog(planSet, index) {
        var mode = planSet.hasKey("m") ? planSet["m"] : "reps";
        var ld = planSet.hasKey("ld") ? planSet["ld"] : "weighted";
        var set = {
            "i" => planSet["i"], "r" => 8, "w" => null, "pr" => 8, "pw" => null,
            "type" => planSet.hasKey("t") ? planSet["t"] : "",
            "mode" => mode, "sec" => 30.0, "dist" => 10.0,
            "ld" => ld, "b" => planSet.hasKey("b") ? planSet["b"] : "",
            "band" => planSet.hasKey("band") ? planSet["band"] : "",
            "rir" => null, "fail" => false,
            "done" => false, "skipped" => false, "planned" => true,
            "tl" => planSet.hasKey("tl") ? planSet["tl"] : ""
        };
        if (same(mode, "reps")) {
            var r = planSet.hasKey("r") ? planSet["r"] : 8;
            set["r"] = r;
            set["pr"] = r;
        } else if (same(mode, "time")) {
            var sec = planSet.hasKey("sec") ? planSet["sec"].toDouble() : 30.0;
            set["sec"] = sec;
            set["pr"] = sec;
        } else {
            var dist = planSet.hasKey("dist") ? planSet["dist"].toDouble() : 10.0;
            set["dist"] = dist;
            set["pr"] = dist;
        }
        if (planSet.hasKey("w") && planSet["w"] != null) {
            var w = planSet["w"].toDouble();
            set["w"] = w;
            set["pw"] = w;
        }
        if (ld != null && same(ld, "weighted") && set["w"] == null) {
            set["w"] = 0.0;
            set["pw"] = 0.0;
        }
        return set;
    }

    function copyPlanToLog(plan) {
        var log = [];
        var exs = plan["ex"];
        for (var i = 0; i < exs.size(); i++) {
            var pex = exs[i];
            var sets = [];
            var psets = pex["s"];
            for (var j = 0; j < psets.size(); j++) {
                sets.add(copySetToLog(psets[j], j));
            }
            var ex = { "k" => pex["k"], "n" => pex["n"], "rest" => pex["rest"], "sets" => sets };
            if (pex.hasKey("note")) { ex["note"] = pex["note"]; }
            if (pex.hasKey("prev")) { ex["prev"] = pex["prev"]; }
            if (pex.hasKey("g")) { ex["g"] = pex["g"]; }
            log.add(ex);
        }
        return log;
    }

    function nextWid() {
        var n = _state["nextWidCounter"] + 1;
        _state["nextWidCounter"] = n;
        return "gw_" + nowSeconds().toString() + "_" + n.toString();
    }

    function startWorkoutFromPlan(plan, wid) {
        var phaseNow = _state["phase"];
        if (!same(phaseNow, "home") && !same(phaseNow, "ready") && !same(phaseNow, "welcome")
            && !(same(phaseNow, "finished") && _state["active"] != null && _state["active"]["acked"] == true)) {
            putUiNote("Finish active workout");
            return false;
        }
        var beforeStart = cloneValue(_state);
        var myWid = (wid != null && wid.length() > 0) ? wid : nextWid();
        var log = copyPlanToLog(plan);
        var cursorEx = 0;
        var cursorId = "";
        if (log.size() > 0) { cursorId = firstPendingId(0); }
        var now = nowSeconds();
        var activity = { "requested" => _state["config"]["activity"] == true, "started" => false, "saved" => false };
        _state["active"] = {
            "wid" => myWid, "pid" => plan["pid"], "title" => plan["title"], "kind" => plan["kind"],
            "unit" => plan["unit"], "plan" => plan, "log" => log,
            "rev" => 1, "finalRev" => 0, "acked" => false, "ackedAt" => 0,
            "cursorEx" => cursorEx, "cursorId" => cursorId,
            "startedAt" => now, "endedAt" => 0, "pausedAt" => 0,
            "pausedFrom" => "active", "pausedRest" => 0,
            "restEndsAt" => 0, "restTotal" => 0, "restRev" => 0, "restWarned" => false,
            "lastLoggedEx" => -1, "lastLoggedId" => "",
            "hrSum" => 0, "hrCount" => 0, "hrMin" => 0, "hrMax" => 0,
            "activity" => activity, "timerRev" => 0,
            "doneSentAt" => 0, "nextSetId" => 1, "lastSkip" => [],
            "planHash" => plan.hasKey("ph") ? plan["ph"] : "",
            "planRev" => plan.hasKey("rev") ? plan["rev"] : 1
        };
        _state["phase"] = "active";
        if (!chooseFirstPendingIn(0) && !chooseAnyPending()) {
            _state["active"]["cursorEx"] = 0;
            _state["active"]["cursorId"] = "";
        }
        if (!commitState(beforeStart, "Storage full - retry", "start")) {
            return false;
        }
        _ui = emptyUi();
        if (activity["requested"]) {
            activity["started"] = _recorder.start(plan["title"]);
            if (!saveState()) {
                putUiNote("Activity status unsaved");
                System.println("OH|storage|fail|start-activity");
            }
        }
        logState("workout-started");
        sendProgress();
        return true;
    }

    function ensureRecorderForResume() {
        var active = _state["active"];
        if (active == null) { return; }
        var act = active["activity"];
        if (act == null) { act = { "requested" => _state["config"]["activity"] == true, "started" => false, "saved" => false }; active["activity"] = act; }
        if (act["requested"] == true && act["saved"] != true && !_recorder.isRecording()
            && (same(_state["phase"], "active") || same(_state["phase"], "resting") || same(_state["phase"], "review"))) {
            if (_recorder.start(active["title"])) { act["started"] = true; }
        }
    }

    function logCurrentSet() {
        if (!same(_state["phase"], "active")) { return false; }
        var set = currentSet();
        if (set == null || set["done"] == true || set["skipped"] == true) {
            putUiNote("No pending set");
            return false;
        }
        var mode = set["mode"] == null ? "reps" : set["mode"];
        if (same(mode, "reps")) {
            if (!OHProtocol.isInteger(set["r"]) || set["r"] < 1) { putUiNote("Enter at least 1 rep"); return false; }
        } else if (same(mode, "time")) {
            if (set["sec"] == null || set["sec"] <= 0.0) { putUiNote("Enter a time"); return false; }
        } else {
            if (set["dist"] == null || set["dist"] < 1.0) { putUiNote("Enter a distance"); return false; }
        }
        var ld = set["ld"];
        if ((ld == null || same(ld, "weighted")) && (set["w"] == null || set["w"] < 0.0)) {
            putUiNote("Enter the weight");
            return false;
        }
        var active = _state["active"];
        var exIdx = active["cursorEx"];
        var beforeLog = cloneValue(_state);
        set["done"] = true;
        set["skipped"] = false;
        active["lastLoggedEx"] = exIdx;
        active["lastLoggedId"] = set["i"];
        active["rev"] = active["rev"] + 1;
        putUiNote("");
        var hasNext = chooseNextPendingAfter(exIdx, set["i"]);
        if (!hasNext) { active["cursorId"] = ""; }
        var restSec = active["log"][exIdx]["rest"];
        if (restSec > 0) {
            active["restTotal"] = restSec;
            active["restEndsAt"] = nowSeconds() + restSec;
            active["restRev"] = active["restRev"] + 1;
            active["restWarned"] = false;
            _state["phase"] = "resting";
        } else {
            _state["phase"] = hasPendingAnywhere() ? "active" : "review";
        }
        if (!commitState(beforeLog, "Storage full - retry", "log-set")) {
            return false;
        }
        if (_state["active"]["activity"]["requested"] == true && _state["active"]["activity"]["started"] == true) {
            _recorder.addLap();
        }
        OHFeedback.vibrateShort();
        logState("set-logged");
        System.println("OH|logged-set|id=" + set["i"] + "|ex=" + _state["active"]["log"][exIdx]["n"]
            + "|r=" + set["r"].toString() + "|w=" + (set["w"] == null ? "bw" : set["w"].toString())
            + "|unit=" + active["unit"]);
        sendProgress();
        return true;
    }

    function restSkipState() {
        if (!same(_state["phase"], "resting")) { return false; }
        var active = _state["active"];
        active["restEndsAt"] = 0;
        active["restTotal"] = 0;
        active["restWarned"] = false;
        active["restRev"] = active["restRev"] + 1;
        if (!hasPendingAnywhere()) {
            _state["phase"] = "review";
        } else {
            if (currentSet() == null) { chooseAnyPending(); }
            _state["phase"] = "active";
        }
        return true;
    }

    function restAdjustState(direction, mult) {
        if (!same(_state["phase"], "resting")) { return false; }
        var active = _state["active"];
        var now = nowSeconds();
        var remaining = active["restEndsAt"] - now;
        if (remaining < 0) { remaining = 0; }
        var delta = 15 * direction * mult;
        var next = remaining + delta;
        if (next > LONG_REST_CAP) { next = LONG_REST_CAP; }
        if (next <= 0) { return restSkipState(); }
        active["restEndsAt"] = now + next;
        active["restTotal"] = next > active["restTotal"] ? next : active["restTotal"];
        active["restWarned"] = next <= 10;
        active["restRev"] = active["restRev"] + 1;
        return true;
    }

    function restSetState(sec) {
        if (!same(_state["phase"], "resting") || sec < 0) { return false; }
        var active = _state["active"];
        var now = nowSeconds();
        var next = sec.toNumber();
        if (next > LONG_REST_CAP) { next = LONG_REST_CAP; }
        if (next <= 0) { return restSkipState(); }
        active["restEndsAt"] = now + next;
        active["restTotal"] = next;
        active["restWarned"] = next <= 10;
        active["restRev"] = active["restRev"] + 1;
        return true;
    }

    function skipRest() {
        if (!same(_state["phase"], "resting")) { return false; }
        var before = cloneValue(_state);
        restSkipState();
        if (!commitState(before, "Storage full - retry", "skip-rest")) { return false; }
        logState("rest-skipped");
        sendProgress();
        return true;
    }

    function adjustRest(direction, mult) {
        if (!same(_state["phase"], "resting")) { return false; }
        var before = cloneValue(_state);
        restAdjustState(direction, mult);
        putUiNote("");
        if (!commitState(before, "Storage full - retry", "adjust-rest")) { return false; }
        logState(direction > 0 ? "rest-extended" : "rest-shortened");
        sendProgress();
        return true;
    }

    function applyTimerAction(action, sec) {
        if (!same(_state["phase"], "resting")) { return false; }
        if (same(action, "skip")) { return restSkipState(); }
        if (same(action, "extend")) { return restAdjustState(1, 1); }
        if (same(action, "shorten")) { return restAdjustState(-1, 1); }
        if (same(action, "set")) { return restSetState(sec); }
        return false;
    }

    function adjustPausedRest(action, sec) {
        var active = _state["active"];
        var current = active["pausedRest"];
        if (same(action, "extend")) { current += 15; }
        else if (same(action, "shorten")) { current -= 15; }
        else if (same(action, "set") && sec >= 0) { current = sec.toNumber(); }
        if (current < 0) { current = 0; }
        if (current > LONG_REST_CAP) { current = LONG_REST_CAP; }
        active["pausedRest"] = current;
    }

    function pauseWorkout() {
        if (!same(_state["phase"], "active") && !same(_state["phase"], "resting")) { return false; }
        var before = cloneValue(_state);
        var active = _state["active"];
        var now = nowSeconds();
        if (same(_state["phase"], "resting")) {
            var remaining = active["restEndsAt"] - now;
            if (remaining < 0) { remaining = 0; }
            active["pausedFrom"] = "resting";
            active["pausedRest"] = remaining;
            active["restEndsAt"] = 0;
        } else {
            active["pausedFrom"] = "active";
            active["pausedRest"] = 0;
        }
        active["pausedAt"] = now;
        _state["phase"] = "paused";
        active["rev"] = active["rev"] + 1;
        if (!commitState(before, "Storage full - retry", "pause")) { return false; }
        _ui = emptyUi();
        if (_recorder.isRecording()) { _recorder.pause(); }
        logState("workout-paused");
        sendProgress();
        return true;
    }

    function resumeWorkout() {
        if (!same(_state["phase"], "paused")) { return false; }
        var before = cloneValue(_state);
        var active = _state["active"];
        var now = nowSeconds();
        if (same(active["pausedFrom"], "resting") && active["pausedRest"] > 0) {
            active["restEndsAt"] = now + active["pausedRest"];
            active["restTotal"] = active["pausedRest"] > active["restTotal"] ? active["pausedRest"] : active["restTotal"];
            active["restWarned"] = active["pausedRest"] <= 10;
            _state["phase"] = "resting";
        } else {
            if (currentSet() == null) { chooseAnyPending(); }
            _state["phase"] = "active";
        }
        active["pausedAt"] = 0;
        active["pausedFrom"] = "active";
        active["pausedRest"] = 0;
        active["rev"] = active["rev"] + 1;
        if (!commitState(before, "Storage full - retry", "resume")) { return false; }
        _ui = emptyUi();
        ensureRecorderForResume();
        if (_recorder.isRecording() == false && _state["config"]["activity"] == true && active["activity"]["started"] == true) {
            // On a restarted app the previous FIT session is gone; start a new
            // segment rather than leaving the remainder unrecorded.
            if (_recorder.start(active["title"])) { active["activity"]["started"] = true; }
        }
        logState("workout-resumed");
        sendProgress();
        return true;
    }

    function enterReview() {
        if (!same(_state["phase"], "active") && !same(_state["phase"], "resting")
            && !same(_state["phase"], "paused")) { return false; }
        if (completedCount() == 0) {
            putUiNote("Log at least one set");
            logState("review-blocked-empty");
            return false;
        }
        var before = cloneValue(_state);
        var active = _state["active"];
        active["restEndsAt"] = 0;
        active["restTotal"] = 0;
        active["pausedRest"] = 0;
        active["rev"] = active["rev"] + 1;
        _state["phase"] = "review";
        if (!commitState(before, "Storage full - retry", "review")) { return false; }
        _ui = emptyUi();
        logState("review");
        sendProgress();
        return true;
    }

    function resumeLogging() {
        if (!same(_state["phase"], "review")) { return false; }
        if (!hasPendingAnywhere()) {
            putUiNote("No pending sets");
            return false;
        }
        var before = cloneValue(_state);
        var active = _state["active"];
        var prev = active["cursorEx"];
        var l = active["log"];
        for (var step = 0; step < l.size(); step++) {
            var candidate = (prev + step) % l.size();
            if (chooseFirstPendingIn(candidate)) { break; }
        }
        active["restEndsAt"] = 0;
        active["restTotal"] = 0;
        active["rev"] = active["rev"] + 1;
        _state["phase"] = "active";
        if (!commitState(before, "Storage full - retry", "resume-logging")) { return false; }
        _ui = emptyUi();
        ensureRecorderForResume();
        logState("resume-logging");
        sendProgress();
        return true;
    }

    function finishWorkout() {
        if (!same(_state["phase"], "review")) { return false; }
        if (completedCount() == 0) {
            putUiNote("Log at least one set");
            logState("finish-blocked-empty");
            return false;
        }
        var before = cloneValue(_state);
        var active = _state["active"];
        var t = nowSeconds();
        active["endedAt"] = t;
        active["finalRev"] = active["rev"] + 1;
        active["rev"] = active["finalRev"];
        active["restEndsAt"] = 0;
        active["restTotal"] = 0;
        active["pausedRest"] = 0;
        active["acked"] = false;
        active["ackedAt"] = 0;
        _state["phase"] = "finished";
        // Durable completion first: never save a FIT activity or send done if
        // the watch cannot persist its own finished state.
        if (!commitState(before, "Storage full - retry", "finish")) { return false; }
        _ui = emptyUi();
        logState("workout-finished");
        var saved = false;
        if (_state["active"]["activity"]["requested"] == true) {
            saved = _recorder.finish();
            _state["active"]["activity"]["saved"] = saved;
            if (!saveState()) {
                System.println("OH|storage|fail|activity-status");
            }
        }
        sendDone();
        return true;
    }

    function discardWorkout() {
        var active = _state["active"];
        if (active == null) { return false; }
        var before = cloneValue(_state);
        _state["active"] = null;
        _state["phase"] = "home";
        _state["selectedPid"] = choosePid();
        if (!commitState(before, "Storage full - retry", "discard")) { return false; }
        _ui = emptyUi();
        _recorder.discard();
        logState("workout-discarded");
        return true;
    }

    function newSessionWait() {
        if (!same(_state["phase"], "finished") || _state["active"] == null || _state["active"]["acked"] != true) { return false; }
        var before = cloneValue(_state);
        _state["active"] = null;
        _state["phase"] = "home";
        _state["selectedPid"] = choosePid();
        if (!commitState(before, "Storage full - retry", "new-session")) { return false; }
        _ui = emptyUi();
        logState("new-session-home");
        return true;
    }

    // ---- payloads ----------------------------------------------------------

    function wireSet(set) {
        var out = { "i" => set["i"] };
        if (set["type"] != null && set["type"].length() > 0) { out["t"] = set["type"]; }
        var mode = set["mode"] == null ? "reps" : set["mode"];
        if (!same(mode, "reps")) { out["m"] = mode; }
        var ld = set["ld"] == null ? "weighted" : set["ld"];
        if (!same(ld, "weighted")) { out["ld"] = ld; }
        if (set["w"] != null) { out["w"] = set["w"].toDouble(); }
        if (same(mode, "reps")) { out["r"] = set["r"].toNumber(); }
        else if (same(mode, "time")) { out["sec"] = set["sec"].toDouble(); }
        else { out["dist"] = set["dist"].toDouble(); }
        if (set["b"] != null && set["b"].length() > 0) { out["b"] = set["b"]; }
        if (set["band"] != null && set["band"].length() > 0) { out["band"] = set["band"]; }
        if (set["rir"] != null) { out["rir"] = set["rir"].toDouble(); }
        if (set["fail"] == true) { out["fail"] = true; }
        return out;
    }

    function completedExercisePayload() {
        var out = [];
        var l = log();
        if (!(l instanceof Array)) { return out; }
        for (var i = 0; i < l.size(); i++) {
            var ex = l[i];
            var sets = ex["sets"];
            var doneSets = [];
            for (var j = 0; j < sets.size(); j++) {
                var s = sets[j];
                if (s["done"] == true) { doneSets.add(wireSet(s)); }
            }
            if (doneSets.size() > 0) {
                out.add({ "k" => ex["k"], "n" => ex["n"], "s" => doneSets });
            }
        }
        return out;
    }

    function progressPayload() {
        var active = _state["active"];
        var phaseName = "active";
        var rest = 0;
        var total = 0;
        var rrev = active["restRev"];
        if (same(_state["phase"], "resting")) {
            phaseName = "resting";
            rest = active["restEndsAt"] - nowSeconds();
            if (rest < 0) { rest = 0; }
            total = active["restTotal"];
        } else if (same(_state["phase"], "paused")) {
            phaseName = "paused";
            rest = active["pausedRest"];
            total = active["restTotal"];
        } else if (same(_state["phase"], "review")) {
            phaseName = "review";
        }
        var cur = { "ex" => active["cursorEx"] + 1, "set" => currentSetIndex() + 1, "rest" => rest.toNumber(), "total" => total.toNumber(), "rrev" => rrev };
        var curEx = currentExercise();
        if (curEx != null) { cur["n"] = curEx["n"]; }
        var payload = {
            "v" => OHProtocol.VERSION, "t" => "progress", "wid" => active["wid"], "pid" => active["pid"],
            "rev" => active["rev"], "ts" => nowSeconds(), "unit" => active["unit"],
            "title" => active["title"], "startedAt" => active["startedAt"], "phase" => phaseName,
            "cur" => cur, "ex" => completedExercisePayload(),
            "act" => {
                "rec" => active["activity"]["requested"] == true,
                "on" => _recorder.isRecording(),
                "saved" => active["activity"]["saved"] == true
            }
        };
        if (_lastHr != null) { payload["hr"] = _lastHr; }
        return payload;
    }

    function finishedPayload() {
        var active = _state["active"];
        var payload = {
            "v" => OHProtocol.VERSION, "t" => "done", "wid" => active["wid"], "pid" => active["pid"],
            "rev" => active["finalRev"], "ts" => active["endedAt"], "unit" => active["unit"],
            "title" => active["title"], "kind" => active["kind"],
            "startedAt" => active["startedAt"], "endedAt" => active["endedAt"],
            "ex" => completedExercisePayload(),
            "skipped" => skippedCount(),
            "act" => {
                "rec" => active["activity"]["requested"] == true,
                "saved" => active["activity"]["saved"] == true
            }
        };
        var hr = hrSummary();
        if (hr != null) { payload["hr"] = hr; }
        if (active["planHash"] != null && active["planHash"].length() > 0) {
            payload["ph"] = active["planHash"];
        }
        if (active["planRev"] != null && active["planRev"] >= 1) {
            payload["pv"] = active["planRev"];
        }
        return payload;
    }

    function sendProgress() {
        var active = _state["active"];
        if (active == null) { return; }
        if (!same(_state["phase"], "active") && !same(_state["phase"], "resting")
            && !same(_state["phase"], "paused") && !same(_state["phase"], "review")) { return; }
        transmit(progressPayload(), "progress");
        logState("progress-tx");
    }

    function sendDone() {
        var active = _state["active"];
        if (active == null || !same(_state["phase"], "finished") || active["acked"] == true) { return false; }
        var now = nowSeconds();
        if (active["doneSentAt"] > 0 && now - active["doneSentAt"] < 2) { return false; }
        var payload = finishedPayload();
        var chunks = OHProtocol.buildDoneChunks(payload);
        if (chunks == null || chunks.size() == 0) {
            putUiNote("Too large - export");
            System.println("OH|done-chunk-error|sets=" + completedCount().toString());
            logState("done-chunk-error");
            return false;
        }
        active["doneSentAt"] = now;
        System.println("OH|done-payload|wid=" + payload["wid"] + "|rev=" + payload["rev"].toString()
            + "|unit=" + payload["unit"] + "|sets=" + completedCount().toString()
            + "|skipped=" + skippedCount().toString() + "|endedAt=" + payload["endedAt"].toString()
            + "|chunks=" + chunks.size().toString());
        for (var i = 0; i < chunks.size(); i++) {
            transmit(chunks[i], "done-" + (i + 1).toString() + "/" + chunks.size().toString());
        }
        logState("done-tx");
        return true;
    }

    // ---- editing / actions -------------------------------------------------

    function findLastLoggedSet() {
        var active = _state["active"];
        if (active == null) { return null; }
        if (active["lastLoggedEx"] >= 0 && active["lastLoggedId"].length() > 0) {
            var s = findSet(active["lastLoggedEx"], active["lastLoggedId"]);
            if (s != null && s["done"] == true) { return s; }
        }
        return null;
    }

    function openEdit(exIdx, id, fieldCode) {
        var set = findSet(exIdx, id);
        if (set == null) { return false; }
        var mode = set["mode"] == null ? "reps" : set["mode"];
        var fields = [];
        var ld = set["ld"] == null ? "weighted" : set["ld"];
        if (same(ld, "weighted") || set["w"] != null) { fields.add("w"); }
        if (same(mode, "reps")) { fields.add("r"); }
        else if (same(mode, "time")) { fields.add("sec"); }
        else { fields.add("dist"); }
        if (fields.size() == 0) { return false; }
        _ui["mode"] = "edit";
        _ui["editEx"] = exIdx;
        _ui["editId"] = id;
        _ui["editFields"] = fields;
        _ui["editField"] = 0;
        _ui["editW"] = set["w"] == null ? 0.0 : set["w"].toDouble();
        _ui["editR"] = set["r"];
        _ui["editSec"] = set["sec"];
        _ui["editDist"] = set["dist"];
        if (fieldCode != null) {
            for (var i = 0; i < fields.size(); i++) {
                if (same(fields[i], fieldCode)) { _ui["editField"] = i; }
            }
        }
        putUiNote("");
        logState("edit-open");
        return true;
    }

    function cancelEdit() {
        _ui["mode"] = "none";
        _ui["editFields"] = [];
        putUiNote("");
        logState("edit-cancel");
    }

    function adjustEditValue(direction, mult) {
        if (!same(_ui["mode"], "edit")) { return; }
        var fields = _ui["editFields"];
        var idx = _ui["editField"];
        if (idx < 0 || idx >= fields.size()) { return; }
        var field = fields[idx];
        if (same(field, "w")) {
            var step = weightStep() * direction * mult;
            var next = _ui["editW"] + step;
            if (next < 0.0) { next = 0.0; }
            if (next > 1500.0) { next = 1500.0; }
            var scale = same(currentPlanUnit(), "lb") ? 10 : 100;
            _ui["editW"] = Math.round(next * scale).toDouble() / scale.toDouble();
        } else if (same(field, "r")) {
            var reps = _ui["editR"] + direction * mult;
            if (reps < 1) { reps = 1; }
            if (reps > 100) { reps = 100; }
            _ui["editR"] = reps;
        } else if (same(field, "sec")) {
            var sec = _ui["editSec"] + 5.0 * direction * mult;
            if (sec < 1.0) { sec = 1.0; }
            if (sec > 86400.0) { sec = 86400.0; }
            _ui["editSec"] = sec;
        } else {
            var dist = _ui["editDist"] + 5.0 * direction * mult;
            if (dist < 1.0) { dist = 1.0; }
            if (dist > 100000.0) { dist = 100000.0; }
            _ui["editDist"] = dist;
        }
    }

    function commitEdit() {
        var active = _state["active"];
        if (active == null) { cancelEdit(); return false; }
        var exIdx = _ui["editEx"];
        var id = _ui["editId"];
        var set = findSet(exIdx, id);
        if (set == null) { cancelEdit(); return false; }
        var before = cloneValue(_state);
        var fields = _ui["editFields"];
        var changed = false;
        for (var i = 0; i < fields.size(); i++) {
            var field = fields[i];
            if (same(field, "w")) {
                var nw = _ui["editW"];
                if (set["w"] == null || nw != set["w"].toDouble()) { set["w"] = nw; changed = true; }
            } else if (same(field, "r")) {
                var nr = _ui["editR"];
                if (nr != set["r"]) { set["r"] = nr; changed = true; }
            } else if (same(field, "sec")) {
                var ns = _ui["editSec"];
                if (set["sec"] == null || ns != set["sec"].toDouble()) { set["sec"] = ns; changed = true; }
            } else if (same(field, "dist")) {
                var nd = _ui["editDist"];
                if (set["dist"] == null || nd != set["dist"].toDouble()) { set["dist"] = nd; changed = true; }
            }
        }
        var wasDone = set["done"] == true;
        if (!changed) {
            _ui["mode"] = "none";
            _ui["editFields"] = [];
            putUiNote("");
            logState("edit-unchanged");
            return false;
        }
        active["rev"] = active["rev"] + 1;
        if (!commitState(before, "Storage full - retry", "edit")) { return false; }
        _ui["mode"] = "none";
        _ui["editFields"] = [];
        putUiNote("");
        logState(wasDone ? "set-corrected" : "edit-saved");
        sendProgress();
        return true;
    }

    function openLoggedList() {
        var entries = [];
        var active = _state["active"];
        if (active != null && active["log"] instanceof Array) {
            var l = active["log"];
            for (var i = 0; i < l.size(); i++) {
                var sets = l[i]["sets"];
                for (var j = 0; j < sets.size(); j++) {
                    if (sets[j]["done"] == true) {
                        entries.add({ "ex" => i, "id" => sets[j]["i"], "ordinal" => j + 1 });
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
        var focus = entries.size() - 1;
        if (active != null) {
            for (var k = 0; k < entries.size(); k++) {
                if (entries[k]["ex"] == active["lastLoggedEx"] && same(entries[k]["id"], active["lastLoggedId"])) {
                    focus = k;
                }
            }
        }
        _ui["logged"] = entries;
        _ui["loggedIndex"] = focus;
        _ui["loggedScroll"] = focus >= 5 ? focus - 4 : 0;
        _ui["mode"] = "logged";
        putUiNote("");
        logState("logged-open");
        return true;
    }

    function openRirPicker() {
        var active = _state["active"];
        if (active == null) { return false; }
        var exIdx = -1;
        var id = "";
        var set = findLastLoggedSet();
        if (set != null) {
            exIdx = active["lastLoggedEx"];
            id = active["lastLoggedId"];
        } else {
            set = currentSet();
            if (set != null && set["done"] == true) {
                exIdx = active["cursorEx"];
                id = set["i"];
            }
        }
        if (set == null || set["done"] != true) {
            putUiNote("Log a set first");
            return false;
        }
        var rir = set["rir"];
        var idx = 0;
        if (rir != null) {
            for (var i = 1; i < RIR_VALUES.size(); i++) {
                if (RIR_VALUES[i] != null) {
                    var diff = rir.toDouble() - RIR_VALUES[i].toDouble();
                    if (diff < 0.0) { diff = -diff; }
                    if (diff < 0.01) { idx = i; }
                }
            }
        }
        _ui["rirTargetEx"] = exIdx;
        _ui["rirTargetId"] = id;
        _ui["rirIndex"] = idx;
        _ui["rirScroll"] = 0;
        _ui["rirReturn"] = _ui["mode"];
        _ui["mode"] = "rir";
        putUiNote("");
        logState("rir-open");
        return true;
    }

    function commitRir() {
        var active = _state["active"];
        if (active == null) { return false; }
        var set = findSet(_ui["rirTargetEx"], _ui["rirTargetId"]);
        if (set == null || set["done"] != true) { _ui["mode"] = "none"; return false; }
        var idx = _ui["rirIndex"];
        if (idx < 0 || idx >= RIR_VALUES.size()) { _ui["mode"] = "none"; return false; }
        var value = RIR_VALUES[idx];
        var before = cloneValue(_state);
        set["rir"] = value;
        active["rev"] = active["rev"] + 1;
        var exIdx = _ui["rirTargetEx"];
        var id = _ui["rirTargetId"];
        if (!commitState(before, "Storage full - retry", "rir")) { return false; }
        _ui["mode"] = "none";
        putUiNote("");
        logState("set-rated");
        System.println("OH|rated-set|id=" + id + "|ex=" + active["log"][exIdx]["n"] + "|rir=" + (value == null ? "unrated" : value.toString()));
        sendProgress();
        return true;
    }

    function applyWeightDelta(delta) {
        if (!same(_state["phase"], "active")) { return false; }
        var set = currentSet();
        if (set == null || set["done"] == true || set["skipped"] == true) { return false; }
        var ld = set["ld"] == null ? "weighted" : set["ld"];
        if (!same(ld, "weighted") && same(ld, "bodyweight")) { putUiNote("Bodyweight set"); return false; }
        var base = set["w"] == null ? 0.0 : set["w"].toDouble();
        var step = weightStep();
        var scale = same(currentPlanUnit(), "lb") ? 10 : 100;
        var changed = false;
        var deltaNum = delta.toNumber();
        var count = deltaNum < 0 ? -deltaNum : deltaNum;
        var dir = deltaNum >= 0 ? 1 : -1;
        for (var i = 0; i < count; i++) {
            var next = base + dir * step;
            if (next < 0.0) { next = 0.0; }
            if (next > 1500.0) { next = 1500.0; }
            next = Math.round(next * scale).toDouble() / scale.toDouble();
            if (next != base) { base = next; changed = true; } else { break; }
        }
        if (!changed) { return false; }
        var oldW = set["w"];
        var oldRev = _state["active"]["rev"];
        set["w"] = base;
        _state["active"]["rev"] = oldRev + 1;
        if (!saveState()) {
            set["w"] = oldW;
            _state["active"]["rev"] = oldRev;
            putUiNote("Storage full - retry");
            System.println("OH|storage|fail|weight");
            return false;
        }
        putUiNote("");
        logState(delta >= 0 ? "weight-up" : "weight-down");
        sendProgress();
        return true;
    }

    function addSet() {
        if (!same(_state["phase"], "active")) { return false; }
        var active = _state["active"];
        var l = active["log"];
        if (!(l instanceof Array) || l.size() == 0) { return false; }
        var exIdx = active["cursorEx"];
        if (exIdx < 0 || exIdx >= l.size()) { exIdx = 0; }
        var ex = l[exIdx];
        var sets = ex["sets"];
        if (totalSetCount() >= OHProtocol.MAX_RESULT_SETS) {
            putUiNote("Set limit reached");
            return false;
        }
        if (sets.size() >= OHProtocol.MAX_SETS_PER_EXERCISE) {
            putUiNote("Exercise set limit");
            return false;
        }
        var before = cloneValue(_state);
        var base = currentSet();
        if (base == null && sets.size() > 0) { base = sets[sets.size() - 1]; }
        var idNum = active["nextSetId"] + 1;
        active["nextSetId"] = idNum;
        var newSet = {
            "i" => "a" + idNum.toString(), "r" => 8, "w" => 0.0, "pr" => 8, "pw" => 0.0,
            "type" => "", "mode" => "reps", "sec" => 30.0, "dist" => 10.0,
            "ld" => "weighted", "b" => "", "band" => "", "rir" => null, "fail" => false,
            "done" => false, "skipped" => false, "planned" => false, "tl" => ""
        };
        if (base != null) {
            newSet["mode"] = base["mode"];
            newSet["r"] = base["r"];
            newSet["pr"] = base["pr"];
            newSet["w"] = base["w"];
            newSet["pw"] = base["pw"];
            newSet["type"] = base["type"];
            newSet["sec"] = base["sec"];
            newSet["dist"] = base["dist"];
            newSet["ld"] = base["ld"];
            newSet["b"] = base["b"];
            newSet["band"] = base["band"];
            newSet["tl"] = "";
        }
        sets.add(newSet);
        if (ex.hasKey("rest") && ex["rest"] <= 0) { ex["rest"] = 90; }
        active["cursorEx"] = exIdx;
        active["cursorId"] = newSet["i"];
        active["rev"] = active["rev"] + 1;
        if (!commitState(before, "Storage full - retry", "add-set")) { return false; }
        putUiNote("");
        logState("set-added");
        sendProgress();
        return true;
    }

    function skipCurrentSet() {
        if (!same(_state["phase"], "active")) { return false; }
        var set = currentSet();
        if (set == null || set["done"] == true || set["skipped"] == true) { return false; }
        var before = cloneValue(_state);
        var active = _state["active"];
        var exIdx = active["cursorEx"];
        set["skipped"] = true;
        active["lastSkip"] = [{ "ex" => exIdx, "id" => set["i"] }];
        active["rev"] = active["rev"] + 1;
        putUiNoteTone("Set skipped", "info");
        if (!chooseNextPendingAfter(exIdx, set["i"])) {
            active["cursorId"] = "";
            _state["phase"] = completedCount() > 0 ? "review" : "active";
        }
        if (!commitState(before, "Storage full - retry", "skip-set")) { return false; }
        logState("set-skipped");
        sendProgress();
        return true;
    }

    function skipExercise() {
        if (!same(_state["phase"], "active")) { return false; }
        var active = _state["active"];
        var l = active["log"];
        var exIdx = active["cursorEx"];
        if (!(l instanceof Array) || exIdx < 0 || exIdx >= l.size()) { return false; }
        var sets = l[exIdx]["sets"];
        var changed = false;
        for (var i = 0; i < sets.size(); i++) {
            if (isPendingSet(sets[i])) { changed = true; break; }
        }
        if (!changed) { putUiNote("Nothing pending"); return false; }
        var before = cloneValue(_state);
        var skippedIds = [];
        for (var k = 0; k < sets.size(); k++) {
            if (isPendingSet(sets[k])) {
                sets[k]["skipped"] = true;
                skippedIds.add({ "ex" => exIdx, "id" => sets[k]["i"] });
            }
        }
        active["lastSkip"] = skippedIds;
        active["rev"] = active["rev"] + 1;
        putUiNoteTone("Exercise skipped", "info");
        if (!chooseNextPendingAfter(exIdx, "")) {
            active["cursorId"] = "";
            _state["phase"] = completedCount() > 0 ? "review" : "active";
        }
        if (!commitState(before, "Storage full - retry", "skip-exercise")) { return false; }
        logState("exercise-skipped");
        sendProgress();
        return true;
    }

    function moveExercise(direction) {
        if (!same(_state["phase"], "active") || !(log() instanceof Array)) { return false; }
        var active = _state["active"];
        var l = active["log"];
        var count = l.size();
        if (count <= 1) { return false; }
        var before = cloneValue(_state);
        var start = active["cursorEx"];
        for (var step = 1; step <= count; step++) {
            var candidate = (start + step * direction + count * 10) % count;
            if (chooseFirstPendingIn(candidate)) {
                active["rev"] = active["rev"] + 1;
                if (!commitState(before, "Storage full - retry", "move-exercise")) { return false; }
                putUiNote("");
                logState("exercise-moved");
                sendProgress();
                return true;
            }
        }
        putUiNote("No other pending");
        return false;
    }

    function setTypeOptions() {
        return [
            { "label" => "Normal", "wire" => "", "hint" => "Standard working set" },
            { "label" => "Warm-up", "wire" => "W", "hint" => "Excluded from history volume" },
            { "label" => "Drop set", "wire" => "D", "hint" => "Reduced-load follow-on set" },
            { "label" => "Failure", "wire" => "F", "hint" => "Taken to technical failure" }
        ];
    }

    function openSetTypePicker() {
        if (!same(_state["phase"], "active")) { return false; }
        var set = currentSet();
        if (set == null || set["done"] == true || set["skipped"] == true) {
            putUiNote("No pending set");
            return false;
        }
        var options = setTypeOptions();
        var current = set["type"] == null ? "" : set["type"];
        var index = 0;
        for (var i = 0; i < options.size(); i++) {
            if (same(options[i]["wire"], current)) { index = i; }
        }
        _ui["setTypeIndex"] = index;
        _ui["mode"] = "settype";
        putUiNote("");
        logState("set-type-open");
        return true;
    }

    function commitSetType() {
        if (!same(_state["phase"], "active")) { return false; }
        var set = currentSet();
        if (set == null || set["done"] == true || set["skipped"] == true) { _ui["mode"] = "none"; return false; }
        var options = setTypeOptions();
        var idx = _ui["setTypeIndex"];
        if (idx < 0 || idx >= options.size()) { _ui["mode"] = "none"; return false; }
        var before = cloneValue(_state);
        set["type"] = options[idx]["wire"];
        _state["active"]["rev"] = _state["active"]["rev"] + 1;
        if (!commitState(before, "Storage full - retry", "set-type")) { return false; }
        _ui["mode"] = "none";
        putUiNote("");
        logState("set-type-changed");
        sendProgress();
        return true;
    }

    function undoLastLoggedSet() {
        if (!same(_state["phase"], "active") && !same(_state["phase"], "resting")
            && !same(_state["phase"], "review")) { return false; }
        var active = _state["active"];
        var set = findLastLoggedSet();
        if (set == null) { putUiNote("No logged set to undo"); return false; }
        var exIdx = active["lastLoggedEx"];
        var id = active["lastLoggedId"];
        var before = cloneValue(_state);
        set["done"] = false;
        set["skipped"] = false;
        set["rir"] = null;
        set["fail"] = false;
        active["lastLoggedEx"] = -1;
        active["lastLoggedId"] = "";
        active["cursorEx"] = exIdx;
        active["cursorId"] = id;
        active["restEndsAt"] = 0;
        active["restTotal"] = 0;
        active["restWarned"] = false;
        if (same(_state["phase"], "resting")) {
            active["restRev"] = active["restRev"] + 1;
        }
        _state["phase"] = "active";
        active["rev"] = active["rev"] + 1;
        if (!commitState(before, "Storage full - retry", "undo-set")) { return false; }
        putUiNoteTone("Last set undone", "ok");
        logState("set-undone");
        sendProgress();
        return true;
    }

    function restoreSkippedSets() {
        var active = _state["active"];
        if (active == null) { return false; }
        var l = active["log"];
        if (!(l instanceof Array)) { return false; }
        var targets = [];
        var lastSkip = active["lastSkip"];
        if (lastSkip instanceof Array) {
            for (var i = 0; i < lastSkip.size(); i++) {
                var entry = lastSkip[i];
                var s = findSet(entry["ex"], entry["id"]);
                if (s != null && s["skipped"] == true) { targets.add(entry); }
            }
        }
        if (targets.size() == 0) {
            for (var e = l.size() - 1; e >= 0 && targets.size() == 0; e--) {
                var sets = l[e]["sets"];
                for (var j = sets.size() - 1; j >= 0; j--) {
                    if (sets[j]["skipped"] == true) {
                        targets.add({ "ex" => e, "id" => sets[j]["i"] });
                        break;
                    }
                }
            }
        }
        if (targets.size() == 0) { putUiNote("No skipped set"); return false; }
        var before = cloneValue(_state);
        for (var t = 0; t < targets.size(); t++) {
            var target = findSet(targets[t]["ex"], targets[t]["id"]);
            if (target != null && target["skipped"] == true) {
                target["skipped"] = false;
                target["done"] = false;
            }
        }
        var first = targets[0];
        active["cursorEx"] = first["ex"];
        active["cursorId"] = first["id"];
        active["lastSkip"] = [];
        active["restEndsAt"] = 0;
        active["restTotal"] = 0;
        active["restWarned"] = false;
        if (!same(_state["phase"], "active")) {
            if (same(_state["phase"], "resting")) { active["restRev"] = active["restRev"] + 1; }
            _state["phase"] = "active";
        }
        active["rev"] = active["rev"] + 1;
        if (!commitState(before, "Storage full - retry", "restore-skip")) { return false; }
        putUiNoteTone("Skipped set restored", "ok");
        logState("skip-restored");
        sendProgress();
        return true;
    }

    function toggleFailure() {
        var phaseNow = _state["phase"];
        if (!same(phaseNow, "active") && !same(phaseNow, "resting") && !same(phaseNow, "review")) { return false; }
        var set = findLastLoggedSet();
        if (set == null) {
            var cur = currentSet();
            if (cur != null && cur["done"] == true) { set = cur; }
        }
        if (set == null || set["done"] != true) { putUiNote("Log a set first"); return false; }
        var before = cloneValue(_state);
        set["fail"] = set["fail"] != true;
        _state["active"]["rev"] = _state["active"]["rev"] + 1;
        if (!commitState(before, "Storage full - retry", "failure")) { return false; }
        putUiNoteTone(set["fail"] == true ? "Set marked failure" : "Set failure cleared", "info");
        logState("failure-toggled");
        sendProgress();
        return true;
    }

    // ---- exercise picker / overview ---------------------------------------

    function openPicker(forWhat) {
        var items = _state["cache"]["exercises"];
        if (!(items instanceof Array) || items.size() == 0) {
            putUiNote("No cached exercises");
            return false;
        }
        _ui["pickerFor"] = forWhat;
        _ui["pickerReturn"] = _ui["mode"];
        _ui["pickerIndex"] = 0;
        _ui["pickerScroll"] = 0;
        _ui["mode"] = "picker";
        putUiNote("");
        logState("picker-open-" + forWhat);
        return true;
    }

    function defaultPlanFromExercise(item, wid) {
        var name = item["n"];
        var mode = item.hasKey("m") ? item["m"] : "reps";
        var ld = item.hasKey("ld") ? item["ld"] : "weighted";
        var basis = item.hasKey("b") ? item["b"] : "";
        var sets = [];
        for (var i = 0; i < 3; i++) {
            var s = { "i" => "e0s" + i.toString(), "ld" => ld };
            if (!same(mode, "reps")) { s["m"] = mode; }
            if (same(mode, "reps")) { s["r"] = 8; }
            else if (same(mode, "time")) { s["sec"] = 30.0; }
            else { s["dist"] = 10.0; }
            if (same(ld, "weighted")) { s["w"] = 0.0; }
            if (basis.length() > 0) { s["b"] = basis; }
            sets.add(s);
        }
        var ex = { "k" => name, "n" => name, "rest" => 90, "s" => sets };
        return {
            "v" => 2, "t" => "plan", "pid" => "unplanned:" + wid, "rev" => 1, "ts" => nowSeconds(),
            "unit" => _state["config"]["unit"], "title" => "Unplanned", "kind" => "unplanned", "ex" => [ex]
        };
    }

    function pickerChoose() {
        var items = _state["cache"]["exercises"];
        var idx = _ui["pickerIndex"];
        if (!(items instanceof Array) || idx < 0 || idx >= items.size()) { return; }
        var item = items[idx];
        var forWhat = _ui["pickerFor"];
        _ui["mode"] = "none";
        if (same(forWhat, "unplanned")) {
            _state["phase"] = "home";
            _state["selectedPid"] = "";
            _state["seenGuide"] = true;
            var wid = nextWid();
            var plan = defaultPlanFromExercise(item, wid);
            startWorkoutFromPlan(plan, wid);
            return;
        }
        if (!same(_state["phase"], "active")) { return; }
        var active = _state["active"];
        if (same(forWhat, "add")) {
            addExerciseFromCache(item);
        } else if (same(forWhat, "replace")) {
            substituteCurrentExercise(item);
        }
    }

    function addExerciseFromCache(item) {
        var active = _state["active"];
        var l = active["log"];
        var name = item["n"];
        for (var i = 0; i < l.size(); i++) {
            if (same(l[i]["k"], name)) {
                var beforeExisting = cloneValue(_state);
                if (chooseFirstPendingIn(i)) {
                    active["rev"] = active["rev"] + 1;
                    if (!commitState(beforeExisting, "Storage full - retry", "exercise-existing")) { return; }
                    logState("exercise-existing");
                    sendProgress();
                } else { putUiNote("Exercise already done"); }
                return;
            }
        }
        if (l.size() >= OHProtocol.MAX_RESULT_EXERCISES) {
            putUiNote("Exercise limit reached");
            return;
        }
        if (totalSetCount() + 3 > OHProtocol.MAX_RESULT_SETS) {
            putUiNote("Set limit reached");
            return;
        }
        var beforeAddEx = cloneValue(_state);
        var mode = item.hasKey("m") ? item["m"] : "reps";
        var ld = item.hasKey("ld") ? item["ld"] : "weighted";
        var basis = item.hasKey("b") ? item["b"] : "";
        var sets = [];
        var firstSetId = "";
        for (var j = 0; j < 3; j++) {
            var idNum = active["nextSetId"] + 1;
            active["nextSetId"] = idNum;
            var newId = "a" + idNum.toString();
            if (j == 0) { firstSetId = newId; }
            var s = {
                "i" => newId, "r" => 8, "w" => null, "pr" => 8, "pw" => null,
                "type" => "", "mode" => mode, "sec" => 30.0, "dist" => 10.0,
                "ld" => ld, "b" => basis, "band" => "", "rir" => null, "fail" => false,
                "done" => false, "skipped" => false, "planned" => false, "tl" => ""
            };
            if (same(mode, "reps")) { s["r"] = 8; s["pr"] = 8; }
            else if (same(mode, "time")) { s["sec"] = 30.0; s["pr"] = 30.0; }
            else { s["dist"] = 10.0; s["pr"] = 10.0; }
            if (same(ld, "weighted")) { s["w"] = 0.0; s["pw"] = 0.0; }
            sets.add(s);
        }
        var ex = { "k" => name, "n" => name, "rest" => 90, "sets" => sets };
        l.add(ex);
        active["cursorEx"] = l.size() - 1;
        active["cursorId"] = firstSetId;
        active["rev"] = active["rev"] + 1;
        if (!commitState(beforeAddEx, "Storage full - retry", "add-exercise")) { return; }
        putUiNote("");
        logState("exercise-added");
        sendProgress();
    }

    function substituteCurrentExercise(item) {
        var active = _state["active"];
        var l = active["log"];
        var exIdx = active["cursorEx"];
        if (!(l instanceof Array) || exIdx < 0 || exIdx >= l.size()) { return; }
        var ex = l[exIdx];
        var sets = ex["sets"];
        for (var i = 0; i < sets.size(); i++) {
            if (sets[i]["done"] == true) {
                putUiNote("Has logged sets");
                return;
            }
        }
        var name = item["n"];
        for (var d = 0; d < l.size(); d++) {
            if (d != exIdx && same(l[d]["k"], name)) {
                putUiNote("Already in workout");
                return;
            }
        }
        var beforeSub = cloneValue(_state);
        var firstSubId = "";
        if (sets.size() > 0) { firstSubId = sets[0]["i"]; }
        ex["k"] = name;
        ex["n"] = name;
        var ld = item.hasKey("ld") ? item["ld"] : "weighted";
        var mode = item.hasKey("m") ? item["m"] : "reps";
        var basis = item.hasKey("b") ? item["b"] : "";
        for (var j = 0; j < sets.size(); j++) {
            sets[j]["ld"] = ld;
            sets[j]["mode"] = mode;
            sets[j]["b"] = basis;
            sets[j]["tl"] = "";
            if (same(ld, "bodyweight")) { sets[j]["w"] = null; sets[j]["pw"] = null; }
            else if (sets[j]["w"] == null) { sets[j]["w"] = 0.0; sets[j]["pw"] = 0.0; }
            if (same(mode, "reps") && sets[j]["r"] == null) { sets[j]["r"] = 8; sets[j]["pr"] = 8; }
            if (same(mode, "time") && sets[j]["sec"] == null) { sets[j]["sec"] = 30.0; sets[j]["pr"] = 30.0; }
            if (same(mode, "distance") && sets[j]["dist"] == null) { sets[j]["dist"] = 10.0; sets[j]["pr"] = 10.0; }
        }
        active["cursorId"] = firstSubId;
        active["rev"] = active["rev"] + 1;
        if (!commitState(beforeSub, "Storage full - retry", "substitute")) { return; }
        putUiNote("");
        logState("exercise-substituted");
        sendProgress();
    }

    function openOverview() {
        if (!same(_state["phase"], "active") && !same(_state["phase"], "resting")
            && !same(_state["phase"], "paused") && !same(_state["phase"], "review")) { return false; }
        var active = _state["active"];
        _ui["overviewIndex"] = active["cursorEx"];
        _ui["overviewScroll"] = active["cursorEx"] >= 4 ? active["cursorEx"] - 3 : 0;
        _ui["mode"] = "overview";
        putUiNote("");
        logState("overview-open");
        return true;
    }

    function overviewJump() {
        var active = _state["active"];
        var idx = _ui["overviewIndex"];
        var l = active["log"];
        if (!(l instanceof Array) || idx < 0 || idx >= l.size()) { return; }
        if (!chooseFirstPendingIn(idx)) {
            putUiNote("No pending sets");
            return;
        }
        var before = cloneValue(_state);
        _ui["mode"] = "none";
        if (same(_state["phase"], "resting")) {
            // Keep the rest deadline running; the chosen exercise becomes the
            // next active target when rest ends (or when SELECT skips rest).
            if (!commitState(before, "Storage full - retry", "overview-jump")) { return; }
            logState("overview-target-while-resting");
            sendProgress();
        } else if (same(_state["phase"], "paused") || same(_state["phase"], "review")) {
            _state["phase"] = "active";
            active["pausedRest"] = 0;
            if (!commitState(before, "Storage full - retry", "overview-resume")) { return; }
            ensureRecorderForResume();
            logState("resumed-from-overview");
            sendProgress();
        } else {
            active["rev"] = active["rev"] + 1;
            if (!commitState(before, "Storage full - retry", "overview-jump")) { return; }
            logState("exercise-jumped");
            sendProgress();
        }
    }

    // ---- menu and input ----------------------------------------------------

    function activeMenuItems() {
        var items = [];
        var phaseNow = _state["phase"];
        var last = findLastLoggedSet();
        if (same(phaseNow, "active")) {
            var set = currentSet();
            if (set != null) {
                var mode = set["mode"] == null ? "reps" : set["mode"];
                var ld = set["ld"] == null ? "weighted" : set["ld"];
                if (same(mode, "reps")) { items.add({ "id" => "edit_reps", "label" => "Edit reps" }); }
                else if (same(mode, "time")) { items.add({ "id" => "edit_sec", "label" => "Edit duration" }); }
                else { items.add({ "id" => "edit_dist", "label" => "Edit distance" }); }
                if (same(ld, "weighted") || set["w"] != null) { items.add({ "id" => "edit_weight", "label" => "Edit weight" }); }
            }
            if (last != null) {
                items.add({ "id" => "rate_last", "label" => "Rate last set (RIR)" });
                items.add({ "id" => "undo_set", "label" => "Undo last set" });
            }
            items.add({ "id" => "next_ex", "label" => "Next exercise" });
            items.add({ "id" => "add_set", "label" => "Add set" });
            if (set != null) { items.add({ "id" => "set_type", "label" => "Set type" }); }
            items.add({ "id" => "review", "label" => "Finish & review" });
            items.add({ "id" => "overview", "label" => "Exercise overview" });
            if (set != null) {
                items.add({ "id" => "skip_set", "label" => "Skip set" });
                items.add({ "id" => "skip_exercise", "label" => "Skip exercise" });
            }
            if (skippedCount() > 0) { items.add({ "id" => "restore_skip", "label" => "Restore skipped set" }); }
            items.add({ "id" => "add_exercise", "label" => "Add exercise" });
            if (set != null) { items.add({ "id" => "replace_exercise", "label" => "Substitute exercise" }); }
            if (last != null) {
                items.add({ "id" => "failure", "label" => last["fail"] == true ? "Clear set failure" : "Mark set failure" });
            }
            items.add({ "id" => "prev_ex", "label" => "Previous exercise" });
            items.add({ "id" => "pause", "label" => "Pause workout" });
            items.add({ "id" => "discard", "label" => "Discard workout" });
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        } else if (same(phaseNow, "resting")) {
            if (last != null) {
                items.add({ "id" => "rate_last", "label" => "Rate set (RIR)" });
                items.add({ "id" => "correct", "label" => "Correct logged set" });
                items.add({ "id" => "undo_set", "label" => "Undo last set" });
                items.add({ "id" => "failure", "label" => last["fail"] == true ? "Clear set failure" : "Mark set failure" });
            }
            items.add({ "id" => "rest_extend", "label" => "Rest +15s" });
            items.add({ "id" => "rest_shorten", "label" => "Rest -15s" });
            items.add({ "id" => "add_set", "label" => "Add set (next)" });
            items.add({ "id" => "overview", "label" => "Exercise overview" });
            items.add({ "id" => "review", "label" => "Finish & review" });
            items.add({ "id" => "pause", "label" => "Pause workout" });
            if (skippedCount() > 0) { items.add({ "id" => "restore_skip", "label" => "Restore skipped set" }); }
            items.add({ "id" => "discard", "label" => "Discard workout" });
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        } else if (same(phaseNow, "paused")) {
            items.add({ "id" => "resume", "label" => "Resume workout" });
            items.add({ "id" => "overview", "label" => "Exercise overview" });
            items.add({ "id" => "review", "label" => "Finish & review" });
            items.add({ "id" => "discard", "label" => "Discard workout" });
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        } else if (same(phaseNow, "review")) {
            items.add({ "id" => "finish", "label" => "Finish & save" });
            if (hasPendingAnywhere()) { items.add({ "id" => "resume", "label" => "Back to workout" }); }
            items.add({ "id" => "overview", "label" => "Exercise overview" });
            items.add({ "id" => "correct", "label" => "Correct logged set" });
            if (last != null) { items.add({ "id" => "undo_set", "label" => "Undo last set" }); }
            if (skippedCount() > 0) { items.add({ "id" => "restore_skip", "label" => "Restore skipped set" }); }
            items.add({ "id" => "discard", "label" => "Discard workout" });
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        } else if (same(phaseNow, "finished")) {
            if (_state["active"]["acked"] != true) { items.add({ "id" => "retry", "label" => "Retry sync" }); }
            else { items.add({ "id" => "new_session", "label" => "New workout" }); }
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        } else if (same(phaseNow, "ready")) {
            items.add({ "id" => "start", "label" => "Start workout" });
            items.add({ "id" => "home", "label" => "Back to plans" });
            items.add({ "id" => "settings", "label" => "Watch settings" });
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        } else if (same(phaseNow, "home")) {
            items.add({ "id" => "unplanned", "label" => "Start unplanned" });
            items.add({ "id" => "hello", "label" => "Sync with phone" });
            items.add({ "id" => "settings", "label" => "Watch settings" });
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        } else if (same(phaseNow, "welcome")) {
            items.add({ "id" => "welcome_ok", "label" => "Get started" });
            items.add({ "id" => "settings", "label" => "Watch settings" });
            items.add({ "id" => "exit", "label" => "Exit to watch" });
        }
        return items;
    }

    function menuItems() { return activeMenuItems(); }

    function settingsItems() {
        var cfg = _state["config"];
        return [
            { "id" => "sync", "label" => "Phone sync", "value" => _state["lastPhoneAt"] > 0 ? "Linked" : "Offline" },
            { "id" => "unit", "label" => "Weight unit", "value" => same(cfg["unit"], "lb") ? "lb" : "kg" },
            { "id" => "restVib", "label" => "Rest vibration", "value" => cfg["restVib"] == true ? "On" : "Off" },
            { "id" => "restWarn", "label" => "Rest warning", "value" => cfg["restWarn"] == true ? "On" : "Off" },
            { "id" => "hr", "label" => "Show heart rate", "value" => cfg["hr"] == true ? "On" : "Off" },
            { "id" => "activity", "label" => "Record activity", "value" => cfg["activity"] == true ? "On" : "Off" }
        ];
    }

    function openSettings() {
        _ui["mode"] = "settings";
        _ui["settingsIndex"] = 0;
        putUiNote("");
        logState("settings-open");
    }

    function selectSettingsItem() {
        var items = settingsItems();
        var idx = _ui["settingsIndex"];
        if (idx < 0 || idx >= items.size()) { return; }
        var item = items[idx];
        if (same(item["id"], "sync")) {
            sendHello();
            if (same(_state["phase"], "finished") && _state["active"] != null && _state["active"]["acked"] != true) { sendDone(); }
            putUiNoteTone("Sync requested", "info");
        } else {
            putUiNoteTone("Change in phone app", "info");
        }
    }

    function openMenu() {
        _ui["mode"] = "menu";
        _ui["menuIndex"] = 0;
        _ui["menuScroll"] = 0;
        putUiNote("");
        logState("menu-open");
    }

    function closeOverlay() {
        _ui["mode"] = "none";
        _ui["menuIndex"] = 0;
        _ui["menuScroll"] = 0;
        putUiNote("");
    }

    function executeMenuItem(id) {
        if (same(id, "exit")) {
            saveState();
            System.exit();
            return;
        }
        if (same(id, "discard")) {
            _ui["mode"] = "confirm_discard";
            return;
        }
        closeOverlay();
        if (same(id, "edit_reps")) { if (currentSet() != null) { openEdit(_state["active"]["cursorEx"], _state["active"]["cursorId"], "r"); } return; }
        if (same(id, "edit_weight")) { if (currentSet() != null) { openEdit(_state["active"]["cursorEx"], _state["active"]["cursorId"], "w"); } return; }
        if (same(id, "edit_sec")) { if (currentSet() != null) { openEdit(_state["active"]["cursorEx"], _state["active"]["cursorId"], "sec"); } return; }
        if (same(id, "edit_dist")) { if (currentSet() != null) { openEdit(_state["active"]["cursorEx"], _state["active"]["cursorId"], "dist"); } return; }
        if (same(id, "rate_last")) { openRirPicker(); return; }
        if (same(id, "overview")) { openOverview(); return; }
        if (same(id, "correct")) { openLoggedList(); return; }
        if (same(id, "set_type")) { openSetTypePicker(); return; }
        if (same(id, "undo_set")) { undoLastLoggedSet(); return; }
        if (same(id, "restore_skip")) { restoreSkippedSets(); return; }
        if (same(id, "failure")) { toggleFailure(); return; }
        if (same(id, "prev_ex")) { moveExercise(-1); return; }
        if (same(id, "next_ex")) { moveExercise(1); return; }
        if (same(id, "add_set")) {
            if (same(_state["phase"], "resting")) {
                if (!skipRest()) { return; }
            }
            addSet();
            return;
        }
        if (same(id, "skip_set")) { skipCurrentSet(); return; }
        if (same(id, "skip_exercise")) { skipExercise(); return; }
        if (same(id, "add_exercise")) { openPicker("add"); return; }
        if (same(id, "replace_exercise")) { openPicker("replace"); return; }
        if (same(id, "pause")) { pauseWorkout(); return; }
        if (same(id, "resume")) {
            if (same(_state["phase"], "review")) { resumeLogging(); } else { resumeWorkout(); }
            return;
        }
        if (same(id, "resume_log")) { resumeLogging(); return; }
        if (same(id, "review")) { enterReview(); return; }
        if (same(id, "finish")) { finishWorkout(); return; }
        if (same(id, "retry")) { sendDone(); return; }
        if (same(id, "new_session")) { newSessionWait(); return; }
        if (same(id, "start")) { startWorkoutFromPlan(cachePlan(choosePid()), null); return; }
        if (same(id, "home")) {
            var beforeHome = cloneValue(_state);
            _state["phase"] = "home"; _state["selectedPid"] = choosePid();
            if (!commitState(beforeHome, "Storage full - retry", "menu-home")) { return; }
            _ui["readyPage"] = 0;
            _ui["menuIndex"] = 0;
            return;
        }
        if (same(id, "unplanned")) { openPicker("unplanned"); return; }
        if (same(id, "hello")) { sendHello(); putUiNoteTone("Sync requested", "info"); return; }
        if (same(id, "settings")) { openSettings(); return; }
        if (same(id, "rest_extend")) { adjustRest(1, 1); return; }
        if (same(id, "rest_shorten")) { adjustRest(-1, 1); return; }
        if (same(id, "welcome_ok")) {
            var beforeWelcome = cloneValue(_state);
            _state["seenGuide"] = true; _state["phase"] = "home";
            if (!commitState(beforeWelcome, "Storage full - retry", "welcome-ok")) { return; }
            _ui["readyPage"] = 0;
            _ui["menuIndex"] = 0;
            return;
        }
    }

    function handleUp(mult) {
        var mode = _ui["mode"];
        if (same(mode, "menu")) {
            var stepUp = mult == null || mult < 1 ? 1 : mult;
            _ui["menuIndex"] = _ui["menuIndex"] - stepUp;
            if (_ui["menuIndex"] < 0) { _ui["menuIndex"] = 0; }
            if (_ui["menuIndex"] < _ui["menuScroll"]) { _ui["menuScroll"] = _ui["menuIndex"]; }
            return;
        }
        if (same(mode, "settype")) {
            if (_ui["setTypeIndex"] > 0) { _ui["setTypeIndex"] = _ui["setTypeIndex"] - 1; }
            return;
        }
        if (same(mode, "settings")) {
            if (_ui["settingsIndex"] > 0) { _ui["settingsIndex"] = _ui["settingsIndex"] - 1; }
            return;
        }
        if (same(mode, "edit")) { adjustEditValue(1, mult); return; }
        if (same(mode, "logged")) {
            if (_ui["loggedIndex"] > 0) { _ui["loggedIndex"] = _ui["loggedIndex"] - 1; }
            if (_ui["loggedIndex"] < _ui["loggedScroll"]) { _ui["loggedScroll"] = _ui["loggedIndex"]; }
            return;
        }
        if (same(mode, "rir")) {
            if (_ui["rirIndex"] > 0) { _ui["rirIndex"] = _ui["rirIndex"] - 1; }
            if (_ui["rirIndex"] < _ui["rirScroll"]) { _ui["rirScroll"] = _ui["rirIndex"]; }
            return;
        }
        if (same(mode, "picker")) {
            if (_ui["pickerIndex"] > 0) { _ui["pickerIndex"] = _ui["pickerIndex"] - 1; }
            if (_ui["pickerIndex"] < _ui["pickerScroll"]) { _ui["pickerScroll"] = _ui["pickerIndex"]; }
            return;
        }
        if (same(mode, "overview")) {
            if (_ui["overviewIndex"] > 0) { _ui["overviewIndex"] = _ui["overviewIndex"] - 1; }
            if (_ui["overviewIndex"] < _ui["overviewScroll"]) { _ui["overviewScroll"] = _ui["overviewIndex"]; }
            return;
        }
        if (!same(mode, "none")) { return; }
        var phaseNow = _state["phase"];
        if (same(phaseNow, "active")) { applyWeightDelta(mult); return; }
        if (same(phaseNow, "resting")) { adjustRest(1, 1); return; }
        if (same(phaseNow, "ready")) {
            if (_ui["readyPage"] > 0) { _ui["readyPage"] = _ui["readyPage"] - 1; }
            putUiNote("");
            return;
        }
        if (same(phaseNow, "home")) {
            if (_ui["menuIndex"] > 0) { _ui["menuIndex"] = _ui["menuIndex"] - 1; }
            putUiNote("");
        }
    }

    function handleDown(mult) {
        var mode = _ui["mode"];
        if (same(mode, "menu")) {
            var items = activeMenuItems();
            var stepDown = mult == null || mult < 1 ? 1 : mult;
            _ui["menuIndex"] = _ui["menuIndex"] + stepDown;
            if (_ui["menuIndex"] > items.size() - 1) { _ui["menuIndex"] = items.size() - 1; }
            if (_ui["menuIndex"] >= _ui["menuScroll"] + 5) { _ui["menuScroll"] = _ui["menuIndex"] - 4; }
            return;
        }
        if (same(mode, "settype")) {
            if (_ui["setTypeIndex"] < setTypeOptions().size() - 1) { _ui["setTypeIndex"] = _ui["setTypeIndex"] + 1; }
            return;
        }
        if (same(mode, "settings")) {
            if (_ui["settingsIndex"] < settingsItems().size() - 1) { _ui["settingsIndex"] = _ui["settingsIndex"] + 1; }
            return;
        }
        if (same(mode, "edit")) { adjustEditValue(-1, mult); return; }
        if (same(mode, "logged")) {
            if (_ui["loggedIndex"] < _ui["logged"].size() - 1) { _ui["loggedIndex"] = _ui["loggedIndex"] + 1; }
            if (_ui["loggedIndex"] >= _ui["loggedScroll"] + 5) { _ui["loggedScroll"] = _ui["loggedIndex"] - 4; }
            return;
        }
        if (same(mode, "rir")) {
            if (_ui["rirIndex"] < RIR_VALUES.size() - 1) { _ui["rirIndex"] = _ui["rirIndex"] + 1; }
            if (_ui["rirIndex"] >= _ui["rirScroll"] + 5) { _ui["rirScroll"] = _ui["rirIndex"] - 4; }
            return;
        }
        if (same(mode, "picker")) {
            var items2 = _state["cache"]["exercises"];
            if (_ui["pickerIndex"] < items2.size() - 1) { _ui["pickerIndex"] = _ui["pickerIndex"] + 1; }
            if (_ui["pickerIndex"] >= _ui["pickerScroll"] + 4) { _ui["pickerScroll"] = _ui["pickerIndex"] - 3; }
            return;
        }
        if (same(mode, "overview")) {
            var l = log();
            var count = l instanceof Array ? l.size() : 0;
            if (_ui["overviewIndex"] < count - 1) { _ui["overviewIndex"] = _ui["overviewIndex"] + 1; }
            if (_ui["overviewIndex"] >= _ui["overviewScroll"] + 4) { _ui["overviewScroll"] = _ui["overviewIndex"] - 3; }
            return;
        }
        if (!same(mode, "none")) { return; }
        var phaseNow = _state["phase"];
        if (same(phaseNow, "active")) { applyWeightDelta(-mult); return; }
        if (same(phaseNow, "resting")) { adjustRest(-1, 1); return; }
        if (same(phaseNow, "ready")) {
            var pages = readyPageCount();
            if (_ui["readyPage"] < pages - 1) { _ui["readyPage"] = _ui["readyPage"] + 1; }
            putUiNote("");
            return;
        }
        if (same(phaseNow, "home")) {
            var count2 = homeListCount();
            if (_ui["menuIndex"] < count2 - 1) { _ui["menuIndex"] = _ui["menuIndex"] + 1; }
            putUiNote("");
            return;
        }
    }

    function homeListCount() {
        var count = _state["cache"]["order"].size();
        return count + 1; // + Unplanned workout
    }

    function homeSelectionPid() {
        var order = _state["cache"]["order"];
        var idx = _ui["menuIndex"];
        if (same(_state["phase"], "home")) {
            if (idx >= 0 && idx < order.size()) { return order[idx]; }
            return "";
        }
        return choosePid();
    }

    function openSelectedHomeItem() {
        var order = _state["cache"]["order"];
        var idx = _ui["menuIndex"];
        if (idx >= 0 && idx < order.size()) {
            var beforeOpen = cloneValue(_state);
            _state["selectedPid"] = order[idx];
            _state["phase"] = "ready";
            _ui["menuIndex"] = 0;
            _ui["readyPage"] = 0;
            if (!commitState(beforeOpen, "Storage full - retry", "plan-select")) { return; }
            putUiNote("");
            logState("plan-selected");
            return;
        }
        openPicker("unplanned");
    }

    function handleSelect() {
        var mode = _ui["mode"];
        if (same(mode, "menu")) {
            var items = activeMenuItems();
            var idx = _ui["menuIndex"];
            if (idx >= 0 && idx < items.size()) { executeMenuItem(items[idx]["id"]); }
            return;
        }
        if (same(mode, "edit")) {
            var fields = _ui["editFields"];
            if (_ui["editField"] < fields.size() - 1) {
                _ui["editField"] = _ui["editField"] + 1;
            } else {
                commitEdit();
            }
            return;
        }
        if (same(mode, "logged")) {
            var entries = _ui["logged"];
            var lidx = _ui["loggedIndex"];
            if (lidx >= 0 && lidx < entries.size()) {
                var entry = entries[lidx];
                openEdit(entry["ex"], entry["id"], "w");
            }
            return;
        }
        if (same(mode, "rir")) { commitRir(); return; }
        if (same(mode, "settype")) { commitSetType(); return; }
        if (same(mode, "settings")) { selectSettingsItem(); return; }
        if (same(mode, "picker")) { pickerChoose(); return; }
        if (same(mode, "overview")) { overviewJump(); return; }
        if (same(mode, "confirm_discard")) { discardWorkout(); return; }
        var phaseNow = _state["phase"];
        if (same(phaseNow, "welcome")) {
            var beforeWelcome = cloneValue(_state);
            _state["seenGuide"] = true;
            _state["phase"] = "home";
            _state["selectedPid"] = choosePid();
            _ui["menuIndex"] = 0;
            _ui["readyPage"] = 0;
            if (!commitState(beforeWelcome, "Storage full - retry", "welcome")) { return; }
            logState("welcome-dismissed");
            return;
        }
        if (same(phaseNow, "home")) { openSelectedHomeItem(); return; }
        if (same(phaseNow, "ready")) {
            var pid = choosePid();
            var plan = cachePlan(pid);
            if (plan == null) { putUiNote("Plan unavailable"); return; }
            startWorkoutFromPlan(plan, null);
            return;
        }
        if (same(phaseNow, "active")) {
            if (currentSet() == null) {
                if (completedCount() > 0) { enterReview(); }
                else { openOverview(); }
                return;
            }
            logCurrentSet();
            return;
        }
        if (same(phaseNow, "resting")) { skipRest(); return; }
        if (same(phaseNow, "paused")) { resumeWorkout(); return; }
        if (same(phaseNow, "review")) { finishWorkout(); return; }
        if (same(phaseNow, "finished")) {
            if (_state["active"]["acked"] != true) { sendDone(); }
            else { newSessionWait(); }
        }
    }

    function handleBack() {
        var mode = _ui["mode"];
        if (!same(mode, "none")) {
            if (same(mode, "edit")) { cancelEdit(); return true; }
            if (same(mode, "logged")) { closeOverlay(); return true; }
            if (same(mode, "menu")) { closeOverlay(); return true; }
            if (same(mode, "rir")) { _ui["mode"] = "none"; putUiNote(""); return true; }
            if (same(mode, "settype")) { _ui["mode"] = "none"; putUiNote(""); return true; }
            if (same(mode, "settings")) { _ui["mode"] = "none"; putUiNote(""); return true; }
            if (same(mode, "picker")) { _ui["mode"] = "none"; putUiNote(""); return true; }
            if (same(mode, "overview")) { _ui["mode"] = "none"; putUiNote(""); return true; }
            if (same(mode, "confirm_discard")) { _ui["mode"] = "none"; putUiNoteTone("Workout kept", "ok"); return true; }
            return true;
        }
        var phaseNow = _state["phase"];
        if (same(phaseNow, "ready")) {
            var beforeReady = cloneValue(_state);
            _state["phase"] = "home";
            _state["selectedPid"] = choosePid();
            _ui["menuIndex"] = 0;
            _ui["readyPage"] = 0;
            if (commitState(beforeReady, "Storage full - retry", "ready-back")) { putUiNote(""); }
            return true;
        }
        if (same(phaseNow, "review")) {
            if (hasPendingAnywhere()) {
                resumeLogging();
            } else {
                openMenu();
            }
            return true;
        }
        if (same(phaseNow, "active") || same(phaseNow, "resting") || same(phaseNow, "paused")
            || (same(phaseNow, "finished") && _state["active"] != null && _state["active"]["acked"] != true)) {
            openMenu();
            return true;
        }
        if (same(phaseNow, "finished") && _state["active"]["acked"] == true) {
            newSessionWait();
            return true;
        }
        saveState();
        return false;
    }

    function handleMenu() {
        var mode = _ui["mode"];
        if (same(mode, "none")) { openMenu(); }
        else if (same(mode, "menu")) { closeOverlay(); }
    }

    // ---- lifecycle ---------------------------------------------------------

    function refreshHeartRate() {
        if (_state["config"]["hr"] != true) { _hr = null; _lastHr = null; return; }
        var active = _state["active"];
        var inWorkout = active != null && (same(_state["phase"], "active") || same(_state["phase"], "resting")
            || same(_state["phase"], "paused") || same(_state["phase"], "review"));
        if (!inWorkout) { _hr = null; _lastHr = null; return; }
        var recording = _recorder.isRecording();
        var bpm = OHHeartRate.read(recording, nowSeconds());
        _hr = bpm;
        _lastHr = bpm;
        if (bpm != null) {
            active["hrSum"] = active["hrSum"] + bpm;
            active["hrCount"] = active["hrCount"] + 1;
            if (active["hrMin"] == 0 || bpm < active["hrMin"]) { active["hrMin"] = bpm; }
            if (bpm > active["hrMax"]) { active["hrMax"] = bpm; }
        }
    }

    function resume() {
        refreshHeartRate();
        var phaseNow = _state["phase"];
        if (same(phaseNow, "resting")) {
            var active = _state["active"];
            var now = nowSeconds();
            if (active["restEndsAt"] <= now) {
                var beforeExpire = cloneValue(_state);
                active["restEndsAt"] = 0;
                active["restTotal"] = 0;
                active["restRev"] = active["restRev"] + 1;
                _state["phase"] = hasPendingAnywhere() ? "active" : "review";
                if (same(_state["phase"], "active") && currentSet() == null) { chooseAnyPending(); }
                if (commitState(beforeExpire, "Storage full - retry", "resume-rest")) {
                    logState("resume-rest-expired");
                }
            } else {
                ensureRecorderForResume();
                logState("resume-resting");
            }
        } else if (same(phaseNow, "active") || same(phaseNow, "review")) {
            ensureRecorderForResume();
            logState("resume-workout");
        } else if (same(phaseNow, "paused")) {
            logState("resume-paused");
        } else if (same(phaseNow, "finished")) {
            logState("resume-finished");
            if (_state["active"] != null && _state["active"]["acked"] != true) { sendDone(); }
        } else {
            logState("resume");
        }
        sendHello();
    }

    function tick() {
        refreshHeartRate();
        var now = nowSeconds();
        var active = _state["active"];
        if (active == null) { return; }
        if (same(_state["phase"], "resting") && active["restEndsAt"] > 0) {
            var remaining = active["restEndsAt"] - now;
            if (remaining <= 10 && remaining > 0 && active["restWarned"] != true
                && _state["config"]["restWarn"] == true && _state["config"]["restVib"] == true) {
                active["restWarned"] = true;
                OHFeedback.vibrateWarning();
            }
            if (remaining <= 0) {
                var beforeEnd = cloneValue(_state);
                active["restEndsAt"] = 0;
                active["restTotal"] = 0;
                active["restWarned"] = false;
                active["restRev"] = active["restRev"] + 1;
                if (hasPendingAnywhere()) {
                    if (currentSet() == null) { chooseAnyPending(); }
                    _state["phase"] = "active";
                } else {
                    _state["phase"] = "review";
                }
                if (commitState(beforeEnd, "Storage full - retry", "rest-end")) {
                    if (_state["config"]["restVib"] == true) { OHFeedback.vibrateRestDone(); }
                    logState("rest-ended");
                    sendProgress();
                }
            }
        }
        if (same(_state["phase"], "finished") && active["acked"] != true
            && now - active["doneSentAt"] >= RETRY_SECONDS) {
            sendDone();
        }
    }
}
