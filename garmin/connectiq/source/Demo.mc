import Toybox.Application;
import Toybox.Communications;
import Toybox.Lang;
import Toybox.System;
import Toybox.Time;
import Toybox.Timer;
import Toybox.WatchUi;

// Simulator-only fixtures and scripted flows. These classes are compiled into
// the demo/phone-demo builds only via their own manifest entry points; they are
// never used by the store OpenHybridApp entry point.
module OHDemoData {
    const CACHE_REV = 5;

    function config() {
        return {
            "v" => 2, "t" => "config", "rev" => 1, "ts" => Time.now().value(),
            "unit" => "kg", "restVib" => true, "restWarn" => true, "hr" => true,
            "activity" => true, "cacheUpcoming" => true, "ck" => "demo001"
        };
    }

    function upperPlan() {
        return {
            "v" => 2, "t" => "plan", "pid" => "demo:upper_a", "rev" => CACHE_REV,
            "ts" => Time.now().value(), "unit" => "kg", "title" => "Upper A", "kind" => "today",
            "day" => "thu", "date" => "2026-12-17", "est" => 45, "cacheRev" => CACHE_REV, "ph" => "demoa001",
            "ex" => [
                { "k" => "Bench Press", "n" => "Bench Press", "rest" => 90, "note" => "Control the eccentric",
                  "prev" => { "w" => 60.0, "r" => 8, "rir" => 2.0 },
                  "s" => [
                      { "i" => "e0s0", "r" => 8, "w" => 60.0, "tl" => "8" },
                      { "i" => "e0s1", "r" => 8, "w" => 60.0, "tl" => "8" }
                  ] },
                { "k" => "Dumbbell Row", "n" => "Dumbbell Row", "rest" => 60, "note" => "One arm at a time",
                  "prev" => { "w" => 24.0, "r" => 10 },
                  "s" => [
                      { "i" => "e1s0", "r" => 10, "w" => 24.0, "b" => "per-side", "tl" => "10" },
                      { "i" => "e1s1", "r" => 10, "w" => 24.0, "b" => "per-side", "tl" => "10" }
                  ] },
                { "k" => "Pull-Up", "n" => "Pull-Up", "rest" => 75, "prev" => { "r" => 6 },
                  "s" => [
                      { "i" => "e2s0", "r" => 6, "ld" => "bodyweight", "tl" => "6" },
                      { "i" => "e2s1", "r" => 6, "ld" => "bodyweight", "tl" => "6" }
                  ] }
            ]
        };
    }

    function lowerPlan() {
        return {
            "v" => 2, "t" => "plan", "pid" => "demo:lower_b", "rev" => CACHE_REV,
            "ts" => Time.now().value(), "unit" => "kg", "title" => "Lower B", "kind" => "program",
            "day" => "fri", "date" => "2026-12-18", "est" => 50, "cacheRev" => CACHE_REV, "ph" => "demob002",
            "ex" => [
                { "k" => "Back Squat", "n" => "Back Squat", "rest" => 180,
                  "s" => [
                      { "i" => "e0s0", "r" => 5, "w" => 100.0, "tl" => "5" },
                      { "i" => "e0s1", "r" => 5, "w" => 100.0, "tl" => "5" }
                  ] },
                { "k" => "Romanian Deadlift", "n" => "Romanian Deadlift", "rest" => 120,
                  "s" => [
                      { "i" => "e1s0", "r" => 8, "w" => 80.0, "tl" => "8" },
                      { "i" => "e1s1", "r" => 8, "w" => 80.0, "tl" => "8" }
                  ] }
            ]
        };
    }

    function routinePlan() {
        return {
            "v" => 2, "t" => "plan", "pid" => "routine:push_day", "rev" => CACHE_REV,
            "ts" => Time.now().value(), "unit" => "kg", "title" => "Push Day", "kind" => "routine",
            "est" => 40, "cacheRev" => CACHE_REV, "ph" => "democ003",
            "ex" => [
                { "k" => "Overhead Press", "n" => "Overhead Press", "rest" => 120,
                  "s" => [
                      { "i" => "e0s0", "r" => 6, "w" => 40.0, "tl" => "6" },
                      { "i" => "e0s1", "r" => 6, "w" => 40.0, "tl" => "6" }
                  ] },
                { "k" => "Incline Dumbbell Press", "n" => "Incline Dumbbell Press", "rest" => 90,
                  "s" => [
                      { "i" => "e1s0", "r" => 10, "w" => 24.0, "b" => "each", "tl" => "10" },
                      { "i" => "e1s1", "r" => 10, "w" => 24.0, "b" => "each", "tl" => "10" }
                  ] }
            ]
        };
    }

