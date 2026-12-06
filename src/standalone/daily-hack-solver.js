// daily-hack-solver.js
// Fully automated solver for daily hacking minigames on cor3.gg
// Handles both "System Log Integrity" and "Signal Hack" puzzles end-to-end (EN & RU UI).
// Flow: Open daily ops tab -> Detect puzzle -> Start task -> Solve -> Verify -> Close windows.
// Injected into MAIN world. Controllable via window.__dailyHackAbort flag.

(function () {
    if (window.__dailyHackActive) {
        console.log('[COR3 Daily Hack] Solver already active.');
        return;
    }
    window.__dailyHackActive = true;
    window.__dailyHackAbort = false;

    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const hlog = (msg, level) => {
        level = level || 'info';
        console.log('[COR3 Daily Hack] ' + msg);
        window.postMessage({ type: 'COR3_DAILY_HACK_LOG', message: msg }, '*');
    };

    // --- Wait for an element to appear in DOM, with timeout ---
    function waitForEl(selector, timeoutMs, parent) {
        timeoutMs = timeoutMs || 10000;
        parent = parent || document;
        return new Promise((resolve) => {
            const el = parent.querySelector(selector);
            if (el) { resolve(el); return; }
            const observer = new MutationObserver(() => {
                const found = parent.querySelector(selector);
                if (found) { observer.disconnect(); clearTimeout(timer); resolve(found); }
            });
            observer.observe(parent === document ? document.body : parent, { childList: true, subtree: true });
            const timer = setTimeout(() => { observer.disconnect(); resolve(null); }, timeoutMs);
        });
    }

    // --- Wait for a predicate function to return a truthy value ---
    function waitForPredicate(predicate, timeoutMs, parent) {
        timeoutMs = timeoutMs || 10000;
        parent = parent || document;
        return new Promise((resolve) => {
            const initial = predicate();
            if (initial) { resolve(initial); return; }
            const observer = new MutationObserver(() => {
                const found = predicate();
                if (found) { observer.disconnect(); clearTimeout(timer); resolve(found); }
            });
            observer.observe(parent === document ? document.body : parent, { childList: true, subtree: true });
            const timer = setTimeout(() => { observer.disconnect(); resolve(null); }, timeoutMs);
        });
    }

    // --- Wait for animated log entries to finish appearing ---
    async function waitForStableLogEntries(logContainer, maxWaitMs = 5000) {
        const start = Date.now();
        let lastCount = 0;
        let stableSince = Date.now();

        while (Date.now() - start < maxWaitMs) {
            if (window.__dailyHackAbort) return [];
            const entries = Array.from(logContainer.querySelectorAll('.log-entry'));
            if (entries.length !== lastCount) {
                lastCount = entries.length;
                stableSince = Date.now();
            } else if (lastCount >= 4 && Date.now() - stableSince >= 600) {
                return entries;
            }
            await sleep(150);
        }
        return Array.from(logContainer.querySelectorAll('.log-entry'));
    }

    // --- Click helper with React-compatible event dispatch ---
    function click(el) {
        if (!el) return;
        el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    }

    // --- Set React-controlled input value ---
    function setInputValue(input, value) {
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeInputValueSetter.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // --- Morse / Binary maps for Signal Hack ---
    const MORSE_MAP = {
        LLLLL: '0', SLLLL: '1', SSLLL: '2', SSSLL: '3', SSSSL: '4',
        SSSSS: '5', LSSSS: '6', LLSSS: '7', LLLSS: '8', LLLLS: '9'
    };
    const BINARY_MAP = {
        SSSS: '0', SSSL: '1', SSLS: '2', SSLL: '3', SLSS: '4',
        SLSL: '5', SLLS: '6', SLLL: '7', LSSS: '8', LSSL: '9'
    };

    const ENCODING_LABELS = {
        'MORSE': 'Morse Numeric (0-9)',
        'BINARY': 'Binary Numeric'
    };

    // --- System Log Integrity: valid types & statuses ---
    const VALID_TYPES = new Set(['AUTH', 'TEMP-SYNC', 'SCAN', 'ROUTE-CHECK', 'RADIO-TEST', 'PING', 'SYNC']);
    const VALID_STATUSES = new Set(['OK', 'WARN', 'ERROR']);
    const ERROR_LABELS = {
        TIME: 'Time format is incorrect',
        TYPE: 'Event type is incorrect',
        MISSING_SECTOR: 'Missing /sector parameter',
        MISSING_STATUS: 'Missing /status parameter',
        SECTOR_BAD: '/sector parameter is incorrect',
        STATUS_BAD: '/status parameter is incorrect'
    };

    function analyzeLogLine(rawText) {
        const issues = [];
        const text = (rawText || '').trim();
        const timeMatch = text.match(/^\[(\d{2}):(\d{2}):(\d{2})\]\s+/);
        let rest = text;
        if (timeMatch) {
            const h = Number(timeMatch[1]), m = Number(timeMatch[2]), s = Number(timeMatch[3]);
            if (!(Number.isInteger(h) && h >= 0 && h <= 23 && Number.isInteger(m) && m >= 0 && m <= 59 && Number.isInteger(s) && s >= 0 && s <= 59)) issues.push('TIME');
            rest = text.slice(timeMatch[0].length);
        } else {
            issues.push('TIME');
        }
        const typeMatch = rest.match(/^([A-Z-]+)\b/);
        if (typeMatch) {
            if (!VALID_TYPES.has(typeMatch[1])) issues.push('TYPE');
            rest = rest.slice(typeMatch[0].length).trim();
        } else {
            issues.push('TYPE');
        }
        const hasSector = /(^|\s)\/sector=/.test(rest);
        const hasStatus = /(^|\s)\/status=/.test(rest);
        if (!hasSector) issues.push('MISSING_SECTOR');
        if (!hasStatus) issues.push('MISSING_STATUS');
        if (hasSector) {
            const sm = rest.match(/\/sector=([^\s]+)/);
            const sv = sm ? sm[1] : null;
            const sn = sv != null && /^[0-9]+$/.test(sv) ? Number(sv) : NaN;
            if (!(Number.isInteger(sn) && sn >= 1 && sn <= 256)) issues.push('SECTOR_BAD');
        }
        if (hasStatus) {
            const stm = rest.match(/\/status=([^\s]+)/);
            const stv = stm ? stm[1] : null;
            if (!(stv != null && VALID_STATUSES.has(stv))) issues.push('STATUS_BAD');
        }
        return [...new Set(issues)];
    }

    function clickCheckbox(entryEl) {
        const input = entryEl.querySelector('input[type="checkbox"]') ||
                       entryEl.querySelector('.checkbox input') ||
                       entryEl.querySelector('[role="checkbox"]') ||
                       entryEl.querySelector('input');
        if (!input) return false;
        if (input.tagName === 'INPUT' && input.type === 'checkbox') {
            if (!input.checked) {
                input.checked = true;
                input.dispatchEvent(new Event('input', { bubbles: true }));
                input.dispatchEvent(new Event('change', { bubbles: true }));
                input.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            }
            return true;
        }
        input.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        return true;
    }

    function findErrorTypeButton(container, issueKey) {
        const exactLabel = ERROR_LABELS[issueKey] || issueKey;
        const buttons = Array.from(container.querySelectorAll('.error-type-button'));
        const exact = buttons.find(b => (b.textContent || '').trim() === exactLabel);
        if (exact) return exact;

        return buttons.find(b => {
            const t = (b.textContent || '').trim().toLowerCase();
            if (issueKey === 'TIME') return /time|врем/i.test(t);
            if (issueKey === 'TYPE') return /event\s*type|тип/i.test(t);
            if (issueKey === 'MISSING_SECTOR') return /missing|отсутств/i.test(t) && /sector|сектор/i.test(t);
            if (issueKey === 'MISSING_STATUS') return /missing|отсутств/i.test(t) && /status|статус/i.test(t);
            if (issueKey === 'SECTOR_BAD') return /incorrect|некоррект|неверн/i.test(t) && /sector|сектор/i.test(t);
            if (issueKey === 'STATUS_BAD') return /incorrect|некоррект|неверн/i.test(t) && /status|статус/i.test(t);
            return false;
        }) || null;
    }

    // --- Close app windows (decode screen, daily ops) ---
    async function closeAppWindows(count) {
        count = count || 2;
        for (let i = 0; i < count; i++) {
            await sleep(250);
            const closeBtn = document.querySelector('[data-component-name="close-app-btn"]');
            if (closeBtn) {
                click(closeBtn);
                hlog('Closed window ' + (i + 1));
            } else {
                break;
            }
        }
    }

    // =============================================
    // STEP 1: Open Daily Ops tab
    // =============================================
    async function openDailyOpsTab() {
        if (document.querySelector('[data-component-name="DailyOpsStartButton"], [data-component-name="DailyOpsTaskInfoTitle"], .game-center-grid, .pulse-timeline, .log-entries')) {
            return true;
        }
        hlog('Opening Daily Ops tab...');
        let tabItem = document.querySelector('[data-component-name="TabBarItem-019a0c41-b17f-7abc-1234-567890abcde2"]') ||
                      document.querySelector('[data-component-name="TabBarItem-019a0c41-b17f-7abc-1234-567890abcde1"]');
        if (!tabItem) {
            hlog('Could not find Daily Ops tab bar item', 'error');
            return false;
        }
        click(tabItem);
        await sleep(600);
        return true;
    }

    // =============================================
    // STEP 2: Select "Daily Ops" section
    // =============================================
    async function selectDailyOpsSection() {
        if (document.querySelector('[data-component-name="DailyOpsStartButton"], [data-component-name="DailyOpsTaskInfoTitle"], .pulse-timeline, .log-entries')) {
            return true;
        }
        hlog('Selecting Daily Ops section...');
        const dailyOpsBtn = document.querySelector('.game-center-grid button:nth-child(2)');
        if (!dailyOpsBtn) {
            const startBtnCheck = await waitForEl('[data-component-name="DailyOpsStartButton"]', 6000);
            if (startBtnCheck) return true;
            hlog('Could not find Daily Ops section button (.game-center-grid button:nth-child(2))', 'error');
            return false;
        }
        click(dailyOpsBtn);
        hlog('Clicked Daily Ops section');
        await sleep(600);
        return true;
    }

    // =============================================
    // STEP 3: Click "Start Task" button
    // =============================================
    async function clickStartTask() {
        hlog('Waiting for Start Task button...');
        const startBtn = await waitForEl('[data-component-name="DailyOpsStartButton"]', 8000);
        if (!startBtn) {
            hlog('Could not find Start Task button', 'error');
            return false;
        }
        click(startBtn);
        hlog('Clicked Start Task');
        await sleep(500);
        return true;
    }

    // Helper: Find "Get Signal" or "Get Logs" button safely
    function findStartMinigameButton(expectedType) {
        const buttons = Array.from(document.querySelectorAll('button'));
        if (expectedType === 'signal') {
            const byText = buttons.find(b => /^(get\s*signal|получить\s*сигнал)$/i.test((b.textContent || '').trim()));
            if (byText) return byText;
        }
        if (expectedType === 'log') {
            const byText = buttons.find(b => /^(get\s*logs?|получить\s*логи)$/i.test((b.textContent || '').trim()));
            if (byText) return byText;
        }
        return document.querySelector('.go190644802') || null;
    }

    // =============================================
    // Signal Hack — full end-to-end
    // =============================================
    async function solveSignalHackFull() {
        hlog('Signal Hack detected');

        // Step A: Click "Get Signal" if timeline is not already rendered
        if (!document.querySelector('.pulse-timeline')) {
            const getSignalBtn = await waitForPredicate(() => {
                if (document.querySelector('.pulse-timeline')) return 'ALREADY_LOADED';
                return findStartMinigameButton('signal');
            }, 6000);

            if (!getSignalBtn) {
                hlog('Could not find Get Signal button', 'error');
                return false;
            }
            if (getSignalBtn !== 'ALREADY_LOADED') {
                click(getSignalBtn);
                hlog('Clicked Get Signal');
            }
        }

        // Step B: Wait for pulse timeline and decode
        const timeline = await waitForEl('.pulse-timeline', 10000);
        if (!timeline) {
            hlog('Could not find pulse timeline after Get Signal', 'error');
            return false;
        }
        await sleep(250);

        const groups = Array.from(timeline.querySelectorAll('.pulse-group'));
        const pulses = groups.map((g, i) => {
            const isShort = !!g.querySelector('.pulse-bar.short');
            const longCount = g.querySelectorAll('.pulse-bar.long').length;
            if (isShort) return 'S';
            if (longCount >= 3) return 'L';
            const bar = g.querySelector('.pulse-bar');
            if (bar?.classList.contains('short')) return 'S';
            if (bar?.classList.contains('long')) return 'L';
            console.log(`[COR3 Daily Hack] Pulse group #${i} couldn't be classified. Using "?".`);
            return '?';
        });

        const decode = (groupSize, map) => {
            const result = [];
            for (let i = 0; i < pulses.length; i += groupSize) {
                const chunk = pulses.slice(i, i + groupSize);
                if (chunk.length < groupSize) break;
                result.push(map[chunk.join('')] ?? '?');
            }
            return result.join('');
        };

        const morseResult = decode(5, MORSE_MAP);
        const binaryResult = decode(4, BINARY_MAP);
        const countDigits = s => (s.match(/[0-9]/g) || []).length;
        const countUnknown = s => (s.match(/\?/g) || []).length;

        const md = countDigits(morseResult);
        const bd = countDigits(binaryResult);
        let encoding, value;
        if (md === 0 && bd === 0) {
            hlog('Could not decode signal — no valid digits found', 'error');
            return false;
        } else if (md > bd) {
            encoding = 'MORSE';
            value = morseResult;
        } else if (bd > md) {
            encoding = 'BINARY';
            value = binaryResult;
        } else if (countUnknown(morseResult) <= countUnknown(binaryResult)) {
            encoding = 'MORSE';
            value = morseResult;
        } else {
            encoding = 'BINARY';
            value = binaryResult;
        }

        hlog(`Signal Hack → Type: ${encoding}, Value: ${value}`);
        console.log(`[COR3 Daily Hack] Pulses: ${pulses.join(' ')}`);

        // Step C: Click "Select Encoding" (.next-button)
        const selectEncodingBtn = await waitForEl('.next-button', 5000);
        if (!selectEncodingBtn) {
            hlog('Could not find Select Encoding button (.next-button)', 'error');
            return false;
        }
        click(selectEncodingBtn);
        hlog('Clicked Select Encoding');

        // Step D: Choose the correct encoding option
        const targetLabel = ENCODING_LABELS[encoding];
        const chosen = await waitForPredicate(() => {
            const encodingOptions = Array.from(document.querySelectorAll('.encoding-option'));
            for (const opt of encodingOptions) {
                const header = opt.querySelector('.option-header') || opt;
                const text = (header.textContent || '').trim();
                if (text === targetLabel ||
                    (encoding === 'MORSE' && /morse|морзе/i.test(text)) ||
                    (encoding === 'BINARY' && /binary|двоич/i.test(text))) {
                    return opt;
                }
            }
            return null;
        }, 5000);

        if (!chosen) {
            hlog(`Could not find encoding option "${targetLabel}"`, 'error');
            return false;
        }
        click(chosen);
        hlog(`Selected encoding: ${targetLabel}`);
        await sleep(300);

        // Step E: Click "Decode Signal" (.next-button again)
        const decodeBtn = document.querySelector('.next-button');
        if (!decodeBtn) {
            hlog('Could not find Decode Signal button (.next-button)', 'error');
            return false;
        }
        click(decodeBtn);
        hlog('Clicked Decode Signal');

        // Step F: Enter the code value
        const codeInput = await waitForEl('.code-input', 5000);
        if (!codeInput) {
            hlog('Could not find code input (.code-input)', 'error');
            return false;
        }
        setInputValue(codeInput, value);
        hlog(`Entered code: ${value}`);
        await sleep(250);

        // Step G: Click "CONFIRM CODE"
        const confirmBtn = document.querySelector('.submit-button');
        if (!confirmBtn) {
            hlog('Could not find Confirm Code button (.submit-button)', 'error');
            return false;
        }
        click(confirmBtn);
        hlog('Clicked CONFIRM CODE');

        // Step H: Check for result
        const resultTitle = await waitForEl('.result-title', 5000);
        const isSuccess = !!(resultTitle && resultTitle.classList.contains('success'));
        if (isSuccess) {
            hlog('✅ Signal Hack VERIFIED — Success!', 'success');
        } else if (resultTitle) {
            hlog('Signal Hack result: ' + (resultTitle.textContent || '').trim(), 'warn');
        } else {
            hlog('Could not verify result (no .result-title found)', 'warn');
        }

        // Step I: Close windows (decode screen + daily ops)
        await sleep(400);
        await closeAppWindows(3);

        return isSuccess;
    }

    // =============================================
    // System Log Integrity — full end-to-end
    // =============================================
    async function solveSystemLogIntegrityFull() {
        hlog('System Log Integrity detected');

        // Step A: Click "Get Logs" if log entries are not already rendered
        if (!document.querySelector('.log-entries')) {
            const getLogsBtn = await waitForPredicate(() => {
                if (document.querySelector('.log-entries')) return 'ALREADY_LOADED';
                return findStartMinigameButton('log');
            }, 6000);

            if (!getLogsBtn) {
                hlog('Could not find Get Logs button', 'error');
                return false;
            }
            if (getLogsBtn !== 'ALREADY_LOADED') {
                click(getLogsBtn);
                hlog('Clicked Get Logs');
            }
        }

        // Step B: Wait for log container and let all log entries finish animating in
        const logContainer = await waitForEl('.log-entries', 10000);
        if (!logContainer) {
            hlog('Could not find log-entries after Get Logs', 'error');
            return false;
        }

        const entries = await waitForStableLogEntries(logContainer, 5500);
        if (!entries.length) {
            hlog('No .log-entry elements found', 'error');
            return false;
        }

        const analyzed = entries.map(el => {
            const textEl = el.querySelector('span') || el.querySelector('.log-line') || el;
            const text = (textEl?.textContent || '').trim();
            return { el, text, issues: analyzeLogLine(text) };
        }).filter(e => e.issues.length > 0);

        analyzed.sort((a, b) => b.issues.length - a.issues.length);
        const selected = analyzed.slice(0, 2);
        if (selected.length === 0) {
            hlog('No invalid log entries found — puzzle may already be solved', 'warn');
            return false;
        }
        if (selected.length < 2) hlog(`Only found ${selected.length} invalid log(s)`);

        for (const entry of selected) {
            clickCheckbox(entry.el);
        }

        hlog(`Selected ${selected.length} wrong log(s)`);
        selected.forEach((e, i) => {
            console.log(`[SELECTED #${i + 1}] ${e.text}`);
            e.issues.forEach(iss => console.log(`  - ${ERROR_LABELS[iss] || iss}`));
        });

        await sleep(150);

        // Click confirm button
        const confirmSelectionBtn = document.querySelector('.confirm-button');
        if (!confirmSelectionBtn) {
            hlog('Could not find .confirm-button', 'error');
            return false;
        }
        click(confirmSelectionBtn);

        // Handle analysis/fix phase
        const analysisContainer = await waitForEl('.analysis-container', 6000);
        if (!analysisContainer) {
            hlog('Could not find .analysis-container after confirming', 'error');
            return false;
        }

        const blocks = Array.from(analysisContainer.querySelectorAll('.error-analysis-block'));
        if (!blocks.length) {
            hlog('No .error-analysis-block found', 'error');
            return false;
        }

        const issueMap = new Map(selected.map(e => [e.text, e.issues]));

        for (const block of blocks) {
            const lineDisplay = block.querySelector('.log-line-display');
            const lineText = (lineDisplay?.textContent || '').trim();
            let issues = issueMap.get(lineText);
            if (!issues) {
                const match = selected.find(e => e.text === lineText) ||
                              selected.find(e => lineText && e.text && (e.text.includes(lineText) || lineText.includes(e.text)));
                issues = match ? match.issues : null;
            }
            if (!issues || !issues.length) {
                console.log('[COR3 Daily Hack] Could not map analysis block to picked issues:', lineText);
                continue;
            }

            const fixBtn = block.querySelector('.fix-error-button');
            if (fixBtn) {
                click(fixBtn);
                await sleep(60);
                for (const iss of issues) {
                    const errBtn = findErrorTypeButton(block, iss);
                    if (errBtn) {
                        click(errBtn);
                        await sleep(30);
                    } else {
                        console.log('[COR3 Daily Hack] Could not find error-type-button for:', iss);
                    }
                }
                hlog(`Fixed: ${lineText.substring(0, 40)}...`);
            }
        }

        await sleep(400);
        const confirmFixesBtn = document.querySelector('.confirm-button');
        if (!confirmFixesBtn) {
            hlog('Could not find .confirm-button for fixes', 'error');
            return false;
        }
        click(confirmFixesBtn);

        const scanBtn = await waitForEl('.scan-button', 5000);
        if (!scanBtn) {
            hlog('Could not find .scan-button', 'error');
            return false;
        }
        await sleep(200);
        click(scanBtn);

        // Wait for result
        const resultTitle = await waitForEl('.result-title', 5000);
        const isSuccess = !!(resultTitle && resultTitle.classList.contains('success'));
        if (isSuccess) {
            hlog('✅ System Log Integrity VERIFIED — Success!', 'success');
        } else if (resultTitle) {
            hlog('Log Integrity result: ' + (resultTitle.textContent || '').trim(), 'warn');
        }

        // Close windows
        await sleep(400);
        await closeAppWindows(3);

        return isSuccess;
    }

    // =============================================
    // Detect puzzle type from DOM (supports EN & RU)
    // =============================================
    function detectPuzzle() {
        const hackTypeDiv = document.querySelector('[data-component-name="DailyOpsTaskInfoTitle"]');
        if (hackTypeDiv) {
            const titleText = hackTypeDiv.textContent || '';
            if (/System Log Integrity|целостност|системн.*журнал|логи/i.test(titleText)) return 'log';
            if (/Signal Decode|расшифровк.*сигнал|декодирован.*сигнал|signal/i.test(titleText)) return 'signal';
        }

        // Check active minigame DOM elements (NOT shared .go190644802!)
        if (document.querySelector('.pulse-timeline')) return 'signal';
        if (document.querySelector('.log-entries')) return 'log';

        // Check specific button texts
        const buttons = Array.from(document.querySelectorAll('button'));
        if (buttons.some(b => /^(get\s*signal|получить\s*сигнал|play\s*signal)$/i.test((b.textContent || '').trim()))) {
            return 'signal';
        }
        if (buttons.some(b => /^(get\s*logs?|получить\s*логи)$/i.test((b.textContent || '').trim()))) {
            return 'log';
        }

        return null;
    }

    // =============================================
    // Main run — full automation flow with retry
    // =============================================
    const MAX_ATTEMPTS = 3;

    async function attemptSolve() {
        // STEP 1: Open Daily Ops tab
        const tabOpened = await openDailyOpsTab();
        if (!tabOpened || window.__dailyHackAbort) return { success: false, abort: true };

        // STEP 2: Select Daily Ops section
        const sectionSelected = await selectDailyOpsSection();
        if (!sectionSelected || window.__dailyHackAbort) return { success: false, abort: true };

        // STEP 3: Detect puzzle BEFORE clicking Start Task
        hlog('Waiting for puzzle info to appear...');
        let puzzle = null;
        let waited = 0;
        while (!puzzle && waited < 10000 && !window.__dailyHackAbort) {
            puzzle = detectPuzzle();
            if (puzzle) break;
            await sleep(250);
            waited += 250;
        }

        if (window.__dailyHackAbort) return { success: false, abort: true };

        // STEP 4: Click "Start Task" if the Start button is present
        const startBtn = document.querySelector('[data-component-name="DailyOpsStartButton"]');
        if (startBtn) {
            const taskStarted = await clickStartTask();
            if (!taskStarted || window.__dailyHackAbort) return { success: false, abort: true };
        }

        // Fallback detect after Start Task
        if (!puzzle) {
            waited = 0;
            while (!puzzle && waited < 5000 && !window.__dailyHackAbort) {
                puzzle = detectPuzzle();
                if (puzzle) break;
                await sleep(250);
                waited += 250;
            }
        }

        if (window.__dailyHackAbort) return { success: false, abort: true };

        if (!puzzle) {
            hlog('No puzzle detected', 'error');
            return { success: false, abort: false };
        }

        // STEP 5: Solve based on type
        let solved = false;
        try {
            if (puzzle === 'signal') {
                solved = await solveSignalHackFull();
            } else if (puzzle === 'log') {
                solved = await solveSystemLogIntegrityFull();
            }
        } catch (e) {
            hlog('Error: ' + (e.message || e), 'error');
            console.log('[COR3 Daily Hack] Error:', e);
            solved = false;
        }

        return { success: solved === true, abort: false };
    }

    async function run() {
        hlog('Solver started — full automation mode');
        try {
            for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
                if (window.__dailyHackAbort) {
                    hlog('Solver aborted');
                    return;
                }

                if (attempt > 1) {
                    hlog(`Retry attempt ${attempt}/${MAX_ATTEMPTS} — closing windows and restarting...`, 'warn');
                    await closeAppWindows(4);
                    await sleep(2000);
                    if (window.__dailyHackAbort) {
                        hlog('Solver aborted');
                        return;
                    }
                }

                const result = await attemptSolve();

                if (result.abort || window.__dailyHackAbort) {
                    hlog('Solver aborted');
                    return;
                }

                if (result.success) {
                    hlog('✅ Daily hack completed successfully!', 'success');
                    window.postMessage({ type: 'COR3_DAILY_HACK_DISABLE_TOGGLE' }, '*');
                    window.postMessage({ type: 'COR3_FETCH_DAILY_OPS' }, '*');
                    return;
                }

                if (attempt < MAX_ATTEMPTS) {
                    hlog(`Attempt ${attempt}/${MAX_ATTEMPTS} failed — will retry...`, 'warn');
                }
            }

            hlog(`Daily hack failed after ${MAX_ATTEMPTS} attempts — disabling toggle`, 'error');
            window.postMessage({ type: 'COR3_DAILY_HACK_DISABLE_TOGGLE' }, '*');
        } finally {
            cleanup();
        }
    }

    function cleanup() {
        window.__dailyHackActive = false;
        window.__dailyHackAbort = false;
    }

    run();
})();
