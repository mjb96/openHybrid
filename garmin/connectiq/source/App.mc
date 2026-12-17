import Toybox.Application;
import Toybox.Communications;
import Toybox.Lang;
import Toybox.System;
import Toybox.Time;
import Toybox.Timer;
import Toybox.WatchUi;

class OHDelegate extends WatchUi.BehaviorDelegate {
    var _c;
    var _holdTimer;
    var _repeatTimer;
    var _holdDir;
    var _holdCount;
    var _holdLongHandled;
    var _lastMenuCallMs;

    function initialize(controller) {
        BehaviorDelegate.initialize();
        _c = controller;
        _holdDir = 0;
        _holdCount = 0;
        _holdLongHandled = false;
        _lastMenuCallMs = -2000;
        _holdTimer = new Timer.Timer();
        _repeatTimer = new Timer.Timer();
    }

    function onSelect() as Boolean {
        stopHold();
        _c.handleSelect();
        WatchUi.requestUpdate();
        return true;
    }

    function onBack() as Boolean {
        stopHold();
        var handled = _c.handleBack();
        WatchUi.requestUpdate();
        return handled;
    }

    // Behavior fallbacks (also used by scripted simulator journeys).
    function onPreviousPage() as Boolean {
        if (_holdDir == 0) {
            _c.handleUp(1);
            WatchUi.requestUpdate();
        }
        return true;
    }

    function onNextPage() as Boolean {
        if (_holdDir == 0) {
            _c.handleDown(1);
            WatchUi.requestUpdate();
        }
        return true;
    }

    function onMenu() as Boolean {
        // In edit/list overlays hold-UP repeats the focused control; on
        // primary screens it invokes the Garmin menu behavior.
        if (_c.repeatUpMode()) { return true; }
        invokeMenu();
        return true;
    }

    function invokeMenu() {
        var now = System.getTimer();
        if (now - _lastMenuCallMs < 450) { return; }
        _lastMenuCallMs = now;
        _c.handleMenu();
        WatchUi.requestUpdate();
    }

    // UP/DOWN are handled at the press/release level so a long press can
    // either repeat an edit/value or open Options without changing the
    // selection first. All other keys (START, BACK, LIGHT) stay with the
    // platform behavior mapping; LIGHT is never intercepted.
    function onKeyPressed(keyEvent as WatchUi.KeyEvent) as Boolean {
        var key = keyEvent.getKey();
        if (key == WatchUi.KEY_UP) { startUp(); return true; }
        if (key == WatchUi.KEY_DOWN) { startDown(); return true; }
        return false;
    }

    function onKeyReleased(keyEvent as WatchUi.KeyEvent) as Boolean {
        var key = keyEvent.getKey();
        if (key == WatchUi.KEY_UP) { releaseUp(); return true; }
        if (key == WatchUi.KEY_DOWN) { releaseDown(); return true; }
        return false;
    }

    function startUp() {
        if (_holdDir != 0) { return; }
        stopTimers();
        _holdDir = 1;
        _holdCount = 0;
        _holdLongHandled = false;
        if (_c.repeatUpMode()) {
            _c.handleUp(1);
            WatchUi.requestUpdate();
            _holdTimer.start(method(:beginRepeat), 460, false);
        } else {
            _holdTimer.start(method(:menuOnHold), 520, false);
        }
    }

    function startDown() {
        if (_holdDir != 0) { return; }
        stopTimers();
        _holdDir = -1;
        _holdCount = 0;
        _holdLongHandled = false;
        _c.handleDown(1);
        WatchUi.requestUpdate();
        if (_c.repeatDownMode()) {
            _holdTimer.start(method(:beginRepeat), 460, false);
        }
    }

    function releaseUp() {
        var dir = _holdDir;
        var handled = _holdLongHandled;
        stopHold();
        if (dir == 1 && !handled && !_c.repeatUpMode() && !_c.same(_c.ui()["mode"], "menu")) {
            _c.handleUp(1);
            WatchUi.requestUpdate();
        }
    }

    function releaseDown() {
        if (_holdDir == -1) { stopHold(); }
    }

    function menuOnHold() {
        if (_holdDir != 1) { return; }
        _holdLongHandled = true;
        invokeMenu();
    }

    function beginRepeat() {
        if (_holdDir == 0) { return; }
        _repeatTimer.start(method(:repeatTick), 120, true);
    }

    function repeatTick() {
        if (_holdDir == 0) { stopTimers(); return; }
        _holdCount = _holdCount + 1;
        var factor = 1;
        if (_c.repeatAccelerates()) {
            if (_holdCount > 8) { factor = 4; }
            else if (_holdCount > 4) { factor = 2; }
        }
        if (_holdDir > 0) { _c.handleUp(factor); } else { _c.handleDown(factor); }
        WatchUi.requestUpdate();
    }

    function stopTimers() {
        _holdTimer.stop();
        _repeatTimer.stop();
    }

    function stopHold() {
        _holdDir = 0;
        _holdCount = 0;
        _holdLongHandled = false;
        stopTimers();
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