    function exercises() {
        return {
            "v" => 2, "t" => "exercises", "rev" => CACHE_REV, "ts" => Time.now().value(),
            "items" => [
                { "n" => "Pull-Up", "ld" => "bodyweight" },
                { "n" => "Bulgarian Split Squat", "b" => "per-side" },
                { "n" => "Dumbbell Row", "b" => "per-side" },
                { "n" => "Plank", "m" => "time", "ld" => "bodyweight" },
                { "n" => "Bench Press" }
            ]
        };
    }

    function injectCacheRev(controller, rev, key) {
        var now = Time.now().value();
        controller.handleIncoming({ "v" => 2, "t" => "cacheStart", "rev" => rev, "key" => key, "ts" => now, "count" => 3 });
        var p1 = upperPlan(); p1["rev"] = rev; p1["cacheRev"] = rev; controller.handleIncoming(p1);
        var p2 = lowerPlan(); p2["rev"] = rev; p2["cacheRev"] = rev; controller.handleIncoming(p2);
        var p3 = routinePlan(); p3["rev"] = rev; p3["cacheRev"] = rev; controller.handleIncoming(p3);
        var ex = exercises(); ex["rev"] = rev; controller.handleIncoming(ex);
        controller.handleIncoming({ "v" => 2, "t" => "cacheEnd", "rev" => rev, "key" => key, "ts" => now, "count" => 3, "today" => "demo:upper_a" });
    }

    function stressPlan() {
        return {
            "v" => 2, "t" => "plan", "pid" => "demo:stress", "rev" => 1,
            "ts" => Time.now().value(), "unit" => "kg", "title" => "Long Name Strength", "kind" => "routine",
            "est" => 80, "cacheRev" => 1, "ph" => "stress01",
            "ex" => [
                { "k" => "Single-Arm Dumbbell Overhead Press", "n" => "Single-Arm Dumbbell Overhead Press", "rest" => 90,
                  "prev" => { "w" => 40.0, "r" => 10, "rir" => 2.0 },
                  "s" => [
                      { "i" => "e0s0", "r" => 12, "w" => 42.5, "tl" => "12" },
                      { "i" => "e0s1", "r" => 12, "w" => 42.5, "tl" => "12" }
                  ] },
                { "k" => "Trap Bar Deadlift", "n" => "Trap Bar Deadlift", "rest" => 180,
                  "prev" => { "w" => 300.0, "r" => 20 },
                  "s" => [
                      { "i" => "e1s0", "r" => 25, "w" => 325.0, "tl" => "25" },
                      { "i" => "e1s1", "r" => 25, "w" => 325.0, "tl" => "25" }
                  ] },
                { "k" => "Plank", "n" => "Plank", "rest" => 45,
                  "s" => [
                      { "i" => "e2s0", "r" => 1, "ld" => "bodyweight", "m" => "time", "sec" => 120.0, "tl" => "120" }
                  ] },
                { "k" => "Farmer Carry", "n" => "Farmer Carry", "rest" => 60,
                  "s" => [
                      { "i" => "e3s0", "r" => 1, "w" => 40.0, "m" => "distance", "dist" => 40.0, "b" => "total", "tl" => "40m" }
                  ] },
                { "k" => "Bulgarian Split Squat", "n" => "Bulgarian Split Squat", "rest" => 90, "g" => "ss1",
                  "prev" => { "w" => 20.0, "r" => 10, "rir" => 2.0 },
                  "s" => [
                      { "i" => "e4s0", "r" => 10, "w" => 24.0, "b" => "per-side", "tl" => "10" }
                  ] },
                { "k" => "Cable Face Pull", "n" => "Cable Face Pull", "rest" => 60, "g" => "ss1",
                  "s" => [
                      { "i" => "e5s0", "r" => 12, "w" => 20.0, "tl" => "12" }
                  ] }
            ]
        };
    }

