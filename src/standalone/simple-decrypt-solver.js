// simple-decrypt-solver.js
// Auto-solver for "Simple Decrypt" hacking minigame on cor3.gg
// Injected into MAIN world. Controllable via window.__simpleDecryptSolverAbort flag.
// The game shows a "Decrypt" button, a segmented progress bar, and a percentage label.
// Strategy: click the Decrypt button, then poll until the progress reaches 100% or
// the SimpleDecryptApplication element disappears (game completed).

(function () {
	if (window.__simpleDecryptSolverActive) {
		console.log('\u26a0\ufe0f Simple Decrypt solver is already active. Aborting duplicate initialization.');
		return;
	}
	window.__simpleDecryptSolverActive = true;
	window.__simpleDecryptSolverAbort = false;

	// --- Utilities ------------------------------------------------------------
	const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

	// Post a status message visible in the popup UI
	function postStatus(msg, level) {
		window.postMessage({ type: 'COR3_SIMPLE_DECRYPT_STATUS', message: msg, level: level || 'info' }, '*');
	}

	// --- DOM Detection --------------------------------------------------------

	function findSimpleDecryptApp() {
		var app = document.querySelector(
			'[data-component-name="SimpleDecryptApplication"], ' +
			'[data-sentry-component="SimpleDecryptApplication"]'
		);
		if (app) return app;
		var buttons = document.querySelectorAll('button');
		for (var i = 0; i < buttons.length; i++) {
			var txt = (buttons[i].textContent || '').trim().toLowerCase();
			if (txt === 'decrypt' || txt === 'дешифровать') {
				var parent = buttons[i].parentElement;
				for (var depth = 0; depth < 6 && parent; depth++) {
					var pText = parent.textContent || '';
					if (/DECR[IY]PTION\s+\d+\s*%/i.test(pText) || /Простой дешифратор|Simple Decrypt/i.test(pText)) {
						return parent;
					}
					parent = parent.parentElement;
				}
			}
		}
		return null;
	}

	function findDecryptButton(app) {
		var root = app || document;
		var btn = root.querySelector(
			'[data-sentry-element="DecryptButtonStyled"], ' +
			'button.go1966296074'
		);
		if (btn) return btn;
		var buttons = root.querySelectorAll('button');
		for (var i = 0; i < buttons.length; i++) {
			var txt = (buttons[i].textContent || '').trim().toLowerCase();
			if (txt === 'decrypt' || txt === 'дешифровать') {
				return buttons[i];
			}
		}
		return null;
	}

	// Read the progress percentage from the footer label (e.g. "DECRIPTION 45%")
	function getProgressPercent(app) {
		const label = document.querySelector(
			'[data-sentry-element="FooterCenterLabelStyled"]'
		);
		if (label) {
			const text = label.textContent || '';
			const match = text.match(/(\d+)\s*%/);
			if (match) return parseInt(match[1], 10);
		}
		if (app) {
			const match = (app.textContent || '').match(/DECR[IY]PTION\s+(\d+)\s*%/i);
			if (match) return parseInt(match[1], 10);
		}
		return null;
	}

	// --- Solve one instance of the Simple Decrypt game ------------------------

	async function solveSimpleDecrypt() {
		console.log(
			'%c\uD83D\uDD13 [COR3 Helper] Starting Simple Decrypt solver...',
			'color: #4ec9f3; font-weight: bold'
		);
		postStatus('Simple Decrypt solver started', 'info');

		// Wait briefly for UI to fully render
		await sleep(150);
		if (window.__simpleDecryptSolverAbort) return;

		const app = findSimpleDecryptApp();
		// Find and click the Decrypt button
		const btn = findDecryptButton(app);
		if (!btn) {
			console.log('\uD83D\uDD13 [COR3 Helper] Decrypt button not found');
			postStatus('Decrypt button not found', 'error');
			return;
		}

		btn.click();
		console.log(
			'%c\uD83D\uDD13 [COR3 Helper] Clicked Decrypt button — waiting for progress...',
			'color: #76C1D1'
		);
		postStatus('Clicked Decrypt — waiting for progress...', 'info');

		// Poll until progress reaches 100% or the app disappears
		const startTime = Date.now();
		const MAX_WAIT = 120000; // 2 minute max wait
		let lastPercent = -1;
		let lastClickTime = Date.now();

		while (Date.now() - startTime < MAX_WAIT) {
			if (window.__simpleDecryptSolverAbort) return;

			const currentApp = findSimpleDecryptApp();
			// Check if game closed (decryption completed)
			if (!currentApp) {
				const elapsed = Math.round((Date.now() - startTime) / 1000);
				console.log(
					'%c\uD83D\uDD13 [COR3 Helper] Simple Decrypt completed! (' + elapsed + 's)',
					'color: #8fb24e; font-weight: bold'
				);
				postStatus('Decryption completed! (' + elapsed + 's)', 'success');
				return;
			}

			// Read progress
			const pct = getProgressPercent(currentApp);
			if ((pct === null || pct === 0) && Date.now() - lastClickTime > 1500) {
				const retryBtn = findDecryptButton(currentApp);
				if (retryBtn && !retryBtn.disabled) {
					retryBtn.click();
					lastClickTime = Date.now();
				}
			}
			if (pct !== null && pct !== lastPercent) {
				lastPercent = pct;
				if (pct % 25 === 0 || pct >= 90) {
					console.log(
						'%c\uD83D\uDD13 [COR3 Helper] Decrypt progress: ' + pct + '%',
						'color: #76C1D1'
					);
					postStatus('Decrypting... ' + pct + '%', 'info');
				}
			}

			if (pct !== null && pct >= 100) {
				console.log(
					'%c\uD83D\uDD13 [COR3 Helper] Decrypt reached 100%!',
					'color: #8fb24e; font-weight: bold'
				);
				postStatus('Decryption reached 100%', 'success');
				// Wait a moment for the game to close itself
				await sleep(2000);
				return;
			}

			await sleep(500);
		}

		console.log('\uD83D\uDD13 [COR3 Helper] Simple Decrypt timed out after 2 minutes');
		postStatus('Decryption timed out after 2 minutes', 'error');
	}

	// --- Watcher (continuously watches for SimpleDecrypt app to appear) --------

	var simpleDecryptRunGen = 0;

	async function watchForSimpleDecrypt() {
		var myGen = ++simpleDecryptRunGen;
		console.log(
			'%c\uD83D\uDD13 [COR3 Helper] Simple Decrypt solver watching for minigame...',
			'color: #888; font-style: italic'
		);

		try {
			while (!window.__simpleDecryptSolverAbort && myGen === simpleDecryptRunGen) {
				await sleep(200);
				if (window.__simpleDecryptSolverAbort || myGen !== simpleDecryptRunGen) break;

				const app = findSimpleDecryptApp();
				if (app) {
					console.log(
						'%c\uD83D\uDD13 [COR3 Helper] Simple Decrypt game detected in DOM!',
						'color: #4ec9f3; font-weight: bold'
					);

					// Wait briefly for game to initialize
					await sleep(150);

					if (window.__simpleDecryptSolverAbort || myGen !== simpleDecryptRunGen) break;

					await solveSimpleDecrypt();

					if (window.__simpleDecryptSolverAbort || myGen !== simpleDecryptRunGen) break;

					// Wait for the game app to be removed from DOM
					console.log(
						'%c\u23f3 [COR3 Helper] Waiting for Simple Decrypt game to close...',
						'color: #888; font-style: italic'
					);
					while (!window.__simpleDecryptSolverAbort && myGen === simpleDecryptRunGen && findSimpleDecryptApp()) {
						await sleep(100);
					}

					if (!window.__simpleDecryptSolverAbort && myGen === simpleDecryptRunGen) {
						console.log(
							'%c\uD83D\uDD13 [COR3 Helper] Simple Decrypt game closed. Watching for next one...',
							'color: #888; font-style: italic'
						);
					}
				}
			}
		} finally {
			if (myGen === simpleDecryptRunGen) {
				window.__simpleDecryptSolverActive = false;
				window.__simpleDecryptSolverAbort = false;
				console.log(
					'%c\uD83D\uDED1 [COR3 Helper] Simple Decrypt solver stopped.',
					'color: #ff5555; font-weight: bold'
				);
			}
		}
	}

	// Listen for start/stop messages from content.js
	window.addEventListener('message', function (event) {
		if (event.source !== window) return;
		if (event.data && event.data.type === 'COR3_STOP_SIMPLE_DECRYPT_SOLVER') {
			window.__simpleDecryptSolverAbort = true;
			simpleDecryptRunGen++;
			window.__simpleDecryptSolverActive = false;
		}
		if (event.data && event.data.type === 'COR3_START_SIMPLE_DECRYPT_SOLVER') {
			if (!window.__simpleDecryptSolverActive) {
				window.__simpleDecryptSolverActive = true;
				window.__simpleDecryptSolverAbort = false;
				watchForSimpleDecrypt();
			}
		}
	});

	watchForSimpleDecrypt();
})();
