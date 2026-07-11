# Setup Guide - DSA Tracker Platform

This guide provides step-by-step instructions to set up, configure, and run the DSA Tracker Platform locally on your machine.

---

## 📋 Prerequisites

Before you start, make sure you have the following software installed:

1. **Java Development Kit (JDK) 21 or later**
   - Verify installation: `java -version`
2. **Node.js (LTS version recommended)**
   - Verify installation: `node -v` and `npm -v`
3. **PostgreSQL Database Server**
   - Ensure the server is running on the default port `5432`.

---

## 🗄️ 1. Database Setup

The backend connects to a PostgreSQL database instance. Follow these steps to prepare your database:

1. Connect to your PostgreSQL server (e.g., via `psql` or pgAdmin).
2. Create a new database named `dsa_tracker`:
   ```sql
   CREATE DATABASE dsa_tracker;
   ```
3. Ensure you have a user with the username `postgres` and password `postgres`.
   - *Note: If you have a different username or password, update the credentials in [application.properties](file:///c:/Users/Asus/Desktop/Tracker/backend/src/main/resources/application.properties).*
4. The database schema (tables, constraints, etc.) will be automatically initialized and updated on application startup by Spring Boot using the [schema.sql](file:///c:/Users/Asus/Desktop/Tracker/backend/src/main/resources/schema.sql) configuration.

---

## ☕ 2. Backend Setup & Run

There are two ways to run the Spring Boot backend:

### Option A: Using the Automated PowerShell Script (Windows)
If you are on Windows and don't have Maven installed, you can use the pre-configured script in the root directory:
1. Open PowerShell in the project root directory.
2. Run the script:
   ```powershell
   .\run-backend.ps1
   ```
   - **What it does:** It checks your Java version, downloads a portable Apache Maven instance to the local `.maven` directory (if not already downloaded), and runs the Spring Boot application using `mvn spring-boot:run`.

### Option B: Running Manually (Any OS with Maven installed)
If you already have Maven installed globally:
1. Open your terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Build and run the project:
   ```bash
   mvn spring-boot:run
   ```

The backend API server will start on **`http://localhost:8080`**.

---

## ⚛️ 3. Frontend Setup & Run

The frontend is a React application built with TypeScript, Vite, and TailwindCSS.

1. Open a new terminal window and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install the project dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

The frontend application will be hosted on **`http://localhost:5173`** (or another port outputted in the terminal).

---

## 🔍 5. Inspecting the Database (Checking Stored Data)

If you want to verify that users are signing up successfully and your learning progress is being stored securely, you can inspect the PostgreSQL database using two methods:

### Method A: Command-Line Utility (Fast & Simple)
We have added a custom checker class to the backend. Navigate to the `backend` directory and run:
- **Windows (PowerShell):**
  ```powershell
  & "..\.maven\apache-maven-3.9.6\bin\mvn.cmd" compile exec:java '-Dexec.mainClass=com.tracker.CheckDb'
  ```
- **Standard Terminal (if Maven is installed globally):**
  ```bash
  mvn compile exec:java -Dexec.mainClass=com.tracker.CheckDb
  ```
This prints the exact list of registered users (IDs, Names, Emails) and counts of progress/session records directly in the terminal.

### Method B: Graphical Interface (pgAdmin)
1. Launch **pgAdmin 4** (installed automatically with PostgreSQL).
2. Connect to the local server group using your password.
3. Browse to: **Databases** > **dsa_tracker** > **Schemas** > **public** > **Tables**.
4. You will see three tables:
   - `users`: Contains columns `id`, `name`, `email`, `password_hash`, `created_at`, `last_login`.
   - `user_progress`: Contains user progress metrics. All detailed logs (notes, checklists, revisions, streaks) are stored in the modern PostgreSQL **JSONB** column `progress_json`.
   - `user_sessions`: Contains active session tokens.
5. Right-click the `users` table and select **View/Edit Data** > **All Rows** to see the records.

---

## 🌐 6. Port Configuration Summary

| Service | Port | Default URL | Configuration File Location |
| :--- | :--- | :--- | :--- |
| **PostgreSQL Database** | `5432` | `localhost:5432` | [application.properties](file:///c:/Users/Asus/Desktop/Tracker/backend/src/main/resources/application.properties) |
| **Spring Boot Backend** | `8080` | `http://localhost:8080` | [application.properties](file:///c:/Users/Asus/Desktop/Tracker/backend/src/main/resources/application.properties) |
| **Vite Frontend Dev Server** | `5173` | `http://localhost:5173` | [vite.config.ts](file:///c:/Users/Asus/Desktop/Tracker/frontend/vite.config.ts) |

---

## 🛠️ Troubleshooting

- **Database Connection Refused:** Make sure your local PostgreSQL service is running and configured to allow connections from `localhost` on port `5432`.
- **Java Version Error:** Ensure your `JAVA_HOME` environment variable points to JDK 21 or higher. Run `java -version` to confirm.
- **Node Modules installation fails:** Delete the `node_modules` folder and `package-lock.json` in the `frontend` directory, then run `npm install` again.