    function injectStress(controller) {
        controller.handleIncoming({
            "v" => 2, "t" => "config", "rev" => 1, "ts" => Time.now().value(),
            "unit" => "kg", "restVib" => true, "restWarn" => true, "hr" => true,
            "activity" => true, "cacheUpcoming" => true, "ck" => "stressck"
        });
        var now = Time.now().value();
        controller.handleIncoming({ "v" => 2, "t" => "cacheStart", "rev" => 1, "key" => "stresskey", "ts" => now, "count" => 1 });
        controller.handleIncoming(stressPlan());
        controller.handleIncoming({ "v" => 2, "t" => "exercises", "rev" => 1, "ts" => now, "items" => [{ "n" => "Plank", "m" => "time", "ld" => "bodyweight" }] });
        controller.handleIncoming({ "v" => 2, "t" => "cacheEnd", "rev" => 1, "key" => "stresskey", "ts" => now, "count" => 1, "today" => "demo:stress" });
    }

    function injectCache(controller) {
        controller.handleIncoming(config());
        var now = Time.now().value();
        controller.handleIncoming({ "v" => 2, "t" => "cacheStart", "rev" => CACHE_REV, "key" => "demokey5", "ts" => now, "count" => 3 });
        controller.handleIncoming(upperPlan());
        controller.handleIncoming(lowerPlan());
        controller.handleIncoming(routinePlan());
        controller.handleIncoming(exercises());
        controller.handleIncoming({ "v" => 2, "t" => "cacheEnd", "rev" => CACHE_REV, "key" => "demokey5", "ts" => now, "count" => 3, "today" => "demo:upper_a" });
    }
}

class DemoApp extends OHBaseApp {
    var _delegate;
    var _step;
    var _action;
    var _tickCount;
    var _done;

    function initialize() {
        OHBaseApp.initialize();
        _delegate = null;
        _done = false;
        _tickCount = 0;
        var savedStep = Application.Storage.getValue("oh_demo_v2_step");
        _step = savedStep == null ? 0 : savedStep.toNumber();
        var savedAction = Application.Storage.getValue("oh_demo_v2_action");
        _action = savedAction == null ? 0 : savedAction.toNumber();
        System.println("OH|demo-step|step=" + _step.toString() + "|action=" + _action.toString());
    }

    function getInitialView() {
        var view = new OHView(controller);
        _delegate = new OHDelegate(controller);
        return [view, _delegate];
    }

    function setStore(key, value) {
        Application.Storage.setValue(key, value);
    }

    function advanceAction() {
        _action = _action + 1;
        setStore("oh_demo_v2_action", _action);
    }

    function mark(tag) {
        controller.logState(tag);
        WatchUi.requestUpdate();
    }

    function nextStep(step) {
        _step = step;
        _action = 0;
        _done = true;
        setStore("oh_demo_v2_step", step);
        setStore("oh_demo_v2_action", 0);
    }

    function onTimer() as Void {
        controller.tick();
        WatchUi.requestUpdate();
        if (_done) { return; }
        _tickCount = _tickCount + 1;
        if (_tickCount % 2 != 0) { return; }
        demoAdvance();
    }

    function demoAdvance() {
        if (_step == 0) { demoStepZero(); }
        else if (_step == 1) { demoStepOne(); }
        else if (_step == 2) { demoStepTwo(); }
        else if (_step == 3) { demoStepThree(); }
    }

