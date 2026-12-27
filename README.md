# TaskFlow — КП 2.14, автентифікація

Гілка practical-11-auth продовжує КП 2.13. Версія призначена для локального навчання.

## Запуск

У корені виконайте npm ci, npm run db:migrate і npm run api:dev.
В іншому терміналі виконайте npm run dev -- --host 127.0.0.1 --port 5173 --strictPort.
Відкрийте http://127.0.0.1:5173/ та зареєструйте навчальний акаунт із тестовим паролем від 12 символів.

## Зміни

- Міграція 0002_auth.sql додає users, sessions та owner_id.
- Наявний projectId перейменовано на project_id зі збереженням даних.
- Текстові UUID, createdAt та updatedAt попередньої схеми збережено.
- Сервер використовує scrypt N=16384, r=8, p=5 зі сіллю, SHA-256 для випадкових токенів і сесії на 8 годин.
- CRUD перевіряє owner_id із серверної сесії. Записи з owner_id = NULL залишаються поза приватними списками.
- Видалення проєкту із завданнями повертає 409.
- Клієнт зберігає токен у sessionStorage, відновлює сесію через /api/auth/me й очищує стан після 401.
- AppBeforeAuth.vue зберігає попередню оболонку. Попередні сторінки, Pinia та IndexedDB збережено у проєкті.
- Vite proxy передає /api на локальний Worker. Приватні відповіді мають Cache-Control: no-store.

## API

POST /api/auth/register — реєстрація, HTTP 201.
POST /api/auth/login — вхід, HTTP 200.
GET /api/auth/me — чинна сесія.
POST /api/auth/logout — відкликання сесії.
GET / POST / PUT / DELETE /api/tasks та /api/projects — приватні ресурси власника.

Публікація й production-захист належать наступному етапу.
Для production потрібні HTTPS, захист від XSS, HttpOnly/Secure cookies із CSRF-захистом,
обмеження частоти входів та аудит. Тестові токени, паролі й локальна D1 виключені з Git.
