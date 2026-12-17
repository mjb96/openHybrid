import Toybox.Application;
import Toybox.Communications;
import Toybox.Lang;
import Toybox.System;
import Toybox.Time;
import Toybox.Timer;
import Toybox.WatchUi;

class OHDelegate extends WatchUi.BehaviorDelegate {
    var _c;
    var _firstHoldTimer;
    var _repeatTimer;
    var _holdDir;
    var _holdCount;

    function initialize(controller) {
        BehaviorDelegate.initialize();
        _c = controller;
        _holdDir = 0;
        _holdCount = 0;
        _firstHoldTimer = new Timer.Timer();
        _repeatTimer = new Timer.Timer();
    }

    function onSelect() as Boolean {
        _c.handleSelect();
        WatchUi.requestUpdate();
        return true;
    }

    function onBack() as Boolean {
        var handled = _c.handleBack();
        WatchUi.requestUpdate();
        return handled;
    }

    function onPreviousPage() as Boolean {
        _c.handleUp(1);
        WatchUi.requestUpdate();
        return true;
    }

    function onNextPage() as Boolean {
        _c.handleDown(1);
        WatchUi.requestUpdate();
        return true;
    }

    function onMenu() as Boolean {
        _c.handleMenu();
        WatchUi.requestUpdate();
        return true;
    }

    function onKey(keyEvent as WatchUi.KeyEvent) as Boolean {
        var key = keyEvent.getKey();
        var type = keyEvent.getType();
        if (key == WatchUi.KEY_UP || key == WatchUi.KEY_DOWN) {
            if (type == WatchUi.PRESS_TYPE_DOWN) {
                startHold(key == WatchUi.KEY_UP ? 1 : -1);
            } else if (type == WatchUi.PRESS_TYPE_UP) {
                stopHold();
            }
            return true;
        }
        return false;
    }

    function startHold(dir) {
        stopHold();
        _holdDir = dir;
        _holdCount = 0;
        if (dir > 0) { _c.handleUp(1); } else { _c.handleDown(1); }
        WatchUi.requestUpdate();
        _firstHoldTimer.start(method(:beginRepeat), 420, false);
    }

    function beginRepeat() {
        if (_holdDir == 0) { return; }
        _repeatTimer.start(method(:repeatTick), 120, true);
    }

    function repeatTick() {
        if (_holdDir == 0) { stopTimers(); return; }
        _holdCount = _holdCount + 1;
        var factor = 1;
        if (_holdCount > 8) { factor = 4; }
        else if (_holdCount > 4) { factor = 2; }
        if (_holdDir > 0) { _c.handleUp(factor); } else { _c.handleDown(factor); }
        WatchUi.requestUpdate();
    }

    function stopTimers() {
        _firstHoldTimer.stop();
        _repeatTimer.stop();
    }

    function stopHold() {
        _holdDir = 0;
        _holdCount = 0;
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
