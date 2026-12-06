export function humanDelay() {
    return 800 + Math.floor(Math.random() * 700);
}

export function createSendCmd(messageType) {
    messageType = messageType || 'COR3_AUTOJOB_CMD';
    return function sendCmd(cmd, data) {
        window.postMessage({ type: messageType, cmd: cmd, data: data || {} }, '*');
    };
}

var _mcChannel = typeof MessageChannel !== 'undefined' ? new MessageChannel() : null;
var _mcCallbacks = [];
if (_mcChannel) {
    _mcChannel.port1.onmessage = function () {
        var cbs = _mcCallbacks.slice();
        _mcCallbacks.length = 0;
        for (var i = 0; i < cbs.length; i++) cbs[i]();
    };
}

export function nextTick(fn) {
    if (_mcChannel) {
        _mcCallbacks.push(fn);
        _mcChannel.port2.postMessage(0);
    } else {
        setTimeout(fn, 0);
    }
}

var _safeTimeoutId = 0;
var _safeTimeouts = {};

export function safeTimeout(fn, ms) {
    var id = ++_safeTimeoutId;
    var timerId = setTimeout(function () {
        if (!_safeTimeouts[id]) return;
        delete _safeTimeouts[id];
        fn();
    }, Math.max(0, ms || 0));
    _safeTimeouts[id] = timerId;
    return id;
}

export function safeClearTimeout(id) {
    var timerId = _safeTimeouts[id];
    if (timerId) {
        clearTimeout(timerId);
        delete _safeTimeouts[id];
    }
}

export function createDelay(abortFlagFn) {
    return function delay(ms) {
        return new Promise(function (resolve, reject) {
            if (abortFlagFn && abortFlagFn()) { reject(new Error('Aborted')); return; }
            var target = Date.now() + (ms || 0);
            var timerId = null;
            function check() {
                if (abortFlagFn && abortFlagFn()) { reject(new Error('Aborted')); return; }
                var remaining = target - Date.now();
                if (remaining <= 0) { resolve(); return; }
                timerId = setTimeout(check, Math.min(remaining, 500));
            }
            var initialRem = target - Date.now();
            if (initialRem <= 0) { resolve(); return; }
            timerId = setTimeout(check, Math.min(initialRem, 500));
        });
    };
}

export function createWaitForEvent(abortFlagFn) {
    return function waitForEvent(eventType, timeoutMs) {
        timeoutMs = timeoutMs || 15000;
        return new Promise(function (resolve, reject) {
            if (abortFlagFn && abortFlagFn()) { reject(new Error('Aborted')); return; }
            var done = false;
            var deadline = Date.now() + timeoutMs;
            var pollTimer = null;
            function cleanup() {
                window.removeEventListener('message', handler);
                if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
            }
            function handler(evt) {
                if (evt.data && evt.data.type === eventType) {
                    if (done) return;
                    done = true;
                    cleanup();
                    resolve(evt.data);
                }
            }
            window.addEventListener('message', handler);
            function checkTimeout() {
                if (done) return;
                if (abortFlagFn && abortFlagFn()) {
                    done = true;
                    cleanup();
                    reject(new Error('Aborted'));
                    return;
                }
                var remaining = deadline - Date.now();
                if (remaining <= 0) {
                    done = true;
                    cleanup();
                    reject(new Error('Timeout waiting for ' + eventType));
                    return;
                }
                pollTimer = setTimeout(checkTimeout, Math.min(remaining, 250));
            }
            pollTimer = setTimeout(checkTimeout, Math.min(timeoutMs, 250));
        });
    };
}

export function createLogger(prefix, messageType) {
    return function log(msg, level) {
        level = level || 'info';
        console.log(prefix, msg);
        window.postMessage({ type: messageType, msg: msg, level: level }, '*');
    };
}
