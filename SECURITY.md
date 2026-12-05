# Политика безопасности / Security Policy

**[🇷🇺 Русская версия](#русская-версия) | [🇬🇧 English version](#english-version)**

---

## Русская версия

### Поддерживаемые версии

| Версия | Поддерживается |
| ------ | -------------- |
| 1.0.x  | :white_check_mark: |
| < 1.0  | :x: |

### Сообщение об уязвимости

Если вы обнаружили уязвимость безопасности в **COR3 Helper Enhanced**, пожалуйста, сообщите о ней ответственно:

1. **Не** открывайте публичный Issue.
2. Используйте приватную отправку отчётов об уязвимостях на GitHub (Private vulnerability reporting) или свяжитесь с мейнтейнером напрямую.
3. Опишите суть уязвимости, шаги для воспроизведения и возможные последствия.

### Область работы

Расширение работает полностью на стороне клиента в браузере. Оно:
- Перехватывает WebSocket-сообщения только на `cor3.gg`
- Хранит данные локально в `chrome.storage.local`, `chrome.storage.sync` и `IndexedDB`
- Не отправляет ваши данные на сторонние серверы
- Не собирает и не хранит учётные данные авторизации

### Реакция

Мы стараемся подтвердить получение отчёта в течение 48 часов и подготовить исправление для подтверждённых уязвимостей в течение 7 дней.

---

## English Version

### Supported Versions

| Version | Supported |
| ------- | --------- |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x: |

### Reporting a Vulnerability

If you discover a security vulnerability in **COR3 Helper Enhanced**, please report it responsibly:

1. **Do not** open a public issue.
2. Use GitHub's private vulnerability reporting feature or contact the maintainer directly.
3. Include a description of the vulnerability, steps to reproduce, and potential impact.

### Scope

This extension runs entirely client-side in the browser. It:
- Intercepts WebSocket messages on `cor3.gg` only
- Stores data locally in `chrome.storage.local`, `chrome.storage.sync`, and `IndexedDB`
- Does not transmit data to any external server
- Does not collect or store authentication credentials

### Response

We will acknowledge receipt within 48 hours and aim to provide a fix or mitigation within 7 days for confirmed vulnerabilities.
