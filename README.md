# JournalApp
A Spring Boot REST API for managing personal journal entries with user authentication, JWT-based authorization, MongoDB persistence, Redis caching, email support, weather integration, and quote integration.

## Features

- User signup and login
- JWT authentication
- Create, view, update, and delete journal entries
- User profile operations
- Admin user viewing
- MongoDB database storage
- Redis caching support
- Weather API integration
- Quote API integration
- Email service support
- Scheduled sentiment email service

## Tech Stack

- Java
- Spring Boot 2.7.16
- Spring Web
- Spring Security
- Spring Data MongoDB
- Spring Data Redis
- JWT
- Maven
- Lombok
- MongoDB Atlas
- Redis
- JavaMail

## Project Structure

```text
src/main/java/net/engineeringdigest/journalApp
├── ApiResponsePOJO
├── Config
├── Controllers
├── Entity
├── Enums
├── Filter
├── Repository
├── Services
├── Utility
└── JournalApplication.java
```
## Running the Project
From the project root, run:
`./mvnw spring-boot:run`
On Windows:
`mvnw.cmd spring-boot:run`
The application starts on:
http://localhost:8080
Build the Project
`./mvnw clean package`
On Windows:
`mvnw.cmd clean package`

## Run Tests
```
./mvnw test
```
On Windows:
```
mvnw.cmd test
```
## API Endpoints
### Public APIs
| Method | Endpoint | Description |
|---|---|---|
| GET | `/healthCHECK` | Check if app is running |
| POST | `/signup` | Register a new user |
| POST | `/login` | Login and get JWT token |

### User APIs
Requires JWT token.
Use this header:
Authorization: Bearer YOUR_JWT_TOKEN

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| PUT | `/user/update` | Update current user's username or password | Yes |
| GET | `/user/view` | View all users | Yes |
| DELETE | `/user/Delete` | Delete current logged-in user | Yes |
| GET | `/user/greeting` | Get greeting with weather and quote | Yes |

### Journal APIs
Requires JWT token.

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| GET | `/journal/display` | View current user's journal entries | Yes |
| GET | `/journal/byID/{id}` | View a specific journal entry by ID | Yes |
| POST | `/journal/add` | Add a new journal entry | Yes |
| PUT | `/journal/update/{Id}` | Update a journal entry by ID | Yes |
| DELETE | `/journal/delete/{Id}` | Delete a journal entry by ID | Yes |

### Admin APIs

| Method | Endpoint | Description | 
|---|---|---|
| POST | `/admin/create-Admin` | Give admin role to current user |
| GET | `/admin/view-users` | View all users |
