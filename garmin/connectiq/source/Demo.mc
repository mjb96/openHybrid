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
            "activity" => true, "cacheUpcoming" => true
        };
    }

    function upperPlan() {
        return {
            "v" => 2, "t" => "plan", "pid" => "demo:upper_a", "rev" => CACHE_REV,
            "ts" => Time.now().value(), "unit" => "kg", "title" => "Upper A", "kind" => "today",
            "day" => "thu", "date" => "2026-12-17", "est" => 45, "cacheRev" => CACHE_REV,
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
            "day" => "fri", "date" => "2026-12-18", "est" => 50, "cacheRev" => CACHE_REV,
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
            "est" => 40, "cacheRev" => CACHE_REV,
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

    function injectCache(controller) {
        controller.handleIncoming(config());
        var now = Time.now().value();
        controller.handleIncoming({ "v" => 2, "t" => "cacheStart", "rev" => CACHE_REV, "ts" => now, "count" => 3 });
        controller.handleIncoming(upperPlan());
        controller.handleIncoming(lowerPlan());
        controller.handleIncoming(routinePlan());
        controller.handleIncoming(exercises());
        controller.handleIncoming({ "v" => 2, "t" => "cacheEnd", "rev" => CACHE_REV, "ts" => now, "count" => 3, "today" => "demo:upper_a" });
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
            _delegate.onMenu();
            _delegate.onNextPage();
            _delegate.onNextPage();
            _delegate.onNextPage();
            _delegate.onSelect();
            mark("demo-overview");
        } else if (_action == 18) {
            _delegate.onNextPage();
            mark("demo-overview-row");
        } else if (_action == 19) {
            _delegate.onSelect();
            mark("demo-active-unilateral");
        } else if (_action == 20) {
            _delegate.onMenu();
            _delegate.onNextPage();
            _delegate.onNextPage();
            _delegate.onNextPage();
            _delegate.onSelect();
            mark("demo-overview-2");
        } else if (_action == 21) {
            _delegate.onNextPage();
            _delegate.onSelect();
            mark("demo-active-bodyweight");
        } else if (_action == 22) {
            _delegate.onSelect();
            mark("demo-bodyweight-logged");
        } else if (_action == 23) {
            _delegate.onSelect();
            mark("demo-bodyweight-rest-skipped");
        } else if (_action == 24) {
            _delegate.onMenu();
            for (var j = 0; j < 12; j++) { _delegate.onNextPage(); }
            _delegate.onSelect();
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
            _delegate.onMenu();
            for (var i = 0; i < 13; i++) { _delegate.onNextPage(); }
            _delegate.onSelect();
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
            _delegate.onSelect();
            mark("demo-ready-again");
        } else if (_action == 3) {
            _delegate.onSelect();
            mark("demo-active-again");
        } else if (_action == 4) {
            menuSelect("replace_exercise");
            mark("demo-substitute-picker");
        } else if (_action == 5) {
            _delegate.onBack();
            mark("demo-picker-closed");
        } else if (_action == 6) {
            menuSelect("add_exercise");
            mark("demo-add-picker");
        } else if (_action == 7) {
            _delegate.onBack();
            menuSelect("discard");
            mark("demo-discard-confirm");
        } else if (_action == 8) {
            _delegate.onBack();
            mark("demo-discard-cancelled");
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
            _delegate.onMenu();
            for (var i = 0; i < 7; i++) { _delegate.onNextPage(); }
            _delegate.onSelect(); // next exercise -> Dumbbell Row
        } else if (_step == 4) {
            controller.logState("phone-demo-row");
            _delegate.onPreviousPage();
        } else if (_step == 5) {
            _delegate.onSelect(); // log Row set
        } else if (_step == 6) {
            controller.logState("phone-demo-row-logged");
            _delegate.onSelect(); // skip rest
        } else if (_step == 7) {
            _delegate.onMenu();
            for (var j = 0; j < 14; j++) { _delegate.onNextPage(); }
            _delegate.onSelect(); // Finish & review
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
