# MedQueue — Full-Stack Clinic Queue Management System

A complete, runnable clinic queue management system built with **Java 25 + Spring Boot 3.5**, **React + Vite + Tailwind CSS**, and **PostgreSQL on Supabase**.

## Features Implemented

- **JWT Role-Based Authentication**: Stateless sign-in with two roles (`FRONT_DESK` and `DOCTOR`).
- **Concurrency-Safe Clinic-Wide Daily Queue Numbering**: Issues sequential tokens (`#001`, `#002`, `#003`...) that reset automatically each day. Protected against millisecond-level race conditions across multiple front desks using a PostgreSQL `INSERT ... ON CONFLICT DO NOTHING` + `SELECT ... FOR UPDATE` row-level lock on `daily_queue_counters` and a unique `(queue_date, queue_number)` database constraint.
- **Front Desk Portal (Light Mode)**: Register patients (Name, Age, Mobile, Doctor), view the newly issued queue slip immediately, and monitor today's active queue.
- **Doctor Dashboard (Light Mode)**: Shows only the signed-in doctor's own queue, with **Call Next Patient** and **Mark as Done** controls. Enforces strict backend ownership so one doctor can never view or modify another doctor's patients.
- **Public Waiting Room Display (High-Contrast Dark Mode, 50/50 Split Screen)**: Accessible at `/display` without signing in. Shows **Now Serving** and the **Next 3** queue numbers for each doctor side by side. Auto-updates in real time over **STOMP WebSockets** (`/ws` → `/topic/public-display`) with an automatic 5-second fallback poll.
- **Strict Public Data Privacy**: The public endpoint (`GET /api/public/display`) and WebSocket topic use a dedicated JPQL query that selects only `queue_code` strings into a PII-free DTO. Patient names, ages, and mobile numbers are never queried, serialized, or transmitted to unauthenticated clients.
- **Today's Patient Log (Separate Top-Nav Tab)**: Displays today's patients with exact timestamps for **Registered At**, **Called At**, and **Done At**, plus status/doctor filters and search.

---

## Project Folder Structure

```text
clinic-queue-system/
├── README.md
├── .gitignore
├── backend/
│   ├── pom.xml
│   ├── .env.example
│   ├── sql/
│   │   └── schema.sql
│   └── src/
│       ├── main/
│       │   ├── java/com/clinic/queue/
│       │   │   ├── ClinicQueueApplication.java
│       │   │   ├── config/
│       │   │   │   ├── DataSeeder.java
│       │   │   │   ├── SecurityConfig.java
│       │   │   │   └── WebSocketConfig.java
│       │   │   ├── controller/
│       │   │   │   ├── AuthController.java
│       │   │   │   ├── DoctorController.java
│       │   │   │   ├── FrontDeskController.java
│       │   │   │   ├── PublicDisplayController.java
│       │   │   │   └── ReportController.java
│       │   │   ├── dto/
│       │   │   │   ├── ApiErrorResponse.java
│       │   │   │   ├── AuthResponse.java
│       │   │   │   ├── DoctorDashboardResponse.java
│       │   │   │   ├── DoctorPublicQueueDto.java
│       │   │   │   ├── DoctorSummaryDto.java
│       │   │   │   ├── LoginRequest.java
│       │   │   │   ├── PublicDisplayResponse.java
│       │   │   │   ├── QueueEntryDto.java
│       │   │   │   └── RegisterPatientRequest.java
│       │   │   ├── entity/
│       │   │   │   ├── DailyQueueCounter.java
│       │   │   │   ├── QueueEntry.java
│       │   │   │   ├── QueueStatus.java
│       │   │   │   ├── Role.java
│       │   │   │   └── User.java
│       │   │   ├── exception/
│       │   │   │   ├── GlobalExceptionHandler.java
│       │   │   │   ├── QueueConflictException.java
│       │   │   │   └── ResourceNotFoundException.java
│       │   │   ├── repository/
│       │   │   │   ├── DailyQueueCounterRepository.java
│       │   │   │   ├── QueueEntryRepository.java
│       │   │   │   └── UserRepository.java
│       │   │   ├── security/
│       │   │   │   ├── ClinicUserDetails.java
│       │   │   │   ├── ClinicUserDetailsService.java
│       │   │   │   ├── JwtAuthenticationFilter.java
│       │   │   │   └── JwtService.java
│       │   │   └── service/
│       │   │       ├── AuthService.java
│       │   │       └── QueueService.java
│       │   └── resources/
│       │       └── application.properties
│       └── test/
│           └── java/com/clinic/queue/
│               └── QueueServiceSecurityAndPrivacyTest.java
└── frontend/
    ├── package.json
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── client.js
        ├── components/
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   └── StatusBadge.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── DoctorDashboardPage.jsx
        │   ├── FrontDeskPage.jsx
        │   ├── LoginPage.jsx
        │   ├── PublicDisplayPage.jsx
        │   └── TodayReportPage.jsx
        └── utils/
            └── formatters.js
```

