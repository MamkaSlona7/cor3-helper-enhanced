# COR3 Helper Enhanced

**[🇷🇺 Русская версия](#русская-версия) | [🇬🇧 English version](#english-version)**

---

## Русская версия

Улучшенный форк [Femtoce11/cor3-helper](https://github.com/Femtoce11/cor3-helper) — расширения Chrome для [cor3.gg](https://cor3.gg), которое отслеживает рынки, экспедиции, ежедневные задания, управляет снаряжением и автоматизирует мини-игры из компактного всплывающего окна или боковой панели.

### Отказ от ответственности

Данное расширение никак не связано, не является партнёром и не поддерживается cor3.gg, Fragmentary Order или Rant Gaming Studios.

Использование инструментов автоматизации может быть обнаружено разработчиками сайта и подвергнуть ваш аккаунт риску. Перед включением любой функции убедитесь, что понимаете, как она работает. Разработчики этого расширения не несут ответственности за любые последствия его использования.

### Улучшения и исправления этого форка

- **Оптимальный решатель `Decrypt` (`src/standalone/decrypt-solver.js`)**: эвристический минимакс заменён на предрассчитанное точное DP-дерево решений (`OPTIMAL_DECISION_TREE`, `55/81 = 67.9%` побед за ≤ 4 хода), восстановлена проверка и повтор навигации по полям.
- **Поддержка русской локализации в `Simple Decrypt` (`src/standalone/simple-decrypt-solver.js`)**: добавлен резервный поиск окна и кнопки по тексту (`Простой дешифратор` / `Дешифровать`), надёжный `btn.click()` и повтор нажатия при `0%`.
- **Поддержка русской локализации в `Daily Hack` (`src/standalone/daily-hack-solver.js`)**: исправлено определение типа головоломки на EN/RU, порядок нажатия `Start Task` и стабилизация логов.
- **Умный подбор железа (`src/shared/loadout-resolver.js`)**: добавлен тай-брейкер `hwScore`, сортировка БП по убыванию и убрано лишнее глубокое клонирование в `findBestHardware`.
- **Запуск работ только вручную (`src/background/auto-finish-jobs.js`, `src/content/auto-refresh.js`)**: отключён фоновый автозапуск `Auto Finish All` по таймеру, а `checkAutoRefresh` привязан к `autoUpdateMarkets`.
- **Отключение перебора серверов при загрузке страницы (`src/content-early/market-requests.js`, `src/content-early/expeditions.js`)**: во время начальной загрузки (`__cor3InitialFetchInProgress`) динамический проброс маршрутов пропускается; при отсутствии софта взлома (`sai-no-hack-software`) перебор прерывается сразу, добавлено кэширование неудачных узлов.
- **Управление перегрузкой серверов (`src/popup/auto-valuable-seller-ui.js`, `src/auto-valuable-seller/maintenance.js`, `src/auto-valuable-seller/index.js`, `src/content/message-listener.js`)**: добавлены кнопки **Select all / Deselect all** и **Cancel forcing** для отмены/сброса зависшей перегрузки серверов.
- **Переключение языка интерфейса EN / RU (`src/popup/i18n.js`, `src/html/popup.html`)**: добавлена кнопка **EN / RU** в шапке расширения для полного перевода всего интерфейса на русский язык с сохранением выбора.
- **Ускорение работы и оптимизация кода**: ускорены все основные процессы автоматизации (уменьшены искусственные задержки и таймауты, добавлено кэширование неудачных проверок и параллельные запросы), а ряд громоздких методов переписан на более простые и быстрые алгоритмы.

### Возможности

- **Темы оформления** — несколько цветовых тем, включая «Original» под стандартный интерфейс игры.
- **Всплывающее окно / боковая панель** — можно открывать интерфейс как popup или закрепить в боковой панели Chrome.
- **Система обновления данных** — кнопка «Refresh All» для последовательного обновления всех разделов или отдельные кнопки обновления в каждом блоке.
- **Закреплённые таймеры** — любой таймер (кроме таймера отдыха наёмников) можно закрепить вверху окна.
- **Автообновление работ (Auto Job Refresh)** — автоматическое обновление списка работ, когда закреплённый таймер сбрасывается до нуля (при включённом `Auto Update Markets`).
- **Auto Decrypt Hacking** — автоматическое решение мини-игры дешифровки с оптимальным DP-деревом решений.
- **Auto ICE Wall Hacking** — автоматическое решение мини-игры ICE Wall (поиск и прокликивание треугольных паттернов).
- **Auto Simple Decrypt Hacking** — автоматическое нажатие кнопки дешифровки («Дешифровать» / «Decrypt») и отслеживание прогресса до 100%.
- **Anti-AFK кликер** — предотвращает блокировку экрана AFK имитацией клика каждые 3 минуты во время работы любой автоматизации.
- **Auto Daily Hacking** — автоматическое прохождение ежедневного задания (System Log Integrity и Signal Hack на EN и RU) с очисткой окон, до 3 попыток и автовыключением тумблера после завершения.
- **Auto Job Solver** — автоматическое выполнение контрактов 9 типов (`File Decryption`, `IP Injection`, `Data Download`, `Log Deletion`, `Log Download`, `Decrypt & Extract`, `File Elimination`, `Data Upload`, `IP Cleanup`) на рынках HOME, D4RK, SOYUZ и USOL. Учитывает техработы серверов и автоматически подбирает лучший софт/железо под каждую задачу.
- **Auto Valuable Seller** — поиск и скачивание ценных файлов/журналов со всех доступных серверов и продажа на лучший рынок. Во вкладке **Maintenance** доступны выбор серверов галочками, кнопка **Select all**, пакетный запуск **Force selected!** и кнопка отмены/сброса **Cancel forcing**.
- **Auto Dismiss Failed Jobs** — автоматическое отклонение проваленных/забагованных заданий после прогона.
- **Daily Ops** — таймер до следующего ежедневного задания, бонус серии, сложность и статус награды.
- **Мониторинг рынков** — просмотр рынков HOME, D4RK, SOYUZ и USOL: таймеры сброса, товары (с деталями по кнопке INFO) и список доступных работ.
- **Просмотр и управление Loadout** — установленное железо (CPU/GPU/RAM/PSU) и софт, коэффициенты мощности, баланс ресурсов и быстрое переключение модулей.
- **Отслеживание экспедиций и решений** — активные экспедиции, расчёт очков для решений, автовыбор решений (`Auto Choose Decision`), автоотправка наёмников (`Auto Send Mercenary` / `Auto Choose Mercenary` с приоритетом USOL, фильтром элитных и лимитом цены, режимом `Get rid of Veterans`) и автопродажа дешёвых предметов (`Auto Sell Cheapest Items`) при нехватке места.
- **Архив экспедиций и инвентарь** — просмотр тайника (сортировка по редкости/цене) и прошлых экспедиций.
- **Мульти-будильники** — настраиваемые звуковые оповещения для любых таймеров.
- **Перемещение уведомлений** — перенос игровых уведомлений с правой стороны экрана на левую.
- **Поиск скрытых серверов/связей (Secret Link/Server Finder)** — сканирование известных IP для поиска скрытых узлов на карте.
- **Режим Helper-Only** — скрывает всю автоматизацию, оставляя только информационный интерфейс.
- **DevTools WS Inspector** — панель в Chrome DevTools (F12) для просмотра WebSocket-сообщений и логов (с фильтрами, поиском, деревом JSON, экспортом в JSON/Markdown и офлайн-просмотрщиком).

### Установка

#### Вариант A: Готовый релиз
1. Скачайте последний архив `dist.zip` со страницы [GitHub Releases](https://github.com/MamkaSlona7/cor3-helper-enhanced/releases) (или соберите из исходников по инструкции ниже).
2. Распакуйте архив в отдельную папку.
3. Откройте `chrome://extensions/` в Chrome.
4. Включите **Режим разработчика** (Developer mode) в правом верхнем углу.
5. Нажмите **Загрузить распакованное расширение** (Load unpacked) и выберите папку с `manifest.json`.
6. Откройте [https://cor3.gg](https://cor3.gg) и войдите в аккаунт.

#### Вариант B: Сборка из исходников
1. Клонируйте репозиторий:
   ```bash
   git clone https://github.com/MamkaSlona7/cor3-helper-enhanced.git
   cd cor3-helper-enhanced
   ```
2. Установите зависимости:
   ```bash
   npm install
   ```
3. Соберите расширение в папку `dist/`:
   ```bash
   npm run build
   ```
   *(Для режима разработки с автопересборкой: `npm run watch`.)*
4. Загрузите папку `dist/` в Chrome через `chrome://extensions/` → **Load unpacked**.

### Использование

- При загрузке страницы расширение автоматически загружает доступные данные (Daily Ops, доступные рынки, экспедиции, наёмников) без перебора недоступных серверов на карте.
- Нажмите на иконку расширения, чтобы открыть кэшированные данные или обновить их кнопкой **Refresh All**.
- Включайте нужные автосолверы (`Auto Decrypt`, `Auto ICE Wall`, `Auto Simple Decrypt`, `Auto Daily Hacking`) или запускайте **Auto Job Solver** / **Auto Valuable Seller** вручную по кнопке **Start**.
- Во вкладке **Maintenance** у Auto Valuable Seller используйте **Select all** для быстрого выделения серверов, **Force selected!** для запуска перегрузки и **Cancel forcing** для остановки/сброса.

### Структура файлов

| Файл / Папка | Описание |
|---|---|
| `manifest.json` | Манифест расширения (Manifest V3) |
| `build.js` | Скрипт сборки esbuild (собирает модули из `src/` в `dist/`) |
| `package.json` | Конфигурация Node.js (`build`, `watch`, `clean`) |
| `src/popup/` | Интерфейс и логика popup/боковой панели |
| `src/content/` | Скрипты `document_idle` (ретрансляция данных, автообновление, инъекция солверов) |
| `src/content-early/` | Скрипты `document_start` (перехват WebSocket, рынки, экспедиции) |
| `src/background/` | Service worker (экспедиции, будильники) |
| `src/auto-job-solver/` | Движок автоматического выполнения контрактов |
| `src/auto-valuable-seller/` | Движок поиска/продажи ценных файлов и принудительного maintenance |
| `src/shared/` | Общие модули (`loadout-resolver.js`, карты серверов, константы) |
| `src/standalone/` | Автономные солверы (`decrypt-solver.js`, `ice-wall-solver.js`, `simple-decrypt-solver.js`, `daily-hack-solver.js`) |
| `src/devtools-panel/` & `src/devtools-log-viewer/` | Инспектор WebSocket и просмотрщик логов в DevTools |

### Требования

- Node.js 18+ (для сборки из исходников)
- Google Chrome (или браузер на базе Chromium)
- Активный аккаунт на [cor3.gg](https://cor3.gg)

### Лицензия

MIT

---

## English Version

Enhanced fork of [Femtoce11/cor3-helper](https://github.com/Femtoce11/cor3-helper) — a Chrome extension for [cor3.gg](https://cor3.gg) that monitors markets, expeditions, daily ops, manages loadouts, and automates hacking minigames from a compact popup or side panel.

### Affiliation & Disclaimer

This extension is in no way affiliated with, partnered with, or endorsed by cor3.gg, Fragmentary Order, or Rant Gaming Studios.

The use of automation tools may be detectable by the site's developers and could put your account at risk. Always make sure you understand what a particular feature does before enabling it. The developers of this extension assume no liability for any consequences that may arise from your use of its features.

### Fork Enhancements & Fixes

- **DP-Optimal Decrypt Solver (`src/standalone/decrypt-solver.js`)**: Replaced heuristic minimax with a precomputed exact DP decision tree (`OPTIMAL_DECISION_TREE`, 55/81 = 67.9% win rate within 4 guesses) and restored field navigation verification/retries.
- **Simple Decrypt RU/EN Support (`src/standalone/simple-decrypt-solver.js`)**: Added text-based fallbacks for Russian (`Простой дешифратор` / `Дешифровать`) and English UI elements, reliable `btn.click()`, and progress retry polling.
- **Daily Hack RU/EN Support (`src/standalone/daily-hack-solver.js`)**: Fixed Russian/English puzzle detection, `Start Task` ordering, and log stabilization.
- **Smarter Hardware Loadout Resolver (`src/shared/loadout-resolver.js`)**: Added `hwScore` tie-breaker, descending PSU sorting, and eliminated `JSON.parse(JSON.stringify(...))` deep-clone overhead in `findBestHardware`.
- **Manual-Only Auto Jobs & Market Refresh (`src/background/auto-finish-jobs.js`, `src/content/auto-refresh.js`)**: Disabled automatic background `Auto Finish All` alarm scheduling so jobs run only when manually started; gated `checkAutoRefresh` behind `autoUpdateMarkets`.
- **No Page-Load Server Cycling (`src/content-early/market-requests.js`, `src/content-early/expeditions.js`)**: Skips dynamic path-through server hacking during initial page load (`__cor3InitialFetchInProgress`), caches failed intermediate servers, caps path retries, and aborts immediately on `sai-no-hack-software`.
- **Maintenance UI Controls (`src/popup/auto-valuable-seller-ui.js`, `src/auto-valuable-seller/maintenance.js`, `src/auto-valuable-seller/index.js`, `src/content/message-listener.js`)**: Added **Select all / Deselect all** button and **Cancel forcing** button to stop or reset stuck batch server-forcing state.
- **EN / RU Interface Language Switcher (`src/popup/i18n.js`, `src/html/popup.html`)**: Added an **EN / RU** toggle button in the header to translate the entire popup/side-panel UI into Russian with persistent state.
- **Performance & Code Optimization**: Sped up all core automation processes (reduced artificial delays/timeouts, added negative caching and parallel requests) and rewrote several heavy methods into simpler, faster implementations.

### Features

- **Theme Support** — Multiple color themes including an "Original" theme matching the game's native UI.
- **Pop-up Window / Side Panel Support** — Use the UI as a popup or dock it in Chrome's side panel.
- **Refresh System** — Refresh all sections sequentially or refresh individual sections on demand.
- **Pinned Timers** — Pin any timer (except mercenary resting timers) to the top of the UI.
- **Auto Job Refresh** — Automatically refreshes jobs when pinned job timers reach zero (when `Auto Update Markets` is enabled).
- **Auto Decrypt Hacking** — Automatically solves decryption hacks using an optimal DP decision tree.
- **Auto ICE Wall Hacking** — Automatically solves ICE Wall hacking minigames by detecting and clicking triangle patterns.
- **Auto Simple Decrypt Hacking** — Automatically clicks the decrypt button ("Decrypt" / "Дешифровать") and monitors progress until completion.
- **Anti-AFK Clicker** — Prevents the anti-AFK screen locker by simulating a click every 3 minutes while any automation is running.
- **Auto Daily Hacking** — Fully automated daily ops solver (System Log Integrity and Signal Hack in EN/RU), including window cleanup, up to 3 retries, and auto-disable on completion.
- **Auto Job Solver** — Automated market job solver supporting 9 job types (`File Decryption`, `IP Injection`, `Data Download`, `Log Deletion`, `Log Download`, `Decrypt & Extract`, `File Elimination`, `Data Upload`, `IP Cleanup`) across HOME, D4RK, SOYUZ, and USOL markets, with maintenance awareness and dynamic software/hardware loadout swapping.
- **Auto Valuable Seller** — Scans reachable servers for valuable files/logs, downloads them, and sells to the best market. Includes a Maintenance tab with **Select all**, **Force selected!**, and **Cancel forcing**.
- **Auto Dismiss Failed Jobs** — Automatically dismisses failed and bugged jobs after each run.
- **Daily Ops, Market Monitoring, Loadout Viewer, Inventory & Mercenaries** — Full visibility and management of markets, hardware/software ratios, stash, active/archived expeditions, decisions, and multi-market mercenaries (`Auto Send`, `Auto Choose`, `Get rid of Veterans`, `Auto Sell Cheapest Items`).
- **Multi-Alarm System, Move Notifications, Secret Link/Server Finder, Helper-Only Mode, Version Tracking, and DevTools WS Inspector** — Complete toolkit for monitoring WebSocket traffic and logs.

### Installation

#### Option A: Pre-built Release
1. Download `dist.zip` from [GitHub Releases](https://github.com/MamkaSlona7/cor3-helper-enhanced/releases) (or build from source below).
2. Extract `dist.zip` to a folder on your computer.
3. Open `chrome://extensions/` in Chrome and enable **Developer mode**.
4. Click **Load unpacked** and select the extracted folder (containing `manifest.json`).
5. Open [https://cor3.gg](https://cor3.gg) and log in.

#### Option B: Build from Source
1. Clone the repository:
   ```bash
   git clone https://github.com/MamkaSlona7/cor3-helper-enhanced.git
   cd cor3-helper-enhanced
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build into `dist/`:
   ```bash
   npm run build
   ```
   *(For development watch mode: `npm run watch`.)*
4. Load the `dist/` folder in Chrome via `chrome://extensions/` → **Load unpacked**.

### Usage

- On page load, the extension populates cached data for daily ops, reachable markets, expeditions, and mercenaries without cycling unreachable map servers.
- Open the popup to view cached data or click **Refresh All** to refresh sequentially.
- Toggle solvers (`Auto Decrypt`, `Auto ICE Wall`, `Auto Simple Decrypt`, `Auto Daily Hacking`) or start **Auto Job Solver** / **Auto Valuable Seller** manually.
- In the **Maintenance** tab, use **Select all** to toggle all available servers, **Force selected!** to start batch forcing, and **Cancel forcing** to stop or reset stuck state.

### Files

| File / Folder | Description |
|---|---|
| `manifest.json` | Extension manifest (Manifest V3) |
| `build.js` | esbuild bundler script (`src/` → `dist/`) |
| `package.json` | Node.js config (`build`, `watch`, `clean` scripts) |
| `src/popup/` | Popup and side-panel UI & state logic |
| `src/content/` | `document_idle` scripts (storage relay, auto-refresh, solver injection) |
| `src/content-early/` | `document_start` scripts (WS interception, markets, expeditions) |
| `src/background/` | Service worker (expedition polling, alarms) |
| `src/auto-job-solver/` | Automated market job solver engine |
| `src/auto-valuable-seller/` | Valuable file/log scanner, seller, and force-maintenance engine |
| `src/shared/` | Shared utilities (`loadout-resolver.js`, server maps, constants) |
| `src/standalone/` | Standalone injected solvers (`decrypt-solver.js`, `ice-wall-solver.js`, `simple-decrypt-solver.js`, `daily-hack-solver.js`) |
| `src/devtools-panel/` & `src/devtools-log-viewer/` | DevTools WS inspector and offline log viewer |

### Requirements

- Node.js 18+ (for building from source)
- Google Chrome (or Chromium-based browser)
- An active [cor3.gg](https://cor3.gg) account

### License

MIT
