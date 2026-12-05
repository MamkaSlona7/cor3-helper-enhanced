# Участие в разработке / Contributing to COR3 Helper Enhanced

**[🇷🇺 Русская версия](#русская-версия) | [🇬🇧 English version](#english-version)**

---

## Русская версия

Спасибо за интерес к развитию **COR3 Helper Enhanced**! Ниже описано, как начать работу с проектом.

### Быстрый старт

1. Сделайте форк репозитория (`https://github.com/MamkaSlona7/cor3-helper-enhanced`).
2. Клонируйте форк локально.
3. Установите зависимости и соберите проект:
   ```bash
   npm install
   npm run build
   ```
4. Загрузите папку `dist/` в Chrome через `chrome://extensions/` → **Загрузить распакованное расширение** (Load unpacked).
5. Проверьте изменения на [cor3.gg](https://cor3.gg).

### Структура проекта

- `manifest.json` — конфигурация расширения Chrome (Manifest V3)
- `build.js` — скрипт сборки на базе `esbuild` (собирает `src/` в `dist/`)
- `src/html/popup.html` / `src/html/popup.css` — разметка и стили всплывающего окна
- `src/popup/` — логика UI, вкладок, будильников и локализации (`i18n.js`)
- `src/content-early/` — скрипты `document_start` (перехват WebSocket, рынки, экспедиции)
- `src/content/` — скрипты `document_idle` (очередь автоматизации, ретрансляция сообщений)
- `src/background/` — Service Worker (будильники, экспедиции)
- `src/auto-job-solver/` — движок автовыполнения контрактов
- `src/auto-valuable-seller/` — движок сканирования, продажи ценностей и перегрузки серверов
- `src/shared/` — общие модули (`loadout-resolver.js`, карты серверов, константы)
- `src/standalone/` — автономные решатели мини-игр (`decrypt-solver.js`, `ice-wall-solver.js`, `simple-decrypt-solver.js`, `daily-hack-solver.js`)
- `src/devtools-panel/` & `src/devtools-log-viewer/` — инспектор WebSocket и просмотрщик логов в DevTools

### Правила разработки

- **Минимализм и чистота кода** — избегайте лишних зависимостей; после правок проверяйте сборку `npm run build`.
- **Ручное тестирование** — проверяйте работу расширения непосредственно на `cor3.gg`.
- **Стиль кода** — в standalone/MAIN-world скриптах соблюдайте совместимость с контекстом страницы; в модулях `src/` используйте ES-импорты.
- **Протокол WebSocket** — игра использует Socket.IO v5 с бинарным `msgpack`; сообщения проходят через конвейер `decodeBinaryMsg` → `handleWsMessage`.
- **Локализация** — при добавлении новых элементов интерфейса добавляйте перевод в `src/popup/i18n.js`.

### Отправка изменений

1. Создайте ветку от `main`.
2. Делайте небольшие логически завершённые коммиты.
3. Откройте Pull Request с понятным описанием того, что и зачем изменено.

### Сообщения об ошибках

Откройте Issue в [MamkaSlona7/cor3-helper-enhanced/issues](https://github.com/MamkaSlona7/cor3-helper-enhanced/issues) и приложите:
- Шаги для воспроизведения
- Ожидаемое и фактическое поведение
- Логи консоли (можно выгрузить через панель DevTools Log Viewer)
- Версию расширения (из `manifest.json`)

---

## English Version

Thanks for your interest in contributing to **COR3 Helper Enhanced**! This document outlines how to get started.

### Getting Started

1. Fork the repository (`https://github.com/MamkaSlona7/cor3-helper-enhanced`).
2. Clone your fork locally.
3. Install dependencies and build the extension:
   ```bash
   npm install
   npm run build
   ```
4. Load the `dist/` folder in Chrome via `chrome://extensions/` → **Load unpacked**.
5. Test your changes against [cor3.gg](https://cor3.gg).

### Project Structure

- `manifest.json` — Chrome Extension Manifest V3 config
- `build.js` — `esbuild` bundler script (`src/` → `dist/`)
- `src/html/popup.html` / `src/html/popup.css` — Popup UI markup and styles
- `src/popup/` — Popup UI logic, tabs, alarms, and localization (`i18n.js`)
- `src/content-early/` — `document_start` scripts (WebSocket interception, markets, expeditions)
- `src/content/` — `document_idle` scripts (automation queue, message relay)
- `src/background/` — Service worker (alarms, expedition polling)
- `src/auto-job-solver/` — Automated contract solver engine
- `src/auto-valuable-seller/` — Valuable scanner, seller, and force-maintenance engine
- `src/shared/` — Shared utilities (`loadout-resolver.js`, server maps, constants)
- `src/standalone/` — Standalone injected minigame solvers (`decrypt-solver.js`, `ice-wall-solver.js`, `simple-decrypt-solver.js`, `daily-hack-solver.js`)
- `src/devtools-panel/` & `src/devtools-log-viewer/` — DevTools WebSocket inspector and log viewer

### Development Guidelines

- **Keep dependencies minimal** — Verify `npm run build` completes cleanly after your changes.
- **Test manually** — Load `dist/` in Chrome, open `cor3.gg`, and verify your changes work.
- **Match existing style** — Keep MAIN-world/standalone scripts page-safe and use ES modules inside `src/`.
- **WebSocket protocol** — The game uses Socket.IO v5 with binary `msgpack`. Messages flow through `decodeBinaryMsg` → `handleWsMessage`.
- **Localization** — When adding new UI strings, include Russian translations in `src/popup/i18n.js`.

### Submitting Changes

1. Create a feature branch from `main`.
2. Make focused, atomic commits.
3. Open a Pull Request with a clear description of what changed and why.

### Reporting Bugs

Open an issue at [MamkaSlona7/cor3-helper-enhanced/issues](https://github.com/MamkaSlona7/cor3-helper-enhanced/issues) and include:
- Steps to reproduce
- Expected vs actual behavior
- Console logs (exportable via the DevTools Log Viewer panel)
- Extension version (from `manifest.json`)
