// --- Interface Localization (EN / RU) ---

const LANG_STORAGE_KEY = 'selectedLanguage';
let currentLang = 'en';
let isApplyingTranslation = false;

const origTextMap = new WeakMap();
const origTitleMap = new WeakMap();
const origPlaceholderMap = new WeakMap();

const EXACT_RU = {
    // Header & Themes
    'Default': 'Стандартная',
    'Abyss': 'Бездна',
    'Void': 'Пустота',
    'Nebula': 'Туманность',
    'Tactical': 'Тактическая',
    'Cyberpunk': 'Киберпанк',
    'Ocean': 'Океан',
    'Ember': 'Уголь',
    'Arctic': 'Арктика',
    'Original': 'Оригинал',

    // Helper Mode & Pinned Timers
    '🛡️ View-Only Mode': '🛡️ Без автоматизации',
    '(hides automation)': '(только просмотр)',
    '📌 Pinned Timers': '📌 Закреплённые таймеры',

    // Toggles
    'Automation/QoL Toggles': 'Настройки автоматизации',
    'Hack Automation Toggles': 'Автоматизация взлома',
    'Auto Decrypt Hacking': 'Автовзлом: Подбор кода',
    'Auto ICE Wall Hacking': 'Автовзлом: ICE Wall',
    'Auto Simple Decrypt Hacking': 'Автовзлом: Простой дешифратор',
    'Auto Daily Hacking': 'Автопрохождение дейлика',
    'Objective Automation Toggles': 'Автоматизация задач',
    '🤖 Auto Jobs UI': '🤖 Панель авто-работ',
    '💎 Valuables & Servers UI': '💎 Панель поиска ценностей',
    'Auto Update Markets': 'Автообновление рынков',
    'Auto-Dismiss Failed Jobs': 'Автоудаление проваленных работ',
    '🔍 Secret Link/Server Finder': '🔍 Поиск скрытых серверов/связей',
    'QoL Toggles': 'Удобство интерфейса',
    '🎨 Disable Desktop Glitch/Wave': '🎨 Отключить глитч/волну рабочего стола',
    '🎨 Disable Network Fog': '🎨 Отключить туман карты сети',
    '📌 Move Notifications To Left': '📌 Перенести уведомления влево',
    'Show More ▼': 'Показать больше ▼',
    'Show Less ▲': 'Скрыть ▲',
    'Off': 'Выкл',
    'On': 'Вкл',
    'Active': 'Активно',
    'Inactive': 'Неактивно',

    // Auto Job Solver
    '🤖 Auto Job Solver': '🤖 Автовыполнение контрактов',
    '🏠 HOME': '🏠 HOME',
    '🌑 D4RK': '🌑 D4RK',
    'SOYUZ': 'SOYUZ',
    'USOL': 'USOL',
    'Loading job data...': 'Загрузка данных о работах...',
    '▶ Run Contracts': '▶ Начать выполнение',
    '■ Stop': '■ Стоп',
    '🔄 Auto Finish All Jobs': '🔄 Автозавершение всех работ',
    '🖥️ Debug Console': '🖥️ Консоль отладки',
    'Jobs': 'Работы',
    'Logs': 'Логи',
    'No job data yet.': 'Данных о работах пока нет.',
    'No logs yet.': 'Логов пока нет.',
    'Select All': 'Выбрать все',
    'File Decryption': 'Дешифровка файла',
    'IP Injection': 'Внедрение IP',
    'Data Download': 'Скачивание данных',
    'Log Deletion': 'Удаление логов',
    'Log Download': 'Скачивание логов',
    'Decrypt & Extract': 'Дешифровка и извлечение',
    'File Elimination': 'Удаление файла',
    'Data Upload': 'Загрузка данных',
    'IP Cleanup': 'Очистка IP',
    'All jobs completed or expired.': 'Все работы выполнены или истекли.',
    'Bugged': 'Забаговано',
    'Not supported': 'Не поддерживается',
    'This job type is currently not supported': 'Этот тип задания пока не поддерживается',
    'Log jobs on D4RK RM7CE are bugged (logs tab unavailable)': 'Задания на логи на D4RK RM7CE забагованы (вкладка логов недоступна)',
    'Pending': 'Ожидает',
    'Completed': 'Выполнено',
    'COMPLETED': 'ВЫПОЛНЕНО',
    'Failed': 'Ошибка',
    'FAILED': 'ПРОВАЛ',
    'Skipped': 'Пропущено',
    'SKIPPED': 'ПРОПУЩЕНО',
    'DOWNLOADED': 'СКАЧАНО',
    'Job': 'Работа',
    'Server': 'Сервер',
    'Status': 'Статус',
    'Reward/Penalty': 'Награда/Штраф',
    'Reward': 'Награда',
    'Category': 'Категория',
    'N/A': 'Н/Д',
    'No jobs available. Click': 'Нет доступных работ. Нажмите',
    'to refresh market data.': 'для обновления данных.',
    'No cached market data available.': 'Нет кэшированных данных рынка.',
    'No market data cached. Click': 'Нет кэшированных данных рынка. Нажмите',
    'to refresh.': 'для обновления.',
    'No market data cached. Click 🔄 to refresh.': 'Нет кэшированных данных рынка. Нажмите 🔄 для обновления.',
    'No alarms configured. Click': 'Будильники не настроены. Нажмите',
    'to add one.': 'чтобы добавить.',
    'No alarms configured. Click ➕ to add one.': 'Будильники не настроены. Нажмите ➕, чтобы добавить.',
    'No active expeditions.': 'Нет активных экспедиций.',

    // Auto Valuable Seller
    '💎 Auto Valuable Seller': '💎 Поиск и продажа ценностей',
    'Servers': 'Серверы',
    'Downloads': 'Загрузки',
    'Maintenance': 'Техработы',
    'No valuable data yet. Click "Scan Servers" to scan servers.': 'Данных пока нет. Нажмите «Сканировать серверы» для сканирования.',
    'No download data yet. Click "Scan Servers" to scan.': 'Загрузок пока нет. Нажмите «Сканировать серверы» для сканирования.',
    'Run "Scan Servers" to see the maintenance status of servers. If no servers are shown after the search, there is no upcoming or active maintenance.': 'Запустите «Сканировать серверы», чтобы увидеть статус техработ серверов. Если список пуст — активных или ближайших техработ нет.',
    '▶ Search & Sell Valuables': '▶ Найти и продать ценности',
    '■ Stop Search & Sell': '■ Остановить поиск и продажу',
    '▶ Scan Servers': '▶ Сканировать серверы',
    '■ Stop Scanning': '■ Остановить сканирование',
    'Select all': 'Выбрать все',
    'Deselect all': 'Снять все',
    'Force selected!': 'Перегрузить выбранные!',
    'Cancel forcing': 'Отменить перегрузку',
    'In-progress...': 'Выполняется...',
    'Forcing...': 'Перегрузка...',
    'IN MAINTENANCE': 'ТЕХРАБОТЫ',
    'UPCOMING': 'СКОРО',
    'QUEUED': 'В ОЧЕРЕДИ',
    'FORCING...': 'ПЕРЕГРУЗКА...',
    '💰 Sell': '💰 Продать',
    'now': 'сейчас',

    // Daily Ops
    'Daily Ops': 'Ежедневное задание',
    '⏳ Next Task: --:--:--': '⏳ След. задание: --:--:--',
    '⏳ Next Task: 0h:0m:0s': '⏳ След. задание: 0ч:0м:0с',
    'Claimed:': 'Получено:',
    '· Streak:': '· Серия:',
    '· Difficulty:': '· Сложность:',
    '· Bonus:': '· Бонус:',
    'Starting daily hack solver...': 'Запуск решателя Daily Ops...',

    // Markets
    '🏪 Markets': '🏪 Рынки',
    'CORE Market': 'Рынок CORE',
    'BMI-ZEN Market': 'Рынок BMI-ZEN',
    'SOYUZ RM7 Market': 'Рынок SOYUZ RM7',
    'USOL RM7 Market': 'Рынок USOL RM7',
    'Market-1': 'Рынок-1',
    'Market-2': 'Рынок-2',
    'Market-3': 'Рынок-3',
    'Market-4': 'Рынок-4',
    'No market data cached yet.': 'Данные рынка ещё не кэшированы.',
    'Items': 'Товары',
    'INFO': 'ИНФО',
    'Close': 'Закрыть',
    'Yes': 'Да',
    'No': 'Нет',
    'Power': 'Мощность',
    'Frequency': 'Частота',
    'Cores': 'Ядра',
    'Memory': 'Память',
    'Supply': 'Ресурсы',
    'Demand': 'Требуется',
    'Bootable': 'Запускается',
    'Not Bootable': 'Не запускается',

    // Expeditions & Decisions
    'Expeditions': 'Экспедиции',
    'Active Expedition': 'Активная экспедиция',
    'No expedition data yet.': 'Данных об экспедициях пока нет.',
    'No active expedition': 'Нет активной экспедиции',
    'Personal Drone Assembling': 'Сборка персонального дрона',
    '📋 Decisions': '📋 Решения',
    'Loot:': 'Добыча:',
    '· Risk:': '· Риск:',
    '(defaults)': '(по умолч.)',
    'Loot ×': 'Добыча ×',
    'Risk ×': 'Риск ×',
    '💎 Max Loot': '💎 Макс. лут',
    '🛡️ Min Risk': '🛡️ Мин. риск',
    'Set Loot × 9, Risk × 0': 'Установить Добыча × 9, Риск × 0',
    'Set Loot × 0, Risk × -9': 'Установить Добыча × 0, Риск × -9',
    '💾 Save': '💾 Сохранить',
    'Cancel': 'Отмена',
    'Apply modifiers to scores': 'Применять модификаторы к оценке',
    'Get rid of Veterans (🎖️)': 'Избавляться от ветеранов (🎖️)',
    'Auto-choose highest score before deadline': 'Автовыбор лучшего варианта до дедлайна',
    'Auto-choose drone expedition events': 'Автовыбор действий в экспедициях дрона',
    'Do not wait to auto choose': 'Не ждать перед автовыбором',
    '✓ Confirm': '✓ Подтвердить',
    'Extending...': 'Продление...',

    // Inventory
    'Inventory': 'Инвентарь',
    'Loading inventory...': 'Загрузка инвентаря...',

    // Mercenaries
    '⚔️ Mercenaries': '⚔️ Наёмники',
    'Maximum merc cost limit:': 'Макс. лимит цены наёмника:',
    'Max cost:': 'Макс. цена:',
    'Apply merc cost limiter': 'Применять лимит цены наёмника',
    'Auto-send selected mercenary after expedition ends': 'Автоотправка выбранного наёмника после экспедиции',
    'Auto-choose cheapest available mercenary': 'Автовыбор самого дешёвого наёмника',
    'Auto-choose USOL first': 'Сначала выбирать из USOL',
    'Ignore elite mercenary': 'Игнорировать элитных наёмников',
    'Auto-sell cheapest items when stash is full': 'Автопродажа дешёвых предметов при полном тайнике',
    'Selected:': 'Выбран:',
    'None': 'Нет',
    'Loading mercenaries...': 'Загрузка наёмников...',
    'Available': 'Доступен',
    'Resting': 'Отдыхает',
    'On Mission': 'На миссии',
    'ELITE': 'ЭЛИТА',

    // Archived & Loadout
    '📦 Archived Expeditions': '📦 Архив экспедиций',
    'Loading archived expeditions...': 'Загрузка архива экспедиций...',
    '🖥️ Loadout': '🖥️ Железо и софт',
    '⚙️ Hardwares': '⚙️ Железо',
    'No loadout data yet': 'Данных о снаряжении пока нет',
    '💾 Softwares': '💾 Софт',
    'All': 'Всё',
    'Hack': 'Взлом',
    'Decrypt': 'Дешифр.',
    'Search': 'Поиск',
    'View': 'Обзор',
    'Load': 'Загрузка',
    'Equip': 'Надеть',
    'Unequip': 'Снять',
    'EQUIPPED': 'НАДЕТО',
    'CHANGE': 'СМЕНИТЬ',
    'Can Boot': 'Запускается',
    'Cannot Boot': 'Не запускается',

    // System Overview & Alarms
    '📊 System Overview': '📊 Обзор системы',
    '⏰ Alarms': '⏰ Будильники',
    'New Alarm': 'Новый будильник',
    'Edit Alarm': 'Редактировать будильник',
    'Watch:': 'Отслеживать:',
    'Market-1 Jobs Reset': 'Сброс работ Рынок-1',
    'Market-2 Jobs Reset': 'Сброс работ Рынок-2',
    'Market-3 Jobs Reset': 'Сброс работ Рынок-3',
    'Market-4 Jobs Reset': 'Сброс работ Рынок-4',
    'Alert when remaining:': 'Сигнал за:',
    'm': 'м',
    's': 'с',
    'Continuous (beep every 2s)': 'Непрерывно (сигнал каждые 2с)',
    'Volume:': 'Громкость:',
    '🔊 Test': '🔊 Тест',
    'Delete': 'Удалить',

    // Dev TCs & Updates
    '🧪 Dev TCs': '🧪 Отладка',
    'Toggles': 'Переключатели',
    '🔧 TC Toggle 1 (placeholder)': '🔧 TC Переключатель 1 (заглушка)',
    '🔧 TC Toggle 2 (placeholder)': '🔧 TC Переключатель 2 (заглушка)',
    '🔧 TC Toggle 3 (placeholder)': '🔧 TC Переключатель 3 (заглушка)',
    'Trigger Scripts': 'Запуск скриптов',
    '📡 TC Script 1 (placeholder)': '📡 TC Скрипт 1 (заглушка)',
    'Target:': 'Цель:',
    '— none —': '— нет —',
    '📡 Test reachability to a server': '📡 Проверить доступность сервера',
    'Server:': 'Сервер:',
    '— pull map first —': '— сначала загрузите карту —',
    '— select server —': '— выберите сервер —',
    '🔄 Check for Updates': '🔄 Проверить обновления',
    '&#x1F504; Check for Updates': '🔄 Проверить обновления',
    'Checking...': 'Проверка...',
    'Status: Ready': 'Статус: Готово',
    'Ready!': 'Готово!',
    'Sent! Refreshing...': 'Отправлено! Обновление...',
    'No cor3.gg tab found.': 'Вкладка cor3.gg не найдена.',
    'Could not check for updates. Check your connection.': 'Не удалось проверить обновления. Проверьте соединение.',
    '⚠️ Patch version is changed. Check patch notes!': '⚠️ Версия патча изменилась. Проверьте патчноут!',
    '⚠️ Website is recently updated': '⚠️ Сайт недавно обновился',
    '⚠️ You are lagging behind in progress!': '⚠️ Вы отстаёте по прогрессу!',
    'Side panel not supported in this browser.': 'Боковая панель не поддерживается в этом браузере.',
    'Failed to copy logs': 'Не удалось скопировать логи',
    'Collecting logs...': 'Сбор логов...',

    // Tooltips / Attributes
    'Open in separate window': 'Открыть в отдельном окне',
    'Open as side panel': 'Открыть как боковую панель',
    'Refresh all data': 'Обновить все данные',
    'Change theme': 'Сменить тему',
    'Switch language (EN / RU)': 'Переключить язык (EN / RU)',
    'Copy all debug logs to clipboard': 'Скопировать все логи отладки в буфер обмена',
    'Refresh job data': 'Обновить данные о работах',
    'Refresh Daily Ops': 'Обновить Daily Ops',
    'Pin Daily Ops': 'Закрепить Daily Ops',
    'Clear failed jobs - this button will disappear once cleanup is complete': 'Очистить проваленные работы — кнопка исчезнет после завершения',
    'Clear all failed jobs across all markets': 'Очистить все проваленные работы на всех рынках',
    '🧹 Clear Failed': '🧹 Очистить провалы',
    'Refresh Market': 'Обновить рынок',
    'Pin Market Timer': 'Закрепить таймер рынка',
    'Refresh Expeditions': 'Обновить экспедиции',
    'Edit modifiers': 'Редактировать модификаторы',
    'Refresh Inventory': 'Обновить инвентарь',
    'Refresh Mercenaries': 'Обновить наёмников',
    'Edit max cost': 'Изменить макс. цену',
    'Refresh Archived': 'Обновить архив',
    'Refresh Loadout': 'Обновить снаряжение',
    'Search...': 'Поиск...',
    'Stop all sounding alarms': 'Остановить все звучащие будильники',
    'Add new alarm': 'Добавить будильник',
    'Pull get.map data': 'Загрузить данные карты (get.map)',
    'Toggle selection of all available servers': 'Выбрать / снять выбор со всех доступных серверов',
    'Force maintenance on all checked servers (furthest first)': 'Перегрузить выбранные серверы (сначала дальние)',
    'Cancel server forcing and reset stuck state': 'Отменить перегрузку серверов и сбросить зависшее состояние',

    // Additional UI statuses & empty states
    'Expired': 'Истёк',
    'AUTO-RESOLVED': 'АВТОРЕШЕНО',
    'RESOLVED': 'РЕШЕНО',
    'PENDING': 'ОЖИДАЕТ',
    'No pending decisions found.': 'Ожидающих решений не найдено.',
    'No active drone mission.': 'Нет активной миссии дрона.',
    'No drone events delivered yet.': 'События дрона пока не получены.',
    'Refresh Drone Mission': 'Обновить миссию дрона',
    '⏳ Deadline: Expired': '⏳ Дедлайн: Истёк',
    'Stash Expansion Service': 'Расширение хранилища',
    'THE RENT HAS ENDED': 'АРЕНДА ЗАКОНЧИЛАСЬ',
    'Items to lose': 'Будет потеряно',
    'Expired slots': 'Истекшие слоты',
    'Left time': 'Осталось',
    'Expires in:': 'Истекает через:',
    'Grace period ends:': 'Льготный период:',
    'No items in market.': 'Нет товаров на рынке.',
    'No jobs available.': 'Нет доступных контрактов.',
    'No archived expeditions found.': 'Архив экспедиций пуст.',
    '✓ Collected': '✓ Собрано',
    '✗ Deleted': '✗ Удалено',
    'Ready': 'Готово',
    'Alarm sounding...': 'Звучит сигнал...',
    'OPEN': 'ОТКРЫТ',
    'IN PROGRESS': 'В ПРОЦЕССЕ',
    'EXPIRED': 'ИСТЁК',
    'BOUGHT': 'КУПЛЕНО',
    'Rarity': 'Редкость',
    'Sell Price': 'Цена продажи',
    'Craftable': 'Крафт',
    'Usable': 'Используемое',
    'Details': 'Детали',
    'Price': 'Цена',
    'Price Modifier': 'Модификатор цены',
    'Mercenary:': 'Наёмник:',
    'Total Cost:': 'Общая стоимость:',
    'Insurance:': 'Страховка:',
    'Risk Score:': 'Риск:',
    'Open Cost:': 'Открытие:',
    'Items Inside:': 'Предметов внутри:',
};

