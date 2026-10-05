# StayNest Backend — Spring Boot & MySQL Foundation

StayNest backend skeleton provides the production-ready REST API foundation for the PG Accommodation Management System.

---

## 1. Prerequisites

- **Java JDK**: 17 or higher (`openjdk-17-jdk`)
- **Build Tool**: Apache Maven 3.8+ (`mvn`)
- **Database**: MySQL Server 8.0+
- **Frontend** (optional for testing): Node.js 18+ (runs on `http://localhost:5173` or `http://localhost:3000`)

Verify your installation:
```bash
java -version
mvn -version
mysql --version
```

---

## 2. MySQL Database Creation

Log in to your MySQL terminal or database client:

```sql
-- 1. Create the StayNest database
CREATE DATABASE IF NOT EXISTS staynest_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 2. Create the application database user
CREATE USER IF NOT EXISTS 'staynest_user'@'localhost' IDENTIFIED BY 'change_me_secure_db_password';

-- 3. Grant all privileges to the user on staynest_db
GRANT ALL PRIVILEGES ON staynest_db.* TO 'staynest_user'@'localhost';
FLUSH PRIVILEGES;
```

---

## 3. Environment Variables Configuration

Do not hardcode database credentials. Define the following environment variables:

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `DB_URL` | JDBC Connection URL | `jdbc:mysql://localhost:3306/staynest_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
| `DB_USERNAME` | MySQL database username | `staynest_user` |
| `DB_PASSWORD` | MySQL database password | `change_me_secure_db_password` |
| `SERVER_PORT` | Spring Boot server port | `8080` |

Copy the provided template:
```bash
cp .env.example .env
```

Export variables in your terminal:
```bash
export DB_URL="jdbc:mysql://localhost:3306/staynest_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export DB_USERNAME="staynest_user"
export DB_PASSWORD="change_me_secure_db_password"
```

---

## 4. How to Run Spring Boot

### Step 4.1: Compile and Package
Navigate to the `backend/` directory:
```bash
cd backend
mvn clean package -DskipTests
```

### Step 4.2: Run Database Migrations & Start Server
When you start the Spring Boot application, **Flyway automatically runs the `V1__init_schema.sql` migration**, creating the `users`, `pgs`, and `rooms` tables, and Hibernate validates the entity schema:

```bash
mvn spring-boot:run
```

Or execute the packaged executable JAR:
```bash
java -jar target/staynest-backend-0.0.1-SNAPSHOT.jar
```

The server will bind to `http://localhost:8080`.

---

## 5. How to Test `/api/v1/health`

Once the server is running, query the health endpoint:

### Using cURL:
```bash
curl -X GET http://localhost:8080/api/v1/health
```

### Expected Response:
```json
{
  "status": "UP",
  "service": "StayNest Backend",
  "timestamp": "2026-09-28T12:00:00"
}
```

### In Browser:
Open: `http://localhost:8080/api/v1/health`

---

## 6. Architecture & Foundation Tables (Phase 2)

- **`users`**: Platform actors (`ADMIN`, `OWNER`, `TENANT`, `SECURITY`) with email uniqueness and audit timestamps.
- **`pgs`**: PG accommodation properties linked to owner (`User`), with address, city, gender rule, and amenities.
- **`rooms`**: Bed inventories linked to PG properties, with floor level, capacity, occupancy, and monthly rent invariants.
- **CORS**: Configured for Vite frontend origins (`http://localhost:5173` and `http://localhost:3000`).
- **Error Handling**: Global `@RestControllerAdvice` delivering consistent RFC 7807-compliant JSON error responses.