    function demoStepZero() {
        if (_action == 0) {
            OHDemoData.injectCache(controller);
            mark("demo-welcome");
        } else if (_action == 1) {
            _delegate.onSelect();
            mark("demo-home");
        } else if (_action == 2) {
            _delegate.onSelect();
            mark("demo-ready");
        } else if (_action == 3) {
            _delegate.onSelect();
            mark("demo-active-bench");
        } else if (_action == 4) {
            _delegate.onPreviousPage();
            mark("demo-weight-changed");
        } else if (_action == 5) {
            _delegate.onMenu();
            mark("demo-options-menu");
        } else if (_action == 6) {
            _delegate.onNextPage();
            mark("demo-menu-edit-weight");
        } else if (_action == 7) {
            _delegate.onSelect();
            mark("demo-edit-weight");
        } else if (_action == 8) {
            _delegate.onPreviousPage();
            mark("demo-edit-weight-changed");
        } else if (_action == 9) {
            _delegate.onSelect();
            mark("demo-edit-reps");
        } else if (_action == 10) {
            _delegate.onPreviousPage();
            mark("demo-reps-changed");
        } else if (_action == 11) {
            _delegate.onSelect();
            mark("demo-edit-saved");
        } else if (_action == 12) {
            _delegate.onSelect();
            mark("demo-resting");
        } else if (_action == 13) {
            _delegate.onPreviousPage();
            mark("demo-rest-adjusted");
        } else if (_action == 14) {
            _delegate.onMenu();
            mark("demo-rest-menu");
        } else if (_action == 15) {
            _delegate.onSelect();
            mark("demo-rir-picker");
        } else if (_action == 16) {
            for (var i = 0; i < 5; i++) { _delegate.onNextPage(); }
            _delegate.onSelect();
            mark("demo-rated");
        } else if (_action == 17) {
            menuSelect("overview");
            mark("demo-overview");
        } else if (_action == 18) {
            _delegate.onNextPage();
            mark("demo-overview-row");
        } else if (_action == 19) {
            _delegate.onSelect();
            mark("demo-overview-jumped");
        } else if (_action == 20) {
            _delegate.onSelect();
            mark("demo-active-unilateral");
        } else if (_action == 21) {
            menuSelect("overview");
            mark("demo-overview-2");
        } else if (_action == 22) {
            _delegate.onNextPage();
            _delegate.onSelect();
            mark("demo-active-bodyweight");
        } else if (_action == 23) {
            _delegate.onSelect();
            mark("demo-bodyweight-logged");
        } else if (_action == 24) {
            menuSelect("pause");
            mark("demo-paused");
            nextStep(1);
            return;
        } else {
            nextStep(1);
            return;
        }
        advanceAction();
    }

    function demoStepOne() {
        if (_action == 0) {
            mark("demo-restored-paused");
        } else if (_action == 1) {
            _delegate.onSelect();
            mark("demo-resumed");
        } else if (_action == 2) {
            menuSelect("review");
            mark("demo-review");
        } else if (_action == 3) {
            _delegate.onSelect();
            mark("demo-pending");
            nextStep(2);
            return;
        } else {
            nextStep(2);
            return;
        }
        advanceAction();
    }

    function demoStepTwo() {
        if (_action == 0) {
            mark("demo-restored-pending");
        } else if (_action == 1) {
            var active = controller.active();
            var ack = {
                "v" => 2, "t" => "ack", "wid" => active["wid"], "rev" => active["finalRev"],
                "ts" => Time.now().value(), "ok" => true
            };
            controller.handleIncoming(ack);
            mark("demo-synced");
            nextStep(3);
            return;
        } else {
            nextStep(3);
            return;
        }
        advanceAction();
    }

    function menuSelect(id) {
        var items = controller.menuItems();
        var idx = 0;
        for (var i = 0; i < items.size(); i++) {
            if (OHProtocol.same(items[i]["id"], id)) { idx = i; break; }
        }
        _delegate.onMenu();
        for (var j = 0; j < idx; j++) { _delegate.onNextPage(); }
        _delegate.onSelect();
    }

