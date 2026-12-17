import Toybox.Activity;
import Toybox.ActivityMonitor;
import Toybox.ActivityRecording;
import Toybox.Attention;
import Toybox.Communications;
import Toybox.Lang;
import Toybox.System;
import Toybox.Time;

// Optional Garmin FIT activity recording + sensor feedback for fr255m.
// Recording is best-effort: a recorder failure never blocks logging or saving
// the OpenHybrid workout locally. Only one FIT session is saved per workout.
class OHRecorder {
    var _session;
    var _recording;
    var _enabled;

    function initialize() {
        _session = null;
        _recording = false;
        _enabled = true;
    }

    function configure(enabled) {
        _enabled = enabled == true;
    }

    function isEnabled() {
        return _enabled;
    }

    function isRecording() {
        return _recording;
    }

    function start(name) {
        if (!_enabled) { return false; }
        if (_session != null) { return _recording; }
        try {
            if (!(Toybox has :ActivityRecording)) {
                System.println("OH|rec|unsupported");
                return false;
            }
            var sport = ActivityRecording.SPORT_TRAINING;
            var subSport = ActivityRecording.SUB_SPORT_STRENGTH_TRAINING;
            _session = ActivityRecording.createSession({
                :name => "OH Strength",
                :sport => sport,
                :subSport => subSport
            });
            if (_session == null) {
                System.println("OH|rec|null");
                return false;
            }
            _recording = _session.start();
            if (_recording == null) { _recording = false; }
            System.println("OH|rec|start|ok=" + (_recording ? "yes" : "no"));
            return _recording;
        } catch (e) {
            System.println("OH|rec|start-error|" + e.toString());
            _session = null;
            _recording = false;
            return false;
        }
    }

    function pause() {
        if (_session == null || !_recording) { return false; }
        try {
            _session.stop();
            _recording = false;
            System.println("OH|rec|pause");
            return true;
        } catch (e) {
            System.println("OH|rec|pause-error|" + e.toString());
            return false;
        }
    }

    function resume() {
        if (_session == null || _recording) { return false; }
        try {
            var ok = _session.start();
            _recording = ok == true;
            System.println("OH|rec|resume|ok=" + (_recording ? "yes" : "no"));
            return _recording;
        } catch (e) {
            System.println("OH|rec|resume-error|" + e.toString());
            return false;
        }
    }

    function addLap() {
        if (_session == null || !_recording) { return false; }
        try {
            var ok = _session.addLap();
            if (ok == true) { System.println("OH|rec|lap"); return true; }
            return false;
        } catch (e) {
            System.println("OH|rec|lap-error|" + e.toString());
            return false;
        }
    }

    function finish() {
        if (_session == null) { return false; }
        var saved = false;
        try {
            if (_recording) { _session.stop(); }
            saved = _session.save() == true;
        } catch (e) {
            System.println("OH|rec|save-error|" + e.toString());
            saved = false;
        }
        _session = null;
        _recording = false;
        System.println("OH|rec|save|ok=" + (saved ? "yes" : "no"));
        return saved;
    }

    function discard() {
        if (_session == null) { return false; }
        try {
            if (_recording) { _session.stop(); }
            _session.discard();
        } catch (e) {
            System.println("OH|rec|discard-error|" + e.toString());
        }
        _session = null;
        _recording = false;
        System.println("OH|rec|discard");
        return true;
    }
}

// Heart rate: prefer the live activity sensor while FIT recording is active,
// then fall back to the documented ActivityMonitor history. Returns null when
// no fresh valid sample exists so the UI shows "--" rather than stale data.
module OHHeartRate {
    function validBpm(value) {
        if (!OHProtocol.isInteger(value)) { return null; }
        var bpm = value.toNumber();
        if (bpm < 20 || bpm > 250) { return null; }
        return bpm;
    }

    function read(recording, nowSeconds) {
        try {
            if (recording && (Toybox has :Activity)) {
                var info = Activity.getActivityInfo();
                if (info != null && (info has :currentHeartRate)) {
                    var hr = info.currentHeartRate;
                    var bpm = validBpm(hr);
                    if (bpm != null) { return bpm; }
                }
            }
        } catch (e) {
            // Fall through to ActivityMonitor.
        }
        try {
            if (Toybox has :ActivityMonitor && ActivityMonitor has :getHeartRateHistory) {
                var iterator = ActivityMonitor.getHeartRateHistory(1, true);
                if (iterator != null) {
                    var sample = iterator.next();
                    if (sample != null && sample.heartRate != null) {
                        var value = sample.heartRate;
                        if (OHProtocol.isInteger(value) && value.toNumber() != ActivityMonitor.INVALID_HR_SAMPLE) {
                            var sampleWhen = null;
                            if (sample has :when) { sampleWhen = sample.when; }
                            if (sampleWhen == null) {
                                return validBpm(value);
                            }
                            var age = nowSeconds - sampleWhen.value();
                            if (age <= 30 && age >= -300) {
                                return validBpm(value);
                            }
                        }
                    }
                }
            }
        } catch (e) {
            return null;
        }
        return null;
    }
}

module OHFeedback {
    function vibrateShort() {
        try {
            if (Toybox has :Attention && Attention has :vibrate) {
                Attention.vibrate([new Attention.VibeProfile(50, 180)]);
            }
        } catch (e) {
            // Haptics are best-effort.
        }
    }

    function vibrateWarning() {
        try {
            if (Toybox has :Attention && Attention has :vibrate) {
                Attention.vibrate([new Attention.VibeProfile(40, 120)]);
            }
        } catch (e) {
        }
    }

    function vibrateRestDone() {
        try {
            if (Toybox has :Attention && Attention has :vibrate) {
                Attention.vibrate([
                    new Attention.VibeProfile(70, 320),
                    new Attention.VibeProfile(0, 120),
                    new Attention.VibeProfile(70, 320)
                ]);
            }
        } catch (e) {
        }
    }
}

class OHSendListener extends Communications.ConnectionListener {
    var _tag;
    var _onDone;

    function initialize(tag, onDone) {
        Communications.ConnectionListener.initialize();
        _tag = tag;
        _onDone = onDone;
    }

    function onComplete() as Void {
        System.println("OH|tx-ok|" + _tag);
        if (_onDone != null) { _onDone.invoke(_tag, true); }
    }

    function onError() as Void {
        System.println("OH|tx-err|" + _tag);
        if (_onDone != null) { _onDone.invoke(_tag, false); }
    }
}
