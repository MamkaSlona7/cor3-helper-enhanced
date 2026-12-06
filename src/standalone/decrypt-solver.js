// decrypt-solver.js
// Auto-solver for "decrypt" (Config Hack) minigame on cor3.gg
// Injected into MAIN world. Controllable via window.__solverAbort flag.
// Uses Mathematically Optimal DP Decision Tree (Win-Rate Maximizer: 67.9% in <=4 moves).

(function () {
	if (window.__solverActive) {
		console.log('⚠️ Solver is already active. Aborting duplicate initialization.');
		return;
	}
	window.__solverActive = true;
	window.__solverAbort = false;

	// --- Utilities ------------------------------------------------------------
	const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

	// Dispatch a keyboard event on an element
	async function dispatchKey(el, key, keyCode, count = 1) {
		for (let i = 0; i < count; i++) {
			['keydown', 'keypress', 'keyup'].forEach((type) =>
				el.dispatchEvent(
					new KeyboardEvent(type, {
						key: key,
						code: key,
						keyCode: keyCode,
						charCode: type === 'keypress' ? keyCode : 0,
						bubbles: true,
						cancelable: true
					})
				)
			);
			if (count > 1) await sleep(2);
		}
	}

	// Find the hack application container
	function findHackContainer() {
		return document.querySelector('[data-sentry-component="ConfigHackApplication"]') ||
		       document.querySelector('[data-component-name="ConfigHackApplication"]');
	}

	// Read current field values from the ParameterCells buttons
	function getCurrentFieldValues() {
		return [
			...(document.querySelectorAll(
				'[data-sentry-component="ParameterCells"] button[type="button"]'
			) ?? [])
		]
			.filter((btn) => btn.getAttribute('data-sentry-element') !== 'SendButtonStyled')
			.map((btn) => {
				const spans = btn.querySelectorAll('span');
				return spans.length >= 2 ? spans[1].textContent.trim() : null;
			});
	}

	// Submit a guess using arrow key navigation
	async function submitGuess(fields, indices) {
		const container = findHackContainer();
		if (!container) {
			console.log('⚠️ [submitGuess] Hack container not found.');
			return false;
		}

		container.focus();
		await sleep(5);
		await dispatchKey(container, 'ArrowLeft', 37, fields.length);
		await sleep(5);

		for (let f = 0; f < fields.length; f++) {
			if (f > 0) {
				await dispatchKey(container, 'ArrowRight', 39);
				await sleep(5);
			}

			const options = fields[f];
			const targetIdx = indices[f];
			const expectedVal = options[targetIdx];

			for (let retry = 0; retry < 2; retry++) {
				const currentValues = getCurrentFieldValues();
				const currentVal = currentValues[f];
				const currentIdx = options.indexOf(currentVal);

				if (currentIdx === -1) {
					console.log(`⚠️ [submitGuess] Field ${f}: current value "${currentVal}" not found in options [${options.join(', ')}]`);
					return false;
				}

				if (currentIdx === targetIdx) break;

				const numOpts = options.length;
				const downSteps = ((currentIdx - targetIdx) % numOpts + numOpts) % numOpts;
				const upSteps = ((targetIdx - currentIdx) % numOpts + numOpts) % numOpts;

				if (downSteps <= upSteps) {
					await dispatchKey(container, 'ArrowDown', 40, downSteps);
				} else {
					await dispatchKey(container, 'ArrowUp', 38, upSteps);
				}
				await sleep(12);
			}

			const newValues = getCurrentFieldValues();
			const newVal = newValues[f];
			if (newVal !== expectedVal) {
				console.log(`⚠️ [submitGuess] Field ${f}: expected "${expectedVal}" after navigation but got "${newVal}". Aborting guess.`);
				return false;
			}
		}

		await sleep(5);
		await dispatchKey(container, 'Enter', 13);
		return true;
	}

	function logLines() {
		const container = document.querySelector(
			'[data-sentry-element="LogContentStyled"][data-sentry-source-file="config-hack-application.tsx"]'
		);
		return [...(container?.querySelectorAll('div') ?? [])].map((d) => d.textContent.trim()).filter(Boolean);
	}

	async function waitForResponse(combo, timeout = 5000) {
		const escaped = combo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
		const pattern = new RegExp(`^Input: ${escaped}\\nResult:\\nMismatched (\\d+)`);
		const start = Date.now();
		while (Date.now() - start < timeout) {
			if (window.__solverAbort) return null;
			if (!findHackContainer()) {
				console.log('⚠️ [waitForResponse] Hack container disappeared while waiting.');
				return null;
			}
			const lines = logLines();
			for (const line of lines) {
				const m = line.match(pattern);
				if (m) return parseInt(m[1], 10);
			}
			await sleep(60);
		}
		console.log(`⚠️ [waitForResponse] Timed out after ${timeout}ms waiting for combo: "${combo}"`);
		return null;
	}

	function buildCombo(indices, fields) {
		return indices.map((vi, fi) => fields[fi][vi]).join(' ');
	}

	function detectFields(lines) {
		const fields = [];
		for (const line of lines) {
			const m = line.match(/→\s*(.+)/);
			if (m) {
				fields.push(m[1].split('/').map((s) => s.trim()));
			}
		}
		return fields;
	}

	// Precomputed optimal decision tree for standard 3^4 = 81 configuration
	// Win-rate: 55/81 = 67.9% guaranteed in <= 4 moves
	const OPTIMAL_DECISION_TREE = {"g":0,"leaves":{"1":{"g":13,"leaves":{"2":{"g":5,"leaves":{"1":{"g":3,"leaves":{}},"2":{"g":1,"leaves":{}},"3":{"g":9,"leaves":{}}}},"3":{"g":5,"leaves":{"1":{"g":2,"leaves":{}},"2":{"g":6,"leaves":{}},"3":{"g":18,"leaves":{}}}},"4":{"g":27,"leaves":{"1":{"g":54,"leaves":{}}}}}},"2":{"g":4,"leaves":{"1":{"g":5,"leaves":{"2":{"g":7,"leaves":{}}}},"2":{"g":10,"leaves":{"1":{"g":19,"leaves":{}},"2":{"g":12,"leaves":{}},"3":{"g":8,"leaves":{}},"4":{"g":30,"leaves":{}}}},"3":{"g":11,"leaves":{"1":{"g":20,"leaves":{}},"2":{"g":15,"leaves":{}},"3":{"g":24,"leaves":{}},"4":{"g":33,"leaves":{}}}},"4":{"g":36,"leaves":{"1":{"g":45,"leaves":{}},"2":{"g":72,"leaves":{}}}}}},"3":{"g":13,"leaves":{"1":{"g":5,"leaves":{"1":{"g":14,"leaves":{}},"2":{"g":22,"leaves":{}},"3":{"g":16,"leaves":{}}}},"2":{"g":31,"leaves":{"1":{"g":58,"leaves":{}},"2":{"g":37,"leaves":{}},"3":{"g":23,"leaves":{}},"4":{"g":17,"leaves":{}}}},"3":{"g":32,"leaves":{"1":{"g":59,"leaves":{}},"2":{"g":34,"leaves":{}},"3":{"g":26,"leaves":{}},"4":{"g":69,"leaves":{}}}},"4":{"g":35,"leaves":{"1":{"g":62,"leaves":{}},"2":{"g":47,"leaves":{}},"3":{"g":74,"leaves":{}}}}}},"4":{"g":40,"leaves":{"1":{"g":5,"leaves":{"2":{"g":41,"leaves":{}},"3":{"g":49,"leaves":{}},"4":{"g":43,"leaves":{}}}},"2":{"g":14,"leaves":{"1":{"g":68,"leaves":{}},"2":{"g":44,"leaves":{}},"3":{"g":70,"leaves":{}},"4":{"g":52,"leaves":{}}}},"3":{"g":5,"leaves":{"2":{"g":77,"leaves":{}},"3":{"g":53,"leaves":{}},"4":{"g":79,"leaves":{}}}},"4":{"g":80,"leaves":{}}}}}};

	function generateAllCombinations(numFields, optsPerField) {
		let results = [[]];
		for (let i = 0; i < numFields; i++) {
			const next = [];
			for (const r of results) {
				for (let j = 0; j < optsPerField[i]; j++) {
					next.push([...r, j]);
				}
			}
			results = next;
		}
		return results;
	}

	let cachedSolver = null;
	function getOrCreateSolver(FIELDS) {
		const key = FIELDS.map((f) => f.join('|')).join('||');
		if (cachedSolver && cachedSolver.key === key) return cachedSolver;

		const numFields = FIELDS.length;
		const allGuesses = generateAllCombinations(numFields, FIELDS.map((f) => f.length));
		const N = allGuesses.length;

		const distMatrix = new Uint8Array(N * N);
		for (let i = 0; i < N; i++) {
			for (let j = i; j < N; j++) {
				let d = 0;
				for (let k = 0; k < numFields; k++) {
					if (allGuesses[i][k] !== allGuesses[j][k]) d++;
				}
				distMatrix[i * N + j] = d;
				distMatrix[j * N + i] = d;
			}
		}

		cachedSolver = { key, distMatrix, memo: new Map(), allGuesses, N, numFields };
		return cachedSolver;
	}

	// Minimax fallback for non-standard field counts/sizes
	function getBestGuessMinimax(possibilities, distMatrix, memo, N, numFields, parentBest = Infinity) {
		if (possibilities.length === 1) {
			return { guess: possibilities[0], depth: 1 };
		}

		const key = possibilities.join(',');
		if (memo.has(key)) return memo.get(key);

		let bestDepth = Infinity;
		let bestGuess = -1;

		for (let g = 0; g < N; g++) {
			const partitions = new Array(numFields + 1);
			for (let i = 0; i <= numFields; i++) partitions[i] = [];

			let isPossibleAnswer = false;
			for (let i = 0; i < possibilities.length; i++) {
				const p = possibilities[i];
				const d = distMatrix[g * N + p];
				if (d === 0) isPossibleAnswer = true;
				else partitions[d].push(p);
			}

			let dominated = false;
			for (let d = 1; d <= numFields; d++) {
				if (partitions[d].length === possibilities.length) {
					dominated = true;
					break;
				}
			}
			if (dominated) continue;

			let currentMax = isPossibleAnswer ? 1 : 0;
			let aborted = false;

			for (let d = 1; d <= numFields; d++) {
				if (partitions[d].length === 0) continue;
				const res = getBestGuessMinimax(partitions[d], distMatrix, memo, N, numFields, bestDepth);
				const candidate = res.depth + 1;
				if (candidate > currentMax) currentMax = candidate;
				if (currentMax > bestDepth || currentMax >= parentBest) {
					aborted = true;
					break;
				}
			}
			if (aborted) continue;

			if (currentMax < bestDepth) {
				bestDepth = currentMax;
				bestGuess = g;
			} else if (currentMax === bestDepth) {
				if (possibilities.includes(g) && !possibilities.includes(bestGuess)) {
					bestGuess = g;
				}
			}
		}

		const result = { guess: bestGuess, depth: bestDepth };
		if (bestGuess !== -1) {
			memo.set(key, result);
		}
		return result;
	}

	async function runSolver() {
		if (window.__solverAbort) return;

		const lines = logLines();
		const FIELDS = detectFields(lines);

		if (FIELDS.length === 0) {
			console.log('⚠️ Could not detect fields from logs.');
			return;
		}

		console.log(
			'%c📋 [COR3 Config Hack] Detected fields:',
			'color: #b08944; font-weight: bold',
			FIELDS.map((f, i) => `\n   ${i}: [${f.join(', ')}]`).join('')
		);

		if (!findHackContainer()) {
			console.log('❌ Hack container not found');
			return;
		}

		const solver = getOrCreateSolver(FIELDS);
		const { distMatrix, memo, allGuesses, N, numFields } = solver;

		const isStandard3x3x3x3 = FIELDS.length === 4 && FIELDS.every((f) => f.length === 3);
		let treeNode = isStandard3x3x3x3 ? OPTIMAL_DECISION_TREE : null;
		let possibilities = Array.from({ length: N }, (_, i) => i);
		let guessNum = 0;

		const doGuess = async (guessIndices, label) => {
			if (window.__solverAbort) return null;
			const combo = buildCombo(guessIndices, FIELDS);
			console.log(`%c▶ [${label}] ${combo}`, 'color: #7c9ef3; font-weight: bold');
			const ok = await submitGuess(FIELDS, guessIndices);
			if (!ok) {
				console.info(`❌ Failed to submit guess for ${label}`);
				return null;
			}
			const val = await waitForResponse(combo);
			if (val === null) {
				console.info(`❌ Mismatch count not found for ${label}`);
			} else {
				console.log(`   Mismatch: ${val}`);
			}
			return val;
		};

		while (possibilities.length > 0) {
			if (window.__solverAbort) return;

			let bestGuessIdx = -1;
			if (treeNode && treeNode.g !== undefined) {
				bestGuessIdx = treeNode.g;
			} else if (possibilities.length === 1) {
				bestGuessIdx = possibilities[0];
			} else {
				bestGuessIdx = getBestGuessMinimax(possibilities, distMatrix, memo, N, numFields).guess;
				if (bestGuessIdx < 0 || bestGuessIdx >= allGuesses.length) {
					bestGuessIdx = possibilities[0];
				}
			}

			const m = await doGuess(allGuesses[bestGuessIdx], `guess ${++guessNum}`);
			if (m == null || m === 0) {
				if (m === 0) {
					console.log('%c🎉 Password decrypted successfully!', 'color: #8fb24e; font-weight: bold');
				}
				return;
			}

			if (treeNode && treeNode.leaves && treeNode.leaves[m]) {
				treeNode = treeNode.leaves[m];
			} else {
				treeNode = null;
			}

			possibilities = possibilities.filter((p) => distMatrix[bestGuessIdx * N + p] === m);

			if (possibilities.length === 0) {
				console.log('❌ No possibilities left. Something went wrong.');
				return;
			}
		}
	}

	async function waitForMinigame() {
		console.log('%c👀 [COR3 Helper] Decrypt solver watching for minigame...', 'color: #888; font-style: italic');
		try {
			getOrCreateSolver([
				['v1.0', 'v1.1', 'v2.0'],
				['GET', 'PUT', 'POST'],
				['LTE', 'Fiber', 'Sat'],
				['AES', 'RSA', 'DES']
			]);

			while (!window.__solverAbort) {
				await sleep(200);

				const container = document.querySelector(
					'[data-sentry-element="LogContentStyled"][data-sentry-source-file="config-hack-application.tsx"]'
				);

				if (container) {
					const lines = logLines();
					const isReady = lines.length > 0 && lines[lines.length - 1].startsWith('Attempts:');

					if (isReady) {
						console.log('%c✅ [COR3 Helper] Minigame detected, starting solver...', 'color: #8fb24e; font-weight: bold');
						await runSolver();

						if (window.__solverAbort) break;

						console.log('%c⏳ [COR3 Helper] Waiting for minigame to close...', 'color: #888; font-style: italic');
						while (
							!window.__solverAbort &&
							document.querySelector(
								'[data-sentry-element="LogContentStyled"][data-sentry-source-file="config-hack-application.tsx"]'
							)
						) {
							await sleep(100);
						}

						if (!window.__solverAbort) {
							console.log('%c👀 [COR3 Helper] Minigame closed. Watching for next one...', 'color: #888; font-style: italic');
						}
					}
				}
			}
		} finally {
			window.__solverActive = false;
			window.__solverAbort = false;
			console.log('%c🛑 [COR3 Helper] Decrypt solver stopped.', 'color: #ff5555; font-weight: bold');
		}
	}

	waitForMinigame();
})();