    function demoStepThree() {
        if (_action == 0) {
            _delegate.onSelect();
            mark("demo-home-again");
        } else if (_action == 1) {
            controller.handleIncoming({ "v" => 2, "t" => "plan", "pid" => "bad", "rev" => 1 });
            mark("demo-error-recovery");
        } else if (_action == 2) {
            menuSelect("settings");
            mark("demo-settings");
        } else if (_action == 3) {
            _delegate.onBack();
            mark("demo-settings-closed");
        } else if (_action == 4) {
            _delegate.onSelect();
            mark("demo-ready-again");
        } else if (_action == 5) {
            _delegate.onSelect();
            mark("demo-active-again");
        } else if (_action == 6) {
            _delegate.onSelect();
            mark("demo-logged-rest");
        } else if (_action == 7) {
            _delegate.onSelect();
            mark("demo-rest-skipped-for-correction");
        } else if (_action == 8) {
            _delegate.onSelect();
            mark("demo-logged-rest-2");
        } else if (_action == 9) {
            menuSelect("correct");
            mark("demo-logged-list");
        } else if (_action == 10) {
            _delegate.onSelect();
            mark("demo-logged-edit");
        } else if (_action == 11) {
            _delegate.onBack();
            mark("demo-logged-edit-cancelled");
        } else if (_action == 12) {
            _delegate.onSelect();
            mark("demo-rest-skipped-for-edit");
        } else if (_action == 13) {
            menuSelect("set_type");
            mark("demo-settype-picker");
        } else if (_action == 14) {
            _delegate.onBack();
            mark("demo-settype-closed");
        } else if (_action == 15) {
            menuSelect("replace_exercise");
            mark("demo-substitute-picker");
        } else if (_action == 16) {
            _delegate.onBack();
            mark("demo-picker-closed");
            menuSelect("add_exercise");
            mark("demo-add-picker");
        } else if (_action == 17) {
            _delegate.onBack();
            menuSelect("discard");
            mark("demo-discard-confirm");
        } else if (_action == 18) {
            _delegate.onBack();
            mark("demo-discard-cancelled");
        } else if (_action == 19) {
            controller.failNextStorageWritesForTest(1);
            _delegate.onSelect();
            mark("demo-storage-log-rejected");
        } else if (_action == 20) {
            _delegate.onSelect();
            mark("demo-storage-log-recovered");
        } else if (_action == 21) {
            OHDemoData.injectCacheRev(controller, 6, "demokey6");
            mark("demo-cache-refreshed-active");
        } else if (_action == 22) {
            _delegate.onSelect();
            mark("demo-storage-rest-skipped");
        } else if (_action == 23) {
            menuSelect("undo_set");
            mark("demo-undo-set");
        } else if (_action == 24) {
            _delegate.onSelect();
            mark("demo-relogged");
        } else if (_action == 25) {
            _delegate.onSelect();
            mark("demo-rest-skipped-2");
        } else if (_action == 26) {
            menuSelect("skip_set");
            mark("demo-skip-set");
        } else if (_action == 27) {
            menuSelect("restore_skip");
            mark("demo-skip-restored");
        } else if (_action == 28) {
            menuSelect("review");
            mark("demo-storage-review");
        } else if (_action == 29) {
            controller.failNextStorageWritesForTest(1);
            _delegate.onSelect();
            mark("demo-storage-finish-rejected");
        } else if (_action == 30) {
            _delegate.onSelect();
            mark("demo-storage-finish-recovered");
        } else if (_action == 31) {
            controller.failNextStorageWritesForTest(1);
            var active = controller.active();
            controller.handleIncoming({
                "v" => 2, "t" => "ack", "wid" => active["wid"], "rev" => active["finalRev"],
                "ts" => Time.now().value(), "ok" => true
            });
            mark("demo-storage-ack-rejected");
        } else if (_action == 32) {
            var activeAck = controller.active();
            controller.handleIncoming({
                "v" => 2, "t" => "ack", "wid" => activeAck["wid"], "rev" => activeAck["finalRev"],
                "ts" => Time.now().value(), "ok" => true
            });
            mark("demo-storage-ack-recovered");
        } else if (_action == 33) {
            var exList = [];
            for (var e = 0; e < 12; e++) {
                var sets = [];
                for (var j = 0; j < 10; j++) {
                    sets.add({ "i" => "e" + e.toString() + "s" + j.toString(), "w" => 60.0, "r" => 8 });
                }
                exList.add({ "k" => "Ex " + e.toString(), "n" => "Exercise " + e.toString(), "s" => sets });
            }
            var testPayload = {
                "v" => 2, "t" => "done", "wid" => "gw_demo_max", "pid" => "demo:max", "rev" => 9,
                "ts" => Time.now().value(), "unit" => "kg", "title" => "Max Workout", "kind" => "routine",
                "startedAt" => Time.now().value() - 600, "endedAt" => Time.now().value(),
                "skipped" => 0, "ex" => exList
            };
            var testChunks = OHProtocol.buildDoneChunks(testPayload);
            var count = testChunks == null ? 0 : testChunks.size();
            System.println("OH|demo-chunk-builder|n=" + count.toString() + "|sets=120");
            mark("demo-chunk-builder-check");
            _done = true;
        } else {
            _done = true;
        }
        advanceAction();
    }
}

// Tethered phone round-trip build. Waits for config/cache from the phone/mock
// companion, starts via a phone `start` message, logs two sets, and finishes so
// the phone receives progress/done and returns a real ack.
class PhoneDemoApp extends OHBaseApp {
    var _delegate;
    var _driven;
    var _step;
    var _done;
    var _waitingLogged;

    function initialize() {
        OHBaseApp.initialize();
        _delegate = null;
        _driven = false;
        _step = 0;
        _done = false;
        _waitingLogged = false;
    }

    function getInitialView() {
        var view = new OHView(controller);
        _delegate = new OHDelegate(controller);
        return [view, _delegate];
    }