function ruTime(str) {
    return str
        .replace(/(\d+)d\b/g, '$1д')
        .replace(/(\d+)h\b/g, '$1ч')
        .replace(/(\d+)m\b/g, '$1м')
        .replace(/(\d+)s\b/g, '$1с');
}

const PATTERN_RU = [
    [/^⏳\s*Jobs Reset:\s*(.*)$/, (_, rest) => `⏳ Сброс работ: ${ruTime(rest)}`],
    [/^Jobs Reset:\s*(.*)$/, (_, rest) => `Сброс работ: ${ruTime(rest)}`],
    [/^⏳\s*Next Task:\s*(.*)$/, (_, rest) => `⏳ След. задание: ${ruTime(rest)}`],
    [/^Last updated:\s*(.*)$/i, (_, rest) => `Обновлено: ${ruTime(rest)}`],
    [/^Updated\s+just now$/i, () => 'Обновлено только что'],
    [/^Updated\s+(.+)\s+ago$/i, (_, rest) => `Обновлено ${ruTime(rest)} назад`],
    [/^Updated:\s*(.*)$/i, (_, rest) => `Обновлено: ${ruTime(rest)}`],
    [/^(?:⚠️\s*)?(\S+)\s+market(?: server)? is currently unreachable\s*\(([\s\S]+?)\)\.?(\s*USOL mercenaries may be unavailable\.)?$/i, (_, srv, reason, extra) => {
        const r = ruTime(reason)
            .replace(/\s+/g, ' ')
            .replace(/in maintenance/g, 'на техработах')
            .replace(/remaining/g, 'осталось');
        return `⚠️ Сервер рынка ${srv} сейчас недоступен (${r}).${extra ? ' Наёмники USOL могут быть недоступны.' : ''}`;
    }],
    [/^(?:⚠️\s*)?(\S+)\s+market(?: server)? is currently unreachable\.?(\s*USOL mercenaries may be unavailable\.)?$/i, (_, srv, extra) => `⚠️ Сервер рынка ${srv} сейчас недоступен.${extra ? ' Наёмники USOL могут быть недоступны.' : ''}`],
    [/^Credits:\s*(.*)$/, (_, rest) => `Кредиты: ${rest}`],
    [/^Reputation\s*[—-]\s*Level\s*(.*)$/, (_, rest) => `Репутация — Уровень ${rest}`],
    [/^Progress:\s*(.+)$/, (_, rest) => {
        const r = rest
            .replace(/Level Locked:\s*(Yes|No)/g, (__, v) => `Уровень заблокирован: ${v === 'Yes' ? 'Да' : 'Нет'}`)
            .replace(/Max Level:\s*(Yes|No)/g, (__, v) => `Макс. уровень: ${v === 'Yes' ? 'Да' : 'Нет'}`);
        return `Прогресс: ${r}`;
    }],
    [/^Level Locked:\s*(Yes|No)(\s*·?)$/, (_, val, dot) => `Уровень заблокирован: ${val === 'Yes' ? 'Да' : 'Нет'}${dot}`],
    [/^Max Level:\s*(Yes|No)$/, (_, val) => `Макс. уровень: ${val === 'Yes' ? 'Да' : 'Нет'}`],
    [/^Items List\s*\((.+)\)$/, (_, n) => `Список товаров (${n})`],
    [/^Jobs List\s*\((.+)\)$/, (_, n) => `Список работ (${n})`],
    [/^Access Level:\s*(.*)$/, (_, rest) => `Уровень доступа: ${rest}`],
    [/^Duration:\s*(.*)$/, (_, rest) => `Длительность: ${rest}`],
    [/^Access Type:\s*(.*)$/, (_, rest) => `Тип доступа: ${rest}`],
    [/^Server:\s*(.*)$/, (_, rest) => `Сервер: ${rest}`],
    [/^Manufacturer:\s*(.*)$/, (_, rest) => `Производитель: ${rest}`],
    [/^Tier:\s*(.*)$/, (_, rest) => `Тир: ${rest}`],
    [/^Type:\s*(.*)$/, (_, rest) => `Тип: ${rest}`],
    [/^\((\d+)\s+pending\)$/, (_, n) => `(${n} ожидает)`],
    [/^⏳\s*Deadline:\s*(.+)\s+remaining$/, (_, rest) => `⏳ Дедлайн: осталось ${ruTime(rest)}`],
    [/^(⏳\s*)?(?:\d+[dhms](?:\s*:\s*|\s+))*\d+[dhms]$/, (m) => ruTime(m)],
    [/^Risk:\s*(.*)$/, (_, rest) => `Риск: ${rest}`],
    [/^Loot:\s*(.*)$/, (_, rest) => `Добыча: ${rest}`],
    [/^(🎖️\s*)?Score:\s*(.*)$/, (_, badge, rest) => `${badge || ''}Оценка: ${rest}`],
    [/^Faction:\s*(.*)$/, (_, rest) => `Фракция: ${rest}`],
    [/^Rank:\s*(.*)$/, (_, rest) => `Ранг: ${rest}`],
    [/^Rank:\s*(.+?)\s*·\s*Missions:\s*(.+)$/, (_, r, m) => `Ранг: ${r} · Миссии: ${m}`],
    [/^Spec:\s*(.*)$/, (_, rest) => `Спец.: ${rest}`],
    [/^Trait:\s*(.*)$/, (_, rest) => `Черта: ${rest}`],
    [/^Rep Required:\s*(.*)$/, (_, rest) => `Треб. реп.: ${rest}`],
    [/^·\s*Risk:\s*(.*)$/, (_, rest) => `· Риск: ${rest}`],
    [/^Failed-Survive:\s*(.*)$/, (_, rest) => `Выживание при провале: ${rest}`],
    [/^·\s*Death:\s*(.*)$/, (_, rest) => `· Смерть: ${rest}`],
    [/^Cost:\s*(.+)$/, (_, rest) => `Стоимость: ${rest}`],
    [/^Extension:\s*v(.*)$/, (_, rest) => `Расширение: v${rest}`],
    [/^Status:\s*(.*)$/i, (_, rest) => `Статус: ${EXACT_RU[rest] || rest}`],
    [/^Detected:\s*(.*)$/, (_, rest) => `Обнаружено: ${rest}`],
    [/^Delayed\s*[—-]\s*waiting for\s*(.*)$/, (_, rest) => `Отложено — ожидание ${rest}`],
    [/^Logs copied\s*\((.*)$/, (_, rest) => `Логи скопированы (${rest}`],
    [/^Extend\s*\((.*)$/, (_, rest) => `Продлить (${rest}`],
    [/^\((\d+),\s*(\d+)\s+in-progress(?:,\s*(\d+)\s+bugged)?\)$/, (_, a, b, c) => c ? `(${a}, ${b} в процессе, ${c} с багом)` : `(${a}, ${b} в процессе)`],
    [/^\((\d+)\s+available\)$/, (_, a) => `(${a} доступно)`],
    [/^\((\d+)\s+servers?\)$/, (_, a) => `(${a} серв.)`],
    [/^\((\d+)\s+files?\)$/, (_, a) => `(${a} файл.)`],
    [/^(·\s*)?Claimed:\s*(.*)$/, (_, dot, rest) => `${dot || ''}Получено: ${rest}`],
    [/^(·\s*)?Streak:\s*(.*)$/, (_, dot, rest) => `${dot || ''}Серия: ${rest}`],
    [/^(·\s*)?Difficulty:\s*(.*)$/, (_, dot, rest) => `${dot || ''}Сложность: ${rest}`],
    [/^(·\s*)?Bonus:\s*(.*)$/, (_, dot, rest) => `${dot || ''}Бонус: ${rest}`],
    [/^(·\s*)?Missions:\s*(.*)$/, (_, dot, rest) => `${dot || ''}Миссии: ${rest}`],
    [/^🕐\s*Completed\s+(.*)$/, (_, rest) => `🕐 Завершено ${ruTime(rest)}`],
    [/^Loot\s*\((\d+)\s+items?\)$/, (_, n) => `Добыча (${n})`],
];

function shouldSkipNode(node) {
    const el = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
    if (!el) return true;
    if (el.closest('#autoJobLogsList, #valuableLogsList, #themeDropdown .theme-swatch, script, style')) return true;
    return false;
}

function translateStringToRu(str) {
    if (!str) return str;
    const trimmed = str.trim();
    if (!trimmed) return str;
    let mapped = EXACT_RU[trimmed];
    if (!mapped) {
        for (const [re, fn] of PATTERN_RU) {
            const m = trimmed.match(re);
            if (m) {
                mapped = fn(...m);
                break;
            }
        }
    }
    if (!mapped) return null;
    const lead = str.match(/^\s*/)[0];
    const trail = str.match(/\s*$/)[0];
    return lead + mapped + trail;
}

function processElementAttributes(el) {
    if (shouldSkipNode(el)) return;
    for (const [attr, map] of [['title', origTitleMap], ['placeholder', origPlaceholderMap]]) {
        if (!el.hasAttribute(attr)) continue;
        const cur = el.getAttribute(attr);
        if (!map.has(el)) {
            map.set(el, cur);
        } else {
            const prevOrig = map.get(el);
            const prevTr = translateStringToRu(prevOrig);
            if (cur !== prevOrig && cur !== prevTr) {
                map.set(el, cur);
            }
        }
        const orig = map.get(el);
        if (currentLang === 'ru') {
            const tr = translateStringToRu(orig);
            if (tr && cur !== tr) el.setAttribute(attr, tr);
        } else {
            if (cur !== orig) el.setAttribute(attr, orig);
        }
    }
}

function processTextNode(node) {
    if (shouldSkipNode(node)) return;
    const cur = node.nodeValue;
    if (!cur || !cur.trim()) return;
    if (!origTextMap.has(node)) {
        origTextMap.set(node, cur);
    } else {
        // If another script updated the English text dynamically, capture the new original
        const prevOrig = origTextMap.get(node);
        const prevTr = translateStringToRu(prevOrig);
        if (cur !== prevOrig && cur !== prevTr) {
            origTextMap.set(node, cur);
        }
    }
    const orig = origTextMap.get(node);
    if (currentLang === 'ru') {
        const tr = translateStringToRu(orig);
        if (tr && cur !== tr) node.nodeValue = tr;
    } else {
        if (cur !== orig) node.nodeValue = orig;
    }
}

function applyTranslationToSubtree(root) {
    if (!root || isApplyingTranslation) return;
    isApplyingTranslation = true;
    try {
        if (root.nodeType === Node.TEXT_NODE) {
            processTextNode(root);
            return;
        }
        if (root.nodeType === Node.ELEMENT_NODE) {
            processElementAttributes(root);
        }
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null);
        let n;
        while ((n = walker.nextNode())) {
            if (n.nodeType === Node.TEXT_NODE) {
                processTextNode(n);
            } else if (n.nodeType === Node.ELEMENT_NODE) {
                processElementAttributes(n);
            }
        }
    } finally {
        isApplyingTranslation = false;
    }
}

function updateLangButton() {
    const btn = document.getElementById('langToggleBtn');
    if (btn) {
        btn.textContent = currentLang === 'ru' ? 'RU' : 'EN';
    }
}

export function applyLanguage(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'en';
    document.documentElement.lang = currentLang;
    updateLangButton();
    applyTranslationToSubtree(document.body);
}

// Initialize language toggle & observer
const langToggleBtn = document.getElementById('langToggleBtn');
if (langToggleBtn) {
    langToggleBtn.addEventListener('click', async () => {
        const nextLang = currentLang === 'ru' ? 'en' : 'ru';
        applyLanguage(nextLang);
        await chrome.storage.sync.set({ [LANG_STORAGE_KEY]: nextLang });
    });
}

chrome.storage.sync.get(LANG_STORAGE_KEY, (data) => {
    applyLanguage(data[LANG_STORAGE_KEY] || 'en');
});

let pendingMutationRaf = null;
const dirtyMutationNodes = new Set();
const observer = new MutationObserver((mutations) => {
    if (isApplyingTranslation || currentLang !== 'ru') return;
    for (const m of mutations) {
        if (m.type === 'characterData') {
            if (m.target) dirtyMutationNodes.add(m.target);
        } else if (m.type === 'childList') {
            for (const added of m.addedNodes) {
                dirtyMutationNodes.add(added);
            }
        }
    }
    if (dirtyMutationNodes.size === 0 || pendingMutationRaf) return;
    pendingMutationRaf = requestAnimationFrame(() => {
        pendingMutationRaf = null;
        const nodes = Array.from(dirtyMutationNodes);
        dirtyMutationNodes.clear();
        for (const node of nodes) {
            if (node.isConnected) {
                applyTranslationToSubtree(node);
            }
        }
    });
});
observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
});
