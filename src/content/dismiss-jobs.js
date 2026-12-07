// Dismiss failed market jobs (manual batch cleanup + auto-dismiss toggle)

import { isContextValid, _automationEnqueue, _automationFinish, _automationQueueStatus } from './helpers.js';
import { setMarketRefreshInProgress, setAutoUpdateMarketsLastRefresh } from './auto-update-markets.js';
import { MARKET_IDS } from '../shared/server-constants.js';

const STORAGE_KEYS = {
    home: 'marketData',
    dark: 'darkMarketData',
    soyuz: 'soyuzMarketData',
    usol: 'usolMarketData'
};

const REFRESH_TYPES = {
    home: 'COR3_REFRESH_MARKET',
    dark: 'COR3_REFRESH_DARK_MARKET',
    soyuz: 'COR3_REFRESH_SOYUZ_MARKET',
    usol: 'COR3_REFRESH_USOL_MARKET'
};

const MARKET_ID_TO_KEY = Object.fromEntries(
    Object.entries(MARKET_IDS).map(([k, v]) => [v, k])
);

const AUTO_DISMISS_COOLDOWN_MS = 60 * 1000;
const _autoDismissedJobIds = new Map();
let _autoDismissFailedJobs = false;

function pruneCooldownMap(now) {
    for (const [id, ts] of _autoDismissedJobIds) {
        if (now - ts > AUTO_DISMISS_COOLDOWN_MS) _autoDismissedJobIds.delete(id);
    }
}

/**
 * Enqueue dismissal of failed jobs across one or all markets.
 * @param {Array<{marketId: string, jobId: string, marketKey?: string}>} jobs
 * @param {string} marketKey - 'home' | 'dark' | 'soyuz' | 'usol' | 'all'
 * @param {{ skipRefresh?: boolean }} [options]
 * @returns {{ queueResult: string, queueStatus: { active: string|null, queued: string[] } }}
 */
export function enqueueDismissFailedJobs(jobs, marketKey, options = {}) {
    const dismissJobs = Array.isArray(jobs) ? jobs : [];
    const skipRefresh = !!options.skipRefresh;

    const queueResult = _automationEnqueue('clear-failed-jobs', function () {
        (async function () {
            try {
                const touchedKeys = new Set();
                for (let i = 0; i < dismissJobs.length; i++) {
                    const item = dismissJobs[i];
                    if (!item || !item.marketId || !item.jobId) continue;

                    window.postMessage({
                        type: 'COR3_AUTOJOB_CMD',
                        cmd: 'job.dismiss',
                        data: { marketId: item.marketId, jobId: item.jobId }
                    }, '*');

                    const key = item.marketKey || MARKET_ID_TO_KEY[item.marketId] || marketKey;
                    const storageKey = STORAGE_KEYS[key];
                    if (storageKey) {
                        touchedKeys.add(key);
                        const fresh = await chrome.storage.local.get(storageKey);
                        const freshMd = fresh[storageKey];
                        if (freshMd && Array.isArray(freshMd.recentJobs)) {
                            freshMd.recentJobs = freshMd.recentJobs.filter(j => j.id !== item.jobId);
                            await chrome.storage.local.set({ [storageKey]: freshMd });
                        }
                    }

                    await new Promise(r => setTimeout(r, 500));
                }

                if (!skipRefresh && dismissJobs.length > 0) {
                    await new Promise(r => setTimeout(r, 1500));
                    const singleKey = touchedKeys.size === 1 ? [...touchedKeys][0] : (REFRESH_TYPES[marketKey] ? marketKey : null);
                    const refreshMsg = (marketKey !== 'all' && singleKey && REFRESH_TYPES[singleKey])
                        ? REFRESH_TYPES[singleKey]
                        : 'COR3_REFRESH_ALL_MARKETS_SEQ';

                    setMarketRefreshInProgress(true);
                    setAutoUpdateMarketsLastRefresh(Date.now());
                    setTimeout(() => setMarketRefreshInProgress(false), 10000);
                    window.postMessage({ type: refreshMsg }, '*');
                }
            } catch (e) {
                console.log('[COR3 Helper] dismissFailedJobs error:', e);
            } finally {
                _automationFinish('clear-failed-jobs');
            }
        })();
    });

    return { queueResult, queueStatus: _automationQueueStatus() };
}

/**
 * Auto-dismiss failed jobs when fresh market data arrives if the setting is enabled.
 * @param {string} marketKey
 * @param {object} marketData
 */
export function checkAutoDismissForMarket(marketKey, marketData) {
    if (!_autoDismissFailedJobs || !isContextValid()) return;
    if (!marketData || !Array.isArray(marketData.recentJobs)) return;

    const marketId = MARKET_IDS[marketKey];
    if (!marketId) return;

    const now = Date.now();
    pruneCooldownMap(now);

    const toDismiss = [];
    for (const job of marketData.recentJobs) {
        if (job && job.status === 'FAILED' && job.id && !_autoDismissedJobIds.has(job.id)) {
            _autoDismissedJobIds.set(job.id, now);
            toDismiss.push({ marketId, jobId: job.id, marketKey });
        }
    }

    if (toDismiss.length > 0) {
        console.log(`[COR3 Helper] Auto-dismissing ${toDismiss.length} failed job(s) on ${marketKey}`);
        enqueueDismissFailedJobs(toDismiss, marketKey, { skipRefresh: true });
    }
}

/**
 * Scan all cached market data and dismiss any FAILED jobs immediately.
 */
export function sweepAllCachedFailedJobs() {
    if (!isContextValid()) return;
    try {
        chrome.storage.local.get(Object.values(STORAGE_KEYS), (data) => {
            const now = Date.now();
            pruneCooldownMap(now);
            const allFailed = [];
            for (const [marketKey, storageKey] of Object.entries(STORAGE_KEYS)) {
                const md = data[storageKey];
                const marketId = MARKET_IDS[marketKey];
                if (!md || !Array.isArray(md.recentJobs) || !marketId) continue;
                for (const job of md.recentJobs) {
                    if (job && job.status === 'FAILED' && job.id && !_autoDismissedJobIds.has(job.id)) {
                        _autoDismissedJobIds.set(job.id, now);
                        allFailed.push({ marketId, jobId: job.id, marketKey });
                    }
                }
            }
            if (allFailed.length > 0) {
                console.log(`[COR3 Helper] Auto-dismiss sweep: clearing ${allFailed.length} failed job(s)`);
                enqueueDismissFailedJobs(allFailed, 'all', { skipRefresh: false });
            }
        });
    } catch (e) {}
}

// Initialize setting & sync changes from popup
try {
    chrome.storage.sync.get('autoDismissFailedJobs', (data) => {
        _autoDismissFailedJobs = !!data.autoDismissFailedJobs;
        if (_autoDismissFailedJobs) sweepAllCachedFailedJobs();
    });
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'sync' && changes.autoDismissFailedJobs !== undefined) {
            const enabled = !!changes.autoDismissFailedJobs.newValue;
            const wasOff = !_autoDismissFailedJobs;
            _autoDismissFailedJobs = enabled;
            if (enabled && wasOff) sweepAllCachedFailedJobs();
        }
    });
} catch (e) {}
