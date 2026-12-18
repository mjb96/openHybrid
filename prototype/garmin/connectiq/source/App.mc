import Toybox.Application;
import Toybox.Communications;
import Toybox.Lang;
import Toybox.System;
import Toybox.Time;
import Toybox.Timer;
import Toybox.WatchUi;

class OHDelegate extends WatchUi.BehaviorDelegate {
    var _c;

    function initialize(controller) {
        BehaviorDelegate.initialize();
        _c = controller;
    }

    function onSelect() as Boolean {
        System.println("OH|key|select|before=" + _c.phase() + "|mode=" + _c.ui()["mode"]);
        _c.handleSelect();
        System.println("OH|key|select|after=" + _c.phase() + "|mode=" + _c.ui()["mode"]);
        WatchUi.requestUpdate();
        return true;
    }

    function onBack() as Boolean {
        System.println("OH|key|back");
        var handled = _c.handleBack();
        WatchUi.requestUpdate();
        return handled;
    }

    function onPreviousPage() as Boolean {
        System.println("OH|key|up");
        _c.handleUp();
        WatchUi.requestUpdate();
        return true;
    }

    function onNextPage() as Boolean {
        System.println("OH|key|down");
        _c.handleDown();
        WatchUi.requestUpdate();
        return true;
    }

    function onMenu() as Boolean {
        System.println("OH|key|menu");
        _c.handleMenu();
        WatchUi.requestUpdate();
        return true;
    }
}

class OHBaseApp extends Application.AppBase {
    var controller;
    var timer;

    function initialize() {
        AppBase.initialize();
        controller = new OHController();
        if (Communications has :registerForPhoneAppMessages) {
            Communications.registerForPhoneAppMessages(method(:onPhoneMessage));
            System.println("OH|comm-registered");
        } else {
            System.println("OH|comm-unavailable");
        }
    }

    function onPhoneMessage(msg as Communications.PhoneAppMessage) as Void {
        System.println("OH|phone-raw|got=" + (msg != null ? "yes" : "no"));
        if (msg == null) { return; }
        var data = msg.data;
        System.println("OH|phone-data|type=" + (data == null ? "null" : data.toString()));
        controller.handleIncoming(data);
        WatchUi.requestUpdate();
    }

    function onStart(state as Dictionary?) as Void {
        controller.resume();
        startTimer();
    }

    function onStop(state as Dictionary?) as Void {
        if (timer != null) {
            timer.stop();
            timer = null;
        }
    }

    function startTimer() as Void {
        if (timer != null) { return; }
        timer = new Timer.Timer();
        timer.start(method(:onTimer), 1000, true);
    }

    function onTimer() as Void {
        controller.tick();
        WatchUi.requestUpdate();
    }

    function getInitialView() {
        var view = new OHView(controller);
        var delegate = new OHDelegate(controller);
        return [view, delegate];
    }
}

class OpenHybridApp extends OHBaseApp {
    function initialize() {
        OHBaseApp.initialize();
    }
}

// Simulator evidence entry point. It uses the same controller, view and
// delegate as OpenHybridApp; only the scripted button sequence below is extra.
// Build with monkey.demo.jungle and run with monkeydo. Not the store entry.
class DemoApp extends OHBaseApp {
    var _delegate;
    var _demoStep;
    var _demoTick;
    var _demoFinished;

    function initialize() {
        OHBaseApp.initialize();
        _delegate = null;
        _demoTick = 0;
        _demoFinished = false;
        var saved = controller.getStoreValue(controller.DEMO_KEY);
        _demoStep = (saved instanceof Number) ? saved : 0;
        System.println("OH|demo-step|step=" + _demoStep.toString());
    }

    function getInitialView() {
        var view = new OHView(controller);
        _delegate = new OHDelegate(controller);
        return [view, _delegate];
    }

    function onTimer() as Void {
        controller.tick();
        WatchUi.requestUpdate();
        if (!_demoFinished && _delegate != null) {
            _demoTick = _demoTick + 1;
            demoAdvance();
        }
    }

