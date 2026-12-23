
# Hospital Management System

A full-stack Hospital Management System developed using Java Spring Boot, React, and MySQL. This application is designed to simplify hospital operations by managing patient records, medical services, staff activities, and administrative tasks through a centralized platform.

## Features

- **Dashboard** – Overview of hospital activities and statistics.
- **Patient Management** – Register, update, and manage patient information.
- **Doctor Management** – Manage doctor profiles and schedules.
- **Appointment Management** – Book and manage patient appointments.
- **Patient Clinical Records** – Maintain patient medical records and treatment information.
- **Laboratory Management** – Manage laboratory tests and test results.
- **Pharmacy Management** – Manage medicines, inventory, and dispensing.
- **Billing and Inpatient Management** – Handle patient admissions, bed allocation, and billing records.
- **Department Management** – Manage hospital departments.
- **Staff Management** – Manage hospital staff information.
- **Attendance Management** – Track staff attendance.
- **Leave Management** – Manage staff leave requests.
- **Reports** – Generate and view hospital-related reports.
- **Authentication and Authorization** – Secure login using JWT-based authentication.
- **Audit Logging** – Track important system activities.

## Technologies Used

### Backend
- Java 21
- Spring Boot
- Spring Data JPA
- Spring Security
- JWT Authentication
- Maven

### Frontend
- React
- Vite
- JavaScript
- HTML5
- CSS3

### Database
- MySQL

### Development Tools
- Visual Studio Code
- Git and GitHub
- Postman

## System Requirements

- Java JDK 21 or later
- Node.js and npm
- MySQL Server 8.0 or later
- Maven
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/PASINDU311/hospital-management-system_slt.git
cd hospital-management-system
```

### 2. Database Configuration

Create a MySQL database:

```sql
CREATE DATABASE hospital_management_system;
```

Configure the database credentials using environment variables:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/hospital_management_system
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD}
```

Set the `DB_PASSWORD` environment variable to your MySQL password.

### 3. Run the Backend

From the project root directory:

```bash
mvn clean install
mvn spring-boot:run
```

The backend runs at:

```text
http://localhost:8080
```

### 4. Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend in your browser using the URL displayed by Vite (usually):

```text
http://localhost:5173
```

## Project Structure

```text
hospital-management-system/
│
├── frontend/                 # React frontend application
│
├── src/
│   └── main/
│       ├── java/             # Spring Boot backend source code
│       └── resources/        # Application configuration
│
├── pom.xml                   # Maven configuration
├── mvnw                      # Maven wrapper (Linux/macOS)
├── mvnw.cmd                  # Maven wrapper (Windows)
└── README.md                 # Project documentation
```

## Security

The application uses Spring Security and JSON Web Token (JWT) authentication to protect API endpoints and manage user access.

## Author

**PASINDU311**

GitHub: https://github.com/PASINDU311

---

*Developed as a Hospital Management System project using modern full-stack technologies.*