    function menuSelectPhone(id) {
        var items = controller.menuItems();
        var idx = 0;
        for (var i = 0; i < items.size(); i++) {
            if (OHProtocol.same(items[i]["id"], id)) { idx = i; break; }
        }
        _delegate.onMenu();
        for (var j = 0; j < idx; j++) { _delegate.onNextPage(); }
        _delegate.onSelect();
    }

    function onTimer() as Void {
        controller.tick();
        WatchUi.requestUpdate();
        if (_delegate == null || _done) { return; }
        var phaseNow = controller.phase();
        if (!controller.same(phaseNow, "active") && !controller.same(phaseNow, "resting") && !controller.same(phaseNow, "review")) {
            if (!_waitingLogged) {
                controller.logState("phone-demo-waiting");
                _waitingLogged = true;
            }
            return;
        }
        if (!_driven) {
            _driven = true;
            _waitingLogged = false;
            _step = 0;
        }
        if (_step == 0) {
            controller.logState("phone-demo-active");
            _delegate.onPreviousPage();
        } else if (_step == 1) {
            controller.logState("phone-demo-weight");
            _delegate.onSelect(); // log Bench set
        } else if (_step == 2) {
            controller.logState("phone-demo-logged");
            _delegate.onSelect(); // skip rest
        } else if (_step == 3) {
            menuSelectPhone("next_ex");
        } else if (_step == 4) {
            controller.logState("phone-demo-row");
            _delegate.onPreviousPage();
        } else if (_step == 5) {
            _delegate.onSelect(); // log Row set
        } else if (_step == 6) {
            controller.logState("phone-demo-row-logged");
            _delegate.onSelect(); // skip rest
        } else if (_step == 7) {
            menuSelectPhone("review");
        } else if (_step == 8) {
            controller.logState("phone-demo-review");
            _delegate.onSelect(); // Finish & save -> done
            controller.logState("phone-demo-finished");
            _done = true;
            return;
        }
        _step = _step + 1;
    }
}


// Simulator-only stress fixture: long exercise names, large weights, high rep
// counts, time/distance/bodyweight sets and an edit state. Used to verify
// legibility/clipping at 260 x 260 with unusual values.
class StressDemoApp extends OHBaseApp {
    var _delegate;
    var _action;
    var _ticks;
    var _done;

    function initialize() {
        OHBaseApp.initialize();
        _delegate = null;
        _action = 0;
        _ticks = 0;
        _done = false;
    }

    function getInitialView() {
        var view = new OHView(controller);
        _delegate = new OHDelegate(controller);
        return [view, _delegate];
    }

    function mark(tag) {
        controller.logState(tag);
        WatchUi.requestUpdate();
    }

    function menuSelect(id) {
        var items = controller.menuItems();
        var idx = 0;
        for (var i = 0; i < items.size(); i++) {
            if (OHProtocol.same(items[i]["id"], id)) { idx = i; break; }
        }
        _delegate.onMenu();
        for (var j = 0; j < idx; j++) { _delegate.onNextPage(); }
        _delegate.onSelect();
    }

    function onTimer() as Void {
        controller.tick();
        WatchUi.requestUpdate();
        if (_delegate == null || _done) { return; }
        _ticks = _ticks + 1;
        if (_ticks % 2 != 0) { return; }
        if (_action == 0) { OHDemoData.injectStress(controller); mark("stress-welcome"); }
        else if (_action == 1) { _delegate.onSelect(); mark("stress-home"); }
        else if (_action == 2) { _delegate.onSelect(); mark("stress-ready"); }
        else if (_action == 3) { _delegate.onNextPage(); mark("stress-ready-page2"); }
        else if (_action == 4) { _delegate.onPreviousPage(); mark("stress-ready-page1"); }
        else if (_action == 5) { _delegate.onSelect(); mark("stress-long-name-active"); }
        else if (_action == 6) { menuSelect("next_ex"); mark("stress-heavy-active"); }
        else if (_action == 7) { menuSelect("next_ex"); mark("stress-time-active"); }
        else if (_action == 8) { menuSelect("next_ex"); mark("stress-distance-active"); }
        else if (_action == 9) { menuSelect("next_ex"); mark("stress-superset-active"); }
        else if (_action == 10) { menuSelect("prev_ex"); mark("stress-prev-1"); }
        else if (_action == 11) { menuSelect("prev_ex"); mark("stress-prev-2"); }
        else if (_action == 12) { menuSelect("prev_ex"); mark("stress-prev-3"); }
        else if (_action == 13) { menuSelect("prev_ex"); mark("stress-back-long"); }
        else if (_action == 14) { _delegate.onSelect(); mark("stress-rest-long-next"); }
        else if (_action == 15) { _delegate.onSelect(); mark("stress-active-again"); }
        else if (_action == 16) { menuSelect("edit_weight"); mark("stress-edit-weight"); }
        else if (_action == 17) { _delegate.onBack(); mark("stress-edit-cancelled"); _done = true; }
        _action = _action + 1;
    }
}


