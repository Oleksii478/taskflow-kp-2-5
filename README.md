# TaskFlow — КП 2.13, D1 CRUD

Робоча гілка kp-2-13-d1. Навчальний CRUD API запускається локально.
Хмарну D1 taskflow-db створено, binding DB налаштовано у taskflow-api/wrangler.jsonc.
Локальна міграція створює projects і tasks. Хмарна база та локальна база мають окремі дані.

## Запуск

У корені репозиторію

~~~sh
npm ci
npm run db:migrate
npm run api:dev
~~~

В іншому терміналі

~~~sh
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
~~~

Відкрийте http://127.0.0.1:5173 і перейдіть за посиланням «Серверні дані D1».
Порт API — 8787. Значення VITE_API_URL можна задати у .env.local.
Локальна база зберігається в taskflow-api/.wrangler/state.
Для повторного перегляду збережених даних запускайте Worker із тією самою конфігурацією.

## Маршрути

GET /api/health перевіряє SELECT 1 і повертає database: connected.
Для /api/projects та /api/tasks реалізовано GET, POST, GET /:id, PUT /:id, DELETE /:id.
POST повертає 201, PUT — 200, DELETE — 204.
Помилки мають коди 400, 404, 405, 415 або 500.

Приклад завдання

~~~json
{"title":"Перевірити D1","description":"","status":"done","priority":"high","projectId":null}
~~~

Статуси серверних даних — todo, in_progress, done.
Видалення проєкту зберігає завдання з projectId = null.

## Додаткові завдання

GET /api/tasks?status=done — параметризований фільтр за статусом.
GET /api/tasks?q=D1 — параметризований пошук за частиною назви.
Обидва параметри можна поєднувати.

## Перевірка

npm run build збирає клієнт. npm run api:build перевіряє збірку Worker.
CRUD перевірено з локальною D1, включно з перезапуском Worker.
До публікації CRUD потрібен контроль доступу згідно з умовами практичної.
