# TaskFlow — КП 2.12

Продовження КП 2.10 з REST API Cloudflare Workers. Клієнт розміщено в корені,
окремий серверний проєкт — у taskflow-api.

## Запуск

Виконайте npm ci в корені. Запустіть npm run api:dev у першому терміналі,
npm run dev — у другому. Відкрийте http://localhost:5173.
Перейдіть до «Про застосунок» і натисніть «Перевірити REST API».

У development клієнт використовує http://localhost:8787.
У production — https://taskflow-api-kp-2-12.minkevicoleksij-7ec.workers.dev.
Змінна VITE_TASKFLOW_API_URL перевизначає адресу.

## Контракт API

| Метод | Шлях | Відповідь |
| --- | --- | --- |
| GET | /api/health | 200, status і service |
| GET | /api/tasks | 200, data і total; фільтри status та q |
| GET | /api/tasks/{id} | 200, data або 404 |
| POST | /api/tasks/validate | 200 і normalized, або 400 / 422 |
| OPTIONS | /api/... | 204 для дозволеного origin, 403 для стороннього |

Приклад JSON для POST

~~~json
{"title":"Перевірити HTTP API","status":"todo","priority":"high"}
~~~

Відповідь має valid: true і normalized з обрізаними пробілами та значеннями
за замовчуванням. Назва — 1–120 символів, опис — до 500.
Статуси — todo, progress, done. Пріоритети — low, medium, high.
Помилка валідації повертає 422 і fields. Некоректний JSON або масив повертає 400.
Невідомий маршрут — 404, непідтримуваний метод — 405 із заголовком Allow.

API містить три демонстраційні завдання. POST перевіряє дані без запису.
CORS дозволяє localhost:5173, 127.0.0.1:5173 та production-клієнт.
Запити не змінюють локальні завдання Pinia та IndexedDB.

## Збірка та публікація

npm run build — збірка клієнта.
npm run api:build — перевірка Worker без публікації.
npm run api:deploy — публікація Worker після входу Wrangler.

Клієнт — https://taskflow-kp-2-5.minkevicoleksij-7ec.workers.dev/
API — https://taskflow-api-kp-2-12.minkevicoleksij-7ec.workers.dev/api/health