    function setDemoStep(step) as Void {
        _demoStep = step;
        _demoTick = 0;
        controller.setStoreValue(controller.DEMO_KEY, step);
    }

    function samePhaseFinished(controller) as Boolean {
        return OHProtocol.same(controller.phase(), "finished");
    }

    function demoStalePlanAttempt() as Void {
        // Same session/rev as the accepted fixture: must be ignored.
        var old = OHProtocol.fixturePlan(controller.nowSeconds());
        old["rev"] = 1;
        old["title"] = "STALE REPLACEMENT";
        if (controller.plan() == null) {
            System.println("OH|demo-stale-plan|skipped-no-plan");
            return;
        }
        var accepted = controller.handleIncoming(old);
        var title = (controller.plan() != null) ? controller.plan()["title"] : "-";
        System.println("OH|demo-stale-plan|accepted=" + (accepted ? "yes" : "no")
            + "|title=" + title);
    }

    function demoAdvance() as Void {
        if (_demoStep == 0) {
            if (_demoTick == 1) {
                controller.logState("demo-waiting");
            } else if (_demoTick == 2) {
                // An old plan rev 1 arrives first: accepted but shown STALE.
                var stale = OHProtocol.fixturePlan(controller.nowSeconds() - 25200);
                stale["rev"] = 1;
                stale["title"] = "Upper A (old)";
                controller.handleIncoming(stale);
                controller.logState("demo-stale-ready");
            } else if (_demoTick == 3) {
                // Fresh plan rev 2 updates the ready plan; stale rev 1 is ignored.
                var fresh = OHProtocol.fixturePlan(controller.nowSeconds());
                fresh["rev"] = 2;
                fresh["title"] = "Upper A";
                controller.handleIncoming(fresh);
                controller.logState("demo-ready");
            } else if (_demoTick == 4) {
                _delegate.onSelect(); // Start workout
                controller.logState("demo-active");
            } else if (_demoTick == 5) {
                _delegate.onPreviousPage(); // weight 60 -> 62.5 kg
                controller.logState("demo-weight-changed");
            } else if (_demoTick == 6) {
                _delegate.onMenu(); // open options; first item is Edit reps
            } else if (_demoTick == 7) {
                _delegate.onSelect(); // Edit reps
                controller.logState("demo-edit-reps");
            } else if (_demoTick == 8) {
                _delegate.onPreviousPage(); // reps 8 -> 9
                controller.logState("demo-reps-changed");
            } else if (_demoTick == 9) {
                _delegate.onSelect(); // save edited reps
                controller.logState("demo-edit-saved");
            } else if (_demoTick == 10) {
                _delegate.onSelect(); // log set, start rest
                controller.logState("demo-resting");
                setDemoStep(1);
                _demoFinished = true;
            }
        } else if (_demoStep == 1) {
            if (_demoTick == 1) {
                controller.logState("demo-restored-resting");
            } else if (_demoTick == 2) {
                _delegate.onSelect(); // skip rest -> active, next set
                controller.logState("demo-rest-skipped");
            } else if (_demoTick == 3) {
                _delegate.onMenu();
                _delegate.onNextPage(); // Edit weight
                _delegate.onNextPage(); // Previous exercise
                _delegate.onNextPage(); // Next exercise
                controller.logState("demo-next-ex-menu");
            } else if (_demoTick == 4) {
                _delegate.onSelect(); // choose Next exercise -> Dumbbell Row
                controller.logState("demo-exercise-moved");
            } else if (_demoTick == 5) {
                _delegate.onSelect(); // log Dumbbell Row set 1
                controller.logState("demo-row-logged");
            } else if (_demoTick == 6) {
                _delegate.onSelect(); // skip rest
                controller.logState("demo-row-rest-skipped");
            } else if (_demoTick == 7) {
                _delegate.onMenu();
                for (var i = 0; i < 7; i++) { _delegate.onNextPage(); }
                controller.logState("demo-finish-menu");
            } else if (_demoTick == 8) {
                _delegate.onSelect(); // choose Finish & review
                controller.logState("demo-review");
            } else if (_demoTick == 11) {
                _delegate.onSelect(); // Finish & save -> pending sync
                controller.logState("demo-finished-pending");
                setDemoStep(2);
                _demoFinished = true;
            }
        } else if (_demoStep == 2) {
            if (controller.plan() == null || !samePhaseFinished(controller)) {
                if (_demoTick == 1) {
                    System.println("OH|demo-step2|missing-finished-state");
                    _demoFinished = true;
                }
                return;
            }
            if (_demoTick == 1) {
                controller.logState("demo-restored-pending");
            } else if (_demoTick == 3) {
                var plan = controller.plan();
                var staleAck = {
                    "v" => 1, "t" => "ack", "sid" => plan["sid"],
                    "rev" => 1, "ts" => controller.nowSeconds(),
                    "ok" => true
                };
                var acceptedStale = controller.handleIncoming(staleAck);
                System.println("OH|demo-stale-ack|accepted=" + (acceptedStale ? "yes" : "no"));
            } else if (_demoTick == 5) {
                var plan = controller.plan();
                var ack = {
                    "v" => 1, "t" => "ack", "sid" => plan["sid"],
                    "rev" => controller.state()["finalRev"], "ts" => controller.nowSeconds(),
                    "ok" => true
                };
                // Synthetic confirmation injected for the simulator screen test;
                // transport round trip is tested separately.
                var accepted = controller.handleIncoming(ack);
                System.println("OH|demo-ack-injected|accepted=" + (accepted ? "yes" : "no"));
                controller.logState("demo-synced");
                setDemoStep(3);
                _demoFinished = true;
            }
        }
    }
}