// Simulator-only delegate journey: drives the real OHDelegate key handlers
// with constructed WatchUi.KeyEvent press/release events so hold/repeat/menu
// behavior is exercised without hardware. Run with monkey.button-demo.jungle.
class ButtonDemoApp extends OHBaseApp {
    var _delegate;
    var _action;
    var _done;

    function initialize() {
        OHBaseApp.initialize();
        _delegate = null;
        _action = 0;
        _done = false;
    }

    function getInitialView() {
        var view = new OHView(controller);
        _delegate = new OHDelegate(controller);
        return [view, _delegate];
    }

    function mark(tag) {
        controller.logState(tag);
        WatchUi.requestUpdate();
    }

    function down(key) {
        return _delegate.onKeyPressed(new WatchUi.KeyEvent(key, WatchUi.PRESS_TYPE_DOWN));
    }

    function up(key) {
        return _delegate.onKeyReleased(new WatchUi.KeyEvent(key, WatchUi.PRESS_TYPE_UP));
    }

    function tap(key) {
        down(key);
        up(key);
    }

    function menuSelect(id) {
        var items = controller.menuItems();
        var idx = 0;
        for (var i = 0; i < items.size(); i++) {
            if (OHProtocol.same(items[i]["id"], id)) { idx = i; }
        }
        _delegate.onMenu();
        for (var j = 0; j < idx; j++) { _delegate.onNextPage(); }
        _delegate.onSelect();
    }

    function logKey(tag, value) {
        System.println("OH|button|" + tag + "|" + value);
    }

