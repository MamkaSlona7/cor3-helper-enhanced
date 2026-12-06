// Entry point for auto-valuable-seller.
// Thin listener that dispatches to search, seller, and maintenance modes.

import { log, running, setRunning, setForceMaintenanceRunning, _forceMaintenanceRunning, setMode, signalDone } from './state.js';
import { runSearch } from './search-mode.js';
import { runSeller } from './seller-mode.js';
import { forceMaintenanceBatch } from './maintenance.js';

window.addEventListener('message', function (event) {
    if (event.source !== window) return;

    if (event.data && event.data.type === 'COR3_VALUABLE_START_SEARCH') {
        if (running) {
            log('Already running \u2014 ignoring start request', 'warn');
            return;
        }
        setRunning(true);
        setMode('search');
        runSearch().catch(function (err) {
            if (err.message !== 'Stopped') log('Search error: ' + err.message, 'error');
            signalDone();
        });
    }

    if (event.data && event.data.type === 'COR3_VALUABLE_START_SELLER') {
        if (running) {
            log('Already running \u2014 ignoring start request', 'warn');
            return;
        }
        setRunning(true);
        setMode('seller');
        var sServers = event.data.selectedServers || [];
        var sDownloads = event.data.selectedDownloads || [];
        runSeller(sServers, sDownloads).catch(function (err) {
            if (err.message !== 'Stopped') log('Seller error: ' + err.message, 'error');
            signalDone();
        });
    }

    if (event.data && event.data.type === 'COR3_VALUABLE_STOP') {
        if (running || _forceMaintenanceRunning) {
            log('Stopping...', 'warn');
            setRunning(false);
            setForceMaintenanceRunning(false);
        }
    }

    if (event.data && event.data.type === 'COR3_VALUABLE_FORCE_MAINT_STOP') {
        if (_forceMaintenanceRunning || running) {
            log('\ud83d\uded1 Force maintenance cancelled by user', 'warn');
            setForceMaintenanceRunning(false);
            setRunning(false);
        }
    }

    if (event.data && event.data.type === 'COR3_VALUABLE_FORCE_MAINTENANCE_BATCH') {
        if (running || _forceMaintenanceRunning) {
            log('Cannot start force maintenance while another operation is running', 'warn');
            return;
        }
        var fmServers = event.data.servers;
        if (fmServers && fmServers.length > 0) {
            forceMaintenanceBatch(fmServers).catch(function (err) {
                log('Force maintenance error: ' + (err && err.message ? err.message : err), 'error');
                setForceMaintenanceRunning(false);
                setRunning(false);
                window.postMessage({ type: 'COR3_VALUABLE_FORCE_MAINT_DONE', success: false }, '*');
            });
        }
    }
});

log('Auto Valuable Seller engine loaded', 'info');