// Tethered-simulator round-trip build. It waits for a plan delivered through
// Communications.registerForPhoneAppMessages, drives the same delegate path,
// finishes, and waits for the phone's ack through Communications.transmit.
// Uses its own app id so its local Application.Storage is isolated.
class PhoneDemoApp extends OHBaseApp {
    var _delegate;
    var _step;
    var _waitingLogged;
    var _driving;
    var _done;

    function initialize() {
        OHBaseApp.initialize();
        _delegate = null;
        _step = 0;
        _waitingLogged = false;
        _driving = false;
        _done = false;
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
        var phase = controller.phase();
        if (OHProtocol.same(phase, "waiting")) {
            if (!_waitingLogged) {
                controller.logState("phone-demo-waiting");
                _waitingLogged = true;
            }
            return;
        }
        if (!_driving) {
            if (!OHProtocol.same(phase, "ready")) { return; }
            _driving = true;
            _waitingLogged = false;
            _step = 0;
        }
        if (_step == 0) {
            controller.logState("phone-demo-ready");
            _delegate.onSelect(); // start
            controller.logState("phone-demo-active");
        } else if (_step == 1) {
            _delegate.onPreviousPage(); // weight +2.5
            controller.logState("phone-demo-weight");
        } else if (_step == 2) {
            _delegate.onMenu();
        } else if (_step == 3) {
            _delegate.onSelect(); // Edit reps
        } else if (_step == 4) {
            _delegate.onPreviousPage(); // reps +1
        } else if (_step == 5) {
            _delegate.onSelect(); // save reps
        } else if (_step == 6) {
            _delegate.onSelect(); // log set -> resting
            controller.logState("phone-demo-logged");
        } else if (_step == 7) {
            _delegate.onSelect(); // skip rest -> active
        } else if (_step == 8) {
            _delegate.onMenu();
            _delegate.onNextPage();
            _delegate.onNextPage();
            _delegate.onNextPage();
        } else if (_step == 9) {
            _delegate.onSelect(); // next exercise
            controller.logState("phone-demo-row");
        } else if (_step == 10) {
            _delegate.onSelect(); // log Row set -> resting
        } else if (_step == 11) {
            _delegate.onSelect(); // skip rest
        } else if (_step == 12) {
            _delegate.onMenu();
            for (var i = 0; i < 7; i++) { _delegate.onNextPage(); }
        } else if (_step == 13) {
            _delegate.onSelect(); // Finish & review
            controller.logState("phone-demo-review");
        } else if (_step == 14) {
            _delegate.onSelect(); // Finish & save -> tx done
            controller.logState("phone-demo-finished");
            _done = true;
            return;
        }
        _step = _step + 1;
    }
}

