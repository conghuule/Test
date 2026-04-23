# Mini LMS - Technical Documentation

Tai lieu ky thuat cho project quan ly trung tam hoc tap mini, gom backend API, frontend dashboard va database PostgreSQL.

## 1. Muc tieu nghiep vu

He thong giai quyet 4 bai toan chinh:

- Quan ly `Parent` (phu huynh) va `Student` (hoc sinh).
- Quan ly lop hoc theo lich trong tuan (`Class` + `day_of_week` + `time_slot`).
- Dang ky hoc sinh vao ca hoc cu the (`ClassRegistration` voi `scheduled_at`).
- Quan ly goi hoc (`Subscription`) va tru/buoi hoan session theo quy tac huy lop.

## 2. Tech Stack

- Backend: `Node.js`, `Express`, `Prisma ORM`, `dayjs`
- Frontend: `React 18`, `Vite`
- Database: `PostgreSQL 16`
- Runtime: `Docker`, `docker compose`

## 3. Cau truc thu muc

```text
.
|- docker-compose.yml
|- backend/
|  |- prisma/schema.prisma
|  |- prisma/seed.js
|  |- src/
|     |- routes/api.js
|     |- controllers/
|     |- services/subscriptionService.js
|     |- utils/date.js
|- frontend/
|  |- src/
|     |- App.jsx
|     |- components/forms/*
|     |- components/schedule/WeeklySchedule.jsx
|     |- services/lmsApi.js
|     |- services/apiClient.js
```

## 4. Cach chay du an

### 4.1 Yeu cau

- Cai dat Docker Desktop (hoac Docker Engine + Compose plugin)
- Cong mo:
  - `3000` (frontend)
  - `4000` (backend)
  - `5432` (postgres)

### 4.2 Chay bang Docker

```bash
docker compose up --build
```

URL:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:4000`
- Health check: `http://localhost:4000/health`
- API Docs (Swagger): `http://localhost:4000/api-docs`

Luu y:

- Backend container startup se chay `prisma db push`, `seed`, sau do moi start server.
- Neu may bao `docker: command not found`, can cai dat Docker truoc.

### 4.3 Chay local khong Docker

Backend:

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run seed
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 3000
```

## 5. Kien truc he thong

## 5.1 So do tong quan

```mermaid
flowchart LR
  U[User Browser] --> FE[React Vite Frontend]
  FE -->|HTTP JSON| BE[Express API]
  BE --> C[Controllers]
  C --> S[Domain Service
  subscriptionService]
  C --> P[Prisma Client]
  S --> P
  P --> DB[(PostgreSQL)]