---

## Prerequisites

1. **Java 25 (JDK 25)** — verify with `java -version`
2. **Apache Maven 3.9+** — verify with `mvn -version`
3. **Node.js 18+ (20 LTS recommended) & npm** — verify with `node -v` and `npm -v`
4. **Supabase Project** (free tier works out of the box)

---

## Step 1: Configure Supabase PostgreSQL

1. Sign in to [Supabase](https://supabase.com) and create a new project (or open an existing one).
2. In your Supabase dashboard, click **Connect** (top bar) → **ORMs / Direct / Session Pooler**.
3. Copy your **Session Pooler** connection details (IPv4-compatible, port `5432`):
   - **Host**: e.g. `aws-0-ap-south-1.pooler.supabase.com`
   - **Port**: `5432`
   - **Database**: `postgres`
   - **User**: `postgres.<your-project-ref>`
   - **Password**: Your Supabase database password
4. Configure the backend using **either** Option A or Option B:

   **Option A — Edit `backend/src/main/resources/application.properties` directly**
   ```properties
   spring.datasource.url=jdbc:postgresql://aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require
   spring.datasource.username=postgres.YOUR_PROJECT_REF
   spring.datasource.password=YOUR_SUPABASE_DB_PASSWORD
   ```

   **Option B — Use Environment Variables** (recommended so secrets stay out of Git)
   ```bash
   export DB_URL="jdbc:postgresql://aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require"
   export DB_USERNAME="postgres.YOUR_PROJECT_REF"
   export DB_PASSWORD="YOUR_SUPABASE_DB_PASSWORD"
   export JWT_SECRET="replace-with-a-random-secret-key-at-least-32-chars"
   ```

> **Automatic Schema & Seed Data**: When Spring Boot starts, Hibernate (`spring.jpa.hibernate.ddl-auto=update`) automatically creates the `users`, `daily_queue_counters`, and `queue_entries` tables, and `DataSeeder` automatically inserts the default staff accounts. You can also inspect `backend/sql/schema.sql` if you prefer to review or pre-create the tables in the Supabase SQL Editor.

---

## Step 2: Run the Backend (Spring Boot)

### Via Terminal
```bash
cd clinic-queue-system/backend
mvn clean spring-boot:run
```

### Via IntelliJ IDEA
1. Click **File → Open** and select the `clinic-queue-system/backend` folder (or `pom.xml` as a Maven project).
2. Go to **File → Project Structure → Project** and set **SDK** to **Java 25**.
3. Wait for Maven dependencies to finish syncing.
4. Open `ClinicQueueApplication.java` and click the green **Run** button (configure `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` in **Run → Edit Configurations → Environment variables** if using Option B).

### Via VS Code
1. Install the **Extension Pack for Java** (`vscjava.vscode-java-pack`) and **Spring Boot Extension Pack**.
2. Open the `clinic-queue-system` folder in VS Code.
3. Open a terminal in `backend/` and run `mvn spring-boot:run` (or click **Run** above `main()` in `ClinicQueueApplication.java`).

The backend runs on **`http://localhost:8080`**.

---

## Step 3: Run the Frontend (React + Vite)

1. Open a second terminal:
   ```bash
   cd clinic-queue-system/frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
2. Open **`http://localhost:5173`** in your browser.

---

## Default Demo Accounts

| Role | Username | Password | Details |
| :--- | :--- | :--- | :--- |
| **Front Desk** | `desk1` | `Desk@123` | Front Desk 1 (Reception) |
| **Doctor 1** | `dr.ananya` | `Doctor@123` | Dr. Ananya Rao — General Medicine (Room 1) |
| **Doctor 2** | `dr.karthik` | `Doctor@123` | Dr. Karthik Menon — Internal Medicine (Room 2) |

> **Adding a Second Front Desk**: The backend already supports multiple concurrent desks safely. To add `desk2`, duplicate the `seedUserIfMissing("desk1", ...)` line in `DataSeeder.java` with `"desk2"` and restart the backend.

---

## API Reference

| Method | Endpoint | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT token |
| `GET` | `/api/auth/me` | Authenticated | Return current user profile |
| `GET` | `/api/desk/doctors` | `FRONT_DESK` | List active doctors |
| `POST` | `/api/desk/patients` | `FRONT_DESK` | Register patient & issue next daily queue number |
| `GET` | `/api/desk/queue/today` | `FRONT_DESK` | View today's clinic queue |
| `GET` | `/api/doctor/queue` | `DOCTOR` | View only the signed-in doctor's queue |
| `POST` | `/api/doctor/queue/call-next` | `DOCTOR` | Call next waiting patient in own queue |
| `POST` | `/api/doctor/queue/{id}/done` | `DOCTOR` | Mark own in-consultation patient as Done |
| `GET` | `/api/reports/today` | `FRONT_DESK`, `DOCTOR` | Today's patient log with exact timestamps |
| `GET` | `/api/public/display` | Public (No Auth) | Queue numbers only (zero PII) |
| `WS` | `/ws` → `/topic/public-display` | Public (No Auth) | Live WebSocket updates (zero PII) |

---

## Verification Checklist

1. **Run Backend Unit Tests**:
   ```bash
   cd clinic-queue-system/backend
   mvn test
   ```
2. **Test Live Public Display**:
   - Open `http://localhost:5173/display` in a separate window (no sign-in).
   - Sign in as `desk1` in another window and register 2–3 patients for Dr. Ananya and Dr. Karthik.
   - Sign in as `dr.ananya` in an incognito window, click **Call Next Patient**, and watch `/display` update immediately without refreshing.
3. **Verify Zero-PII Privacy**:
   - On `/display`, open Browser DevTools → **Network** tab → inspect `GET /api/public/display` and the `/ws` WebSocket frames. Confirm only `doctorName`, `specialty`, `roomNumber`, `currentlyServing`, and `nextUp` token strings appear—never any patient name or mobile number.
4. **Verify Doctor Authorization**:
   - Attempting to call `POST /api/doctor/queue/{entryId}/done` with Dr. Karthik's JWT for an entry assigned to Dr. Ananya returns `403 Forbidden`.


## Live Application
- **Live App:** https://clinic-queue-app-x8qx.onrender.com
- **Public Waiting Room Screen (No Sign-In):** https://clinic-queue-app-x8qx.onrender.com/display

## What Is Not Finished (Planned for Phase 2)
- English/Tamil language toggle and Web Speech API voice announcements on `/display`.
- QR-code patient self check-in page.
- Patients-per-doctor-per-hour analytics chart.
- Admin UI for adding extra staff accounts and a Skip/Re-queue option for absent patients.
