# TodoApp (PERN + TypeScript)

Todo full-stack app (PostgreSQL + Express + React + Node).

---

## Технологии

**Клиент:**       React + TypeScript + Vite (Bootstrap 5)  
**Сервер:**       Node.js + Express + TypeScript  
**База данных:**  PostgreSQL (`todo` с полями `todo_id`, `description`)  
**Тесты:**        Jest + Supertest  
**Документация:** Swagger UI на `/docs`

---

## Схема взаимодействия

Клиент делает запросы к серверу на `/todos`:

| Метод | Путь       | Описание             |
|-------|-----------|--------------------|
| GET   | /todos    | Получить список задач |
| POST  | /todos    | Создать задачу       |
| PUT   | /todos/:id| Обновить задачу      |
| DELETE| /todos/:id| Удалить задачу       |

Компоненты: `InputTodo`, `ListTodos`, `EditTodo` → используют соответствующие обращения к API.

---

## Быстрый старт

### 1. Требования

- Node.js 18+
- PostgreSQL 14+

### 2. Настройки окружения

**Сервер:** `server/.env`

```env
PORT=5000
DATABASE_URL=postgres://user:pass@localhost:5432/tododb
````

**Тесты:** `server/.env.test`

```env
DATABASE_URL=postgres://user:pass@localhost:5432/tododb_test
```

**Клиент:** `client/.env`

```env
VITE_API_URL=http://localhost:5000
```

### 3. Установка зависимостей

```bash
# корень
npm i

# сервер
cd server
npm i

# клиент
cd ../client
npm i
```

### 4. Запуск разработки

В двух терминалах:

```bash
cd server && npm run dev
cd client && npm run dev
```

Или из корня через concurrently (если настроено):

```bash
npm run dev
```

---

## Сборка и запуск в продакшене

**Сервер:**

```bash
cd server
npm run build
npm start   # node dist/index.js
```

**Клиент:**

```bash
cd ../client
npm run build
npm run preview   # или раздавай статикой с любого сервера
```

---

## API

**Базовый URL:** `http://localhost:5000`

| Метод  | Путь       | Описание              | Тело запроса                | Ответ                   |
| ------ | ---------- | --------------------- | --------------------------- | ----------------------- |
| GET    | /todos     | Список задач          | —                           | 200 → `Todo[]`          |
| POST   | /todos     | Создать задачу        | `{ "description": string }` | 201 → `Todo`            |
| GET    | /todos/:id | Получить задачу по id | —                           | 200 → `Todo` / 404      |
| PUT    | /todos/:id | Обновить текст задачи | `{ "description": string }` | 200 → `Todo` / 400 /404 |
| DELETE | /todos/:id | Удалить задачу        | —                           | 204 (или 200) / 404     |

**Тип Todo:**

```ts
interface Todo {
  todo_id: number;      // или id: number, если алиасом
  description: string;
}
```

---

## Swagger UI

- Спека OpenAPI: `server/src/openapi.yaml`
- UI: GET `/docs`
- Подключено через `swagger-ui-express` и `yamljs`.

---

## Тесты

**Набор кейсов:**

- `GET /todos` пустая БД → 200 и `[]`
- `POST /todos` валидный → 201 и объект
- `POST /todos` пустой → 400
- `GET /todos` после создания → длина 1
- `GET /todos/:id` существующий → 200
- `GET /todos/:id` несуществующий → 404
- `PUT /todos/:id` валидный → 200 и обновлённый объект
- `PUT /todos/:id` пустой → 400
- `DELETE /todos/:id` существующий → 204 (или 200)
- `DELETE /todos/:id` повторно → 404 (или 204, если idempotent)

**Запуск тестов:**

```bash
cd server
npm test   # NODE_ENV=test, БД: tododb_test
```

**Стратегия:**

- `beforeAll` → создать таблицу (если нет)
- `beforeEach` → `TRUNCATE`
- `afterAll` → закрыть пул

---

## Структура репозитория (рекомендация)

```cmd
client/
  src/...
  package.json
  .env

server/
  src/
    express.ts        # создаёт и экспортирует app
    index.ts          # app.listen
    db.ts             # Pool к PostgreSQL
    todo.ts           # роутер /todos
    openapi.yaml      # OpenAPI 3.0
  tests/
    todos.e2e.test.ts # Supertest + Jest
    setup.ts          # создание/очистка
  sql/
    schema.sql
  package.json
  .env
  .env.test
```

---

## Примечания

- Убедись, что фронт использует `VITE_API_URL` для всех запросов.
- На бэке выбери единый стиль ответов для `DELETE` и следуй ему в тестах и Swagger.
