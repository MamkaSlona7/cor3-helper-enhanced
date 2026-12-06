import { formatTimeAgo } from './utils.js';

const dailyLastUpdated = document.getElementById('dailyLastUpdated');
const coreMarketLastUpdated = document.getElementById('coreMarketLastUpdated');
const darkMarketLastUpdated = document.getElementById('darkMarketLastUpdated');
const soyuzMarketLastUpdated = document.getElementById('soyuzMarketLastUpdated');
const usolMarketLastUpdated = document.getElementById('usolMarketLastUpdated');
const expeditionLastUpdated = document.getElementById('expeditionLastUpdated');
const decisionLastUpdated = document.getElementById('decisionLastUpdated');
const personalDroneLastUpdated = document.getElementById('personalDroneLastUpdated');
const inventoryLastUpdated = document.getElementById('inventoryLastUpdated');
const archivedExpLastUpdated = document.getElementById('archivedExpLastUpdated');
const mercenariesLastUpdated = document.getElementById('mercenariesLastUpdated');
const loadoutLastUpdated = document.getElementById('loadoutLastUpdated');

const TIMESTAMP_PAIRS = [
    [dailyLastUpdated, 'dailyOpsUpdatedAt'],
    [coreMarketLastUpdated, 'marketDataUpdatedAt'],
    [darkMarketLastUpdated, 'darkMarketDataUpdatedAt'],
    [soyuzMarketLastUpdated, 'soyuzMarketDataUpdatedAt'],
    [usolMarketLastUpdated, 'usolMarketDataUpdatedAt'],
    [expeditionLastUpdated, 'expeditionsDataUpdatedAt'],
    [decisionLastUpdated, 'expeditionsDataUpdatedAt'],
    [personalDroneLastUpdated, 'expeditionsDataUpdatedAt'],
    [inventoryLastUpdated, 'stashDataUpdatedAt'],
    [archivedExpLastUpdated, 'archivedExpeditionsUpdatedAt'],
    [mercenariesLastUpdated, 'mercenariesUpdatedAt'],
    [loadoutLastUpdated, 'loadoutUpdatedAt']
];

const UNIQUE_TS_KEYS = Array.from(new Set(TIMESTAMP_PAIRS.map(([, k]) => k)));

export function refreshAllTimestamps() {
    chrome.storage.local.get(UNIQUE_TS_KEYS, (result) => {
        for (const [el, key] of TIMESTAMP_PAIRS) {
            if (!el) continue;
            const ts = result[key];
            el.textContent = ts ? formatTimeAgo(ts) : '';
        }
    });
}