    function onTimer() as Void {
        controller.tick();
        WatchUi.requestUpdate();
        if (_delegate == null || _done) { return; }
        var ui = controller.ui();
        if (_action == 0) {
            OHDemoData.injectCache(controller);
            mark("button-welcome");
        } else if (_action == 1) {
            _delegate.onSelect();
            mark("button-home");
        } else if (_action == 2) {
            tap(WatchUi.KEY_DOWN);
            mark("button-home-down");
        } else if (_action == 3) {
            tap(WatchUi.KEY_UP);
            logKey("short-up-selection", ui["menuIndex"]);
            mark("button-home-up");
        } else if (_action == 4) {
            down(WatchUi.KEY_UP);
        } else if (_action == 5) {
            up(WatchUi.KEY_UP);
            logKey("hold-up-home-mode", ui["mode"]);
            logKey("hold-up-home-selection", ui["menuIndex"]);
            mark("button-home-hold-menu");
        } else if (_action == 6) {
            _delegate.onBack();
            mark("button-menu-closed");
        } else if (_action == 7) {
            _delegate.onSelect();
            mark("button-ready");
        } else if (_action == 8) {
            _delegate.onSelect();
            mark("button-active");
        } else if (_action == 9) {
            down(WatchUi.KEY_UP);
        } else if (_action == 10) {
            up(WatchUi.KEY_UP);
            var setHold = controller.currentSet();
            logKey("hold-up-active-mode", ui["mode"]);
            logKey("hold-up-active-weight", setHold == null ? "null" : setHold["w"].toString());
            mark("button-active-hold-menu");
        } else if (_action == 11) {
            _delegate.onBack();
            var setAfterMenu = controller.currentSet();
            logKey("hold-up-active-weight-after", setAfterMenu == null ? "null" : setAfterMenu["w"].toString());
            mark("button-active-menu-closed");
        } else if (_action == 12) {
            tap(WatchUi.KEY_DOWN);
            var setDown = controller.currentSet();
            logKey("short-down-weight", setDown == null ? "null" : setDown["w"].toString());
            mark("button-weight-changed");
        } else if (_action == 13) {
            _delegate.onSelect();
            mark("button-resting");
        } else if (_action == 14) {
            down(WatchUi.KEY_UP);
        } else if (_action == 15) {
            up(WatchUi.KEY_UP);
            logKey("hold-up-rest-mode", ui["mode"]);
            mark("button-rest-hold-menu");
        } else if (_action == 16) {
            _delegate.onBack();
            var activeRest = controller.active();
            logKey("hold-up-rest-total-before", activeRest["restTotal"]);
            logKey("hold-up-rest-remaining", activeRest["restEndsAt"] - Time.now().value());
        } else if (_action == 17) {
            tap(WatchUi.KEY_UP);
            var activeRest2 = controller.active();
            logKey("short-up-rest-total", activeRest2["restTotal"]);
            mark("button-rest-adjusted");
        } else if (_action == 18) {
            var activeTimer = controller.active();
            controller.handleIncoming({
                "v" => 2, "t" => "timer", "wid" => activeTimer["wid"],
                "rev" => activeTimer["timerRev"] + 1, "action" => "set", "sec" => 9,
                "ts" => Time.now().value()
            });
            mark("button-rest-warning");
        } else if (_action == 19) {
            _delegate.onSelect();
            mark("button-rest-skipped");
        } else if (_action == 20) {
            menuSelect("edit_reps");
            mark("button-edit-reps");
        } else if (_action == 21) {
            down(WatchUi.KEY_UP);
        } else if (_action == 22) {
            up(WatchUi.KEY_UP);
            logKey("hold-edit-reps", ui["editR"]);
            logKey("hold-edit-mode", ui["mode"]);
            mark("button-edit-hold");
        } else if (_action == 23) {
            _delegate.onSelect();
            var savedSet = controller.currentSet();
            logKey("edit-saved-reps", savedSet == null ? "null" : savedSet["r"].toString());
            mark("button-edit-saved");
        } else if (_action == 24) {
            _delegate.onSelect();
            mark("button-second-rest");
        } else if (_action == 25) {
            menuSelect("correct");
            logKey("logged-focus-index", ui["loggedIndex"]);
            mark("button-logged-list");
        } else if (_action == 26) {
            tap(WatchUi.KEY_UP);
            logKey("logged-up-index", ui["loggedIndex"]);
        } else if (_action == 27) {
            tap(WatchUi.KEY_DOWN);
            logKey("logged-down-index", ui["loggedIndex"]);
            mark("button-logged-last");
        } else if (_action == 28) {
            _delegate.onSelect();
            mark("button-logged-edit");
        } else if (_action == 29) {
            tap(WatchUi.KEY_DOWN);
            logKey("logged-edit-draft-weight", ui["editW"]);
            mark("button-logged-edit-draft");
        } else if (_action == 30) {
            _delegate.onBack();
            mark("button-edit-cancelled");
        } else if (_action == 31) {
            _delegate.onSelect();
            var activeCheck = controller.active();
            var lastSet = activeCheck == null ? null : controller.findSet(activeCheck["lastLoggedEx"], activeCheck["lastLoggedId"]);
            logKey("edit-cancel-kept-weight", lastSet == null ? "null" : lastSet["w"].toString());
            menuSelect("pause");
            mark("button-paused");
        } else if (_action == 32) {
            _delegate.onSelect();
            mark("button-resumed");
        } else if (_action == 33) {
            menuSelect("skip_exercise");
            logKey("skipped-count", controller.skippedCount());
            mark("button-skipped-exercise");
        } else if (_action == 34) {
            menuSelect("restore_skip");
            logKey("restored-skips", controller.skippedCount());
            mark("button-restored-exercise");
        } else if (_action == 35) {
            menuSelect("review");
            mark("button-review");
        } else if (_action == 36) {
            _delegate.onBack();
            logKey("review-back-phase", controller.phase());
            mark("button-review-back");
        } else if (_action == 37) {
            menuSelect("discard");
            _delegate.onBack();
            logKey("discard-cancel-phase", controller.phase());
            mark("button-discard-cancelled");
        } else if (_action == 38) {
            var handledDown = _delegate.onKeyPressed(new WatchUi.KeyEvent(WatchUi.KEY_LIGHT, WatchUi.PRESS_TYPE_DOWN));
            var handledUp = _delegate.onKeyReleased(new WatchUi.KeyEvent(WatchUi.KEY_LIGHT, WatchUi.PRESS_TYPE_UP));
            logKey("light-handled", handledDown.toString() + "/" + handledUp.toString());
            System.println("OH|button-journey-complete");
            _done = true;
        }
        _action = _action + 1;
    }
}