// Edge-flow simulator build: lb plan, add set, skip set, correct logged set.
class EdgeDemoApp extends OHBaseApp {
    var _delegate;
    var _step;
    var _injected;
    var _done;

    function initialize() {
        OHBaseApp.initialize();
        _delegate = null;
        _step = 0;
        _injected = false;
        _done = false;
    }

    function getInitialView() {
        var view = new OHView(controller);
        _delegate = new OHDelegate(controller);
        return [view, _delegate];
    }

    function edgePlan() {
        return {
            "v" => 1, "t" => "plan", "sid" => "str_edge_lb", "rev" => 1,
            "ts" => controller.nowSeconds(), "unit" => "lb", "title" => "Edge LB",
            "ex" => [
                { "n" => "Bench Press", "rest" => 30, "s" => [
                    { "r" => 8, "w" => 135.0 }, { "r" => 8, "w" => 135.0 }
                ] },
                { "n" => "Dumbbell Row", "rest" => 20, "s" => [
                    { "r" => 10, "w" => 60.0 }, { "r" => 10, "w" => 60.0 }
                ] }
            ]
        };
    }

    function onTimer() as Void {
        controller.tick();
        WatchUi.requestUpdate();
        if (_delegate == null || _done) { return; }
        var phase = controller.phase();
        if (!_injected) {
            if (!OHProtocol.same(phase, "waiting")) { return; }
            _injected = true;
            controller.handleIncoming(edgePlan());
            controller.logState("edge-plan-lb");
            return;
        }
        if (!OHProtocol.same(phase, "ready") && _step == 0) { return; }
        if (_step == 0) { _delegate.onSelect(); controller.logState("edge-active-lb"); }
        else if (_step == 1) { _delegate.onPreviousPage(); controller.logState("edge-weight-up"); }
        else if (_step == 2) { _delegate.onSelect(); controller.logState("edge-log-first"); }
        else if (_step == 3) { _delegate.onSelect(); } // skip rest
        else if (_step == 4) {
            _delegate.onMenu();
            for (var i = 0; i < 6; i++) { _delegate.onNextPage(); }
            _delegate.onSelect(); // Correct logged set
            controller.logState("edge-logged-list");
        }
        else if (_step == 5) { _delegate.onSelect(); controller.logState("edge-correct-open"); }
        else if (_step == 6) { _delegate.onPreviousPage(); } // weight +5
        else if (_step == 7) { _delegate.onSelect(); } // next field reps
        else if (_step == 8) { _delegate.onPreviousPage(); } // reps +1
        else if (_step == 9) { _delegate.onSelect(); controller.logState("edge-corrected"); }
        else if (_step == 10) {
            _delegate.onMenu();
            for (var i = 0; i < 5; i++) { _delegate.onNextPage(); }
            _delegate.onSelect(); // Skip set
            controller.logState("edge-skipped");
        }
        else if (_step == 11) {
            _delegate.onMenu();
            for (var i = 0; i < 4; i++) { _delegate.onNextPage(); }
            _delegate.onSelect(); // Add set
            controller.logState("edge-added");
        }
        else if (_step == 12) { _delegate.onSelect(); controller.logState("edge-log-added"); }
        else if (_step == 13) { _delegate.onSelect(); } // skip rest
        else if (_step == 14) {
            _delegate.onMenu();
            for (var i = 0; i < 7; i++) { _delegate.onNextPage(); }
            _delegate.onSelect(); // Finish & review
            controller.logState("edge-review");
        }
        else if (_step == 15) {
            _delegate.onSelect(); // Finish & save
            controller.logState("edge-finished");
            _done = true;
            return;
        }
        _step = _step + 1;
    }
}