```

## 5.2 Layer backend

- `routes`: mapping endpoint -> controller function.
- `controllers`: validate input, orchestration business flow, return HTTP response.
- `services`: logic domain tai su dung (`getValidSubscription`, refund lookup).
- `lib/prisma.js`: singleton Prisma client.
- `constants/messages.js`: thong diep loi/chuan hoa response message.

## 5.3 Kien truc frontend

- `App.jsx`: container component, quan ly state tong (`parents`, `students`, `classes`, notice).
- `components/forms/*`: nhap lieu tao parent, student, registration.
- `services/lmsApi.js`: API facade theo use case.
- `services/apiClient.js`: wrapper `fetch`, throw error theo message backend.

## 6. Luong nghiep vu quan trong

## 6.1 Dang ky hoc sinh vao lop

```mermaid
sequenceDiagram
  actor User
  participant FE as Frontend
  participant API as Backend API
  participant DB as PostgreSQL

  User->>FE: Submit registration form
  FE->>API: POST /api/classes/:class_id/register
  API->>DB: Find Class + Student
  API->>API: Validate weekday(scheduled_at)
  API->>DB: Count class registrations at scheduled_at
  API->>DB: Check student time-slot conflict
  API->>DB: Find valid subscription
  alt valid
    API->>DB: Transaction create registration
    API->>DB: Increment used_sessions
    API-->>FE: 201 Created
  else invalid
    API-->>FE: 4xx with message
  end
```

Rule dang ky:

- `scheduled_at` phai la ngay gio hop le ISO.
- Thu cua `scheduled_at` phai trung `class.day_of_week`.
- Lop khong duoc vuot `max_students` tai cung `scheduled_at`.
- Hoc sinh khong duoc trung time slot voi lop khac o cung `scheduled_at`.
- Hoc sinh phai co subscription con han va con session.
- Dang ky thanh cong se `increment used_sessions`.

## 6.2 Huy dang ky

- Endpoint: `DELETE /api/registrations/:id`
- Rule hoan session:
  - Huy truoc hon `24h`: refund 1 session (`used_sessions - 1`) neu tim duoc subscription phu hop.
  - Huy trong `24h` tro lai: khong refund.
- Dashboard co bang `Registrations` cho phep huy truc tiep tung dang ky.

## 7. Database Design

## 7.1 ERD

```mermaid
erDiagram
  Parent ||--o{ Student : has
  Student ||--o{ Subscription : owns
  Student ||--o{ ClassRegistration : joins
  Class ||--o{ ClassRegistration : contains

  Parent {
    int id PK
    string name
    string phone
    string email UNIQUE
    datetime createdAt
    datetime updatedAt
  }

  Student {
    int id PK
    string name
    datetime dob
    string gender
    string current_grade
    int parent_id FK
    datetime createdAt
    datetime updatedAt
  }

  Class {
    int id PK
    string name
    string subject
    enum day_of_week
    string time_slot
    string teacher_name
    int max_students
    datetime createdAt
    datetime updatedAt
  }

  ClassRegistration {
    int id PK
    int class_id FK
    int student_id FK
    datetime scheduled_at
    datetime createdAt
  }

  Subscription {
    int id PK
    int student_id FK
    string package_name
    datetime start_date
    datetime end_date
    int total_sessions
    int used_sessions
    datetime createdAt
    datetime updatedAt
  }
```

## 7.2 Rang buoc va index quan trong (Prisma)

- `Parent.email`: `@unique`.
- `Student.parentId`: FK -> `Parent.id`, index `@@index([parentId])`.
- `Class.dayOfWeek`: index `@@index([dayOfWeek])`.
- `ClassRegistration`:
  - unique theo bo 3 `@@unique([classId, studentId, scheduledAt])`.
  - index `@@index([classId, scheduledAt])` de dem si so nhanh.
  - index `@@index([studentId, scheduledAt])` de check conflict nhanh.
- `Subscription`: index `@@index([studentId, endDate])` de tim goi con han.

## 8. API Reference (tat ca prefix `/api`)

## 8.1 Parent

- `POST /parents`
  - Body: `{ name, phone, email }`
  - 409 neu email da ton tai.
- `GET /parents/:id`
- `GET /parents`

## 8.2 Student

- `POST /students`
  - Body: `{ name, dob, gender, current_grade, parent_id }`
  - 404 neu `parent_id` khong ton tai.
- `GET /students/:id`
  - Include: `parent`, `subscriptions`, `registrations.class`
- `GET /students`

## 8.3 Class

- `POST /classes`
  - Body: `{ name, subject, day_of_week, time_slot, teacher_name, max_students }`
  - `day_of_week` phai nam trong `MONDAY..SUNDAY`
- `GET /classes?day=MONDAY`

## 8.4 Registration

- `GET /registrations`
  - Tra ve danh sach dang ky kem `student` va `class` de phuc vu man hinh quan tri.
- `POST /classes/:class_id/register`
  - Body: `{ student_id, scheduled_at }`
  - Validate: weekday match, capacity, duplicate, conflict, subscription.
- `DELETE /registrations/:id`
  - Tra ve `{ message, refunded_session }`

## 8.5 Subscription

- `POST /subscriptions`
  - Body: `{ student_id, package_name, start_date, end_date, total_sessions }`
- `PATCH /subscriptions/:id/use`
  - Tang `used_sessions` len 1 neu con han va con session.
- `GET /subscriptions/:id`
  - Tra ve them `remaining_sessions`.

## 9. Error Handling

- Loi validation/du lieu: `400`
- Khong tim thay resource: `404`
- Duplicate unique (Prisma `P2002`): `409`
- Loi he thong: `500` voi message `Internal server error`

## 10. Seed data

Script `backend/prisma/seed.js` tao du lieu mau:

- 2 parents
- 3 students
- 3 classes
- 3 subscriptions

Dung cho demo nhanh workflow tao hoc sinh, dang ky lop, tinh session.

## 11. Huong mo rong de production

- Them auth (JWT/session) va RBAC.
- Them migration strategy (`prisma migrate`) thay vi `db push` cho moi truong prod.
- Them test:
  - Unit test cho service `subscriptionService`.
  - Integration test cho endpoints register/cancel.
- Them observability (request logging, metrics, tracing).
- Tach layer DTO/schema validation bang `zod` hoac `joi`.
