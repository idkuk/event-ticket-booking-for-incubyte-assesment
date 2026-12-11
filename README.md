# EventPass — Full-Stack Event Ticket Booking System

A full-stack **Event Ticket Booking System** built with **Node.js, Express, MongoDB, React (Vite), and Tailwind CSS**, engineered using **Test-Driven Development (TDD)**, **SOLID architectural principles**, and atomic concurrency controls.

---

## Key Features

### Authentication & Role-Based Access Control (RBAC)
* **JWT Authentication:** Secure registration and login (`/api/auth/register`, `/api/auth/login`) with `bcryptjs` password hashing.
* **Role Guards:** Distinct `user` and `admin` roles enforced via Express middleware (`protect` and `adminOnly`).

### Event Management & Search
* **Admin CRUD:** Admins can create, update, and delete events (`POST`, `PUT`, `DELETE /api/events`) and dynamically add seat inventory (`POST /api/events/:id/add-seats`).
* **Unique Event Codes:** Enforces unique `eventCode` identifiers across all events.
* **Multi-Criteria Search:** Authenticated users can browse upcoming events (`GET /api/events`) or filter by name, venue, category, date range, and price range (`GET /api/events/search`).

### Ticket Booking & Cancellation Engine
* **Atomic Seat Decrement:** Uses MongoDB's atomic `findOneAndUpdate` with `$gte` and `$inc` operators to prevent race-condition overbooking when concurrent users book remaining seats.
* **Strict Business Validation:** Rejects non-integer, zero, or negative ticket quantities, sold-out events, and past events.
* **Price Snapshots:** Stores `totalPrice` at the exact time of booking so subsequent admin price edits do not alter historical bookings.
* **Owner-Only Cancellation:** Users can view their bookings (`GET /api/bookings/me`) and cancel upcoming confirmed bookings (`POST /api/bookings/:id/cancel`), which automatically restores `seatsAvailable`.

---

## Architecture & SOLID Design

The backend follows a clean layered architecture to uphold **Single Responsibility** and **Dependency Inversion**:

```text
event-ticket-booking/
├── .github/workflows/ci.yml   # Automated GitHub Actions Jest CI pipeline
├── backend/
│   ├── src/
│   │   ├── controllers/       # HTTP request/response handling only
│   │   ├── services/          # Core business logic, validation, and atomic DB ops
│   │   ├── models/            # Mongoose schemas (User, Event, Booking)
│   │   ├── middlewares/       # JWT verification, Admin RBAC, centralized error handler
│   │   ├── routes/            # Express route definitions
│   │   ├── utils/             # Custom AppError class
│   │   ├── app.js             # Express app configuration (isolated for Supertest)
│   │   └── server.js          # Database connection and HTTP server entry point
│   └── tests/                 # Jest + Supertest integration test suites
├── frontend/                  # React + Vite + Tailwind CSS v4 SPA
├── prompts/                   # Raw, unedited AI session logs
├── screenshots/               # Application UI & test coverage screenshots
└── test-report.txt            # Jest test suite and coverage output
```

---

## Local Setup Instructions

### Prerequisites
* **Node.js** (v18+ or v20+)
* **MongoDB** (Local MongoDB Server running on `127.0.0.1:27017` or a MongoDB Atlas URI)

### 1. Clone the Repository
```bash
git clone <YOUR_GITHUB_REPO_URL>
cd event-ticket-booking
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file inside `backend/`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/event_booking
MONGO_URI_TEST=mongodb://127.0.0.1:27017/event_booking_test
JWT_SECRET=your_super_secret_jwt_key
```
Run the automated test suite:
```bash
npm test
```
Start the backend server:
```bash
npm start
```

### 3. Frontend Setup
Open a new terminal in the root directory:
```bash
cd frontend
npm install
```
Create a `.env` file inside `frontend/`:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the frontend development server:
```bash
npm run dev
```
Visit `http://localhost:5173` in your browser.

---

## Test Report & Coverage

All **20 integration tests** across **3 test suites** (`auth.test.js`, `events.test.js`, `bookings.test.js`) pass with **~90% statement coverage** and **100% function coverage**. Full output is saved in [`test-report.txt`](./test-report.txt) and executed automatically on every push via GitHub Actions.

---

## Screenshots



| View | Preview |
|---|---|
| **Login & Registration** | <img src="screenshots/01_Login_page.png" width="240" /> <img src="screenshots/02_Register_page1.png" width="240" /> <img src="screenshots/03_Register_page2.png" width="240" /> |
| **Upcoming Events & Filters** | <img src="screenshots/04_Home_page.png" width="480" /> |
| **My Bookings & Cancellation** | <img src="screenshots/07_Book_ticket2.png" width="350" /> <img src="screenshots/08_Cancellation.png" width="350" /> |
| **Admin Event & Seat Management** | <img src="screenshots/05_New_event.png" width="480" /> |



---

## My AI Usage

### AI Tools Used
* **Google Gemini:** Used as an engineering pair-programmer throughout the development lifecycle.

### How AI Was Used
1. **TDD Test Scaffolding & Edge-Case Brainstorming:** Used Gemini to outline comprehensive Jest + Supertest integration test cases covering happy paths and edge cases (duplicate `eventCode` values, decimal/negative ticket counts, past-event guards, and double-cancellation prevention) before writing implementation code.
2. **Debugging Environment Compatibility:** Diagnosed a BSON client metadata conflict between Mongoose v9 and Jest's sandboxed VM environment by pinning Mongoose to v8 LTS.
3. **UI Component Scaffolding:** Accelerated boilerplate creation for responsive Tailwind CSS components (`SearchBar`, `EventCard`, `MyBookings`, and `AdminEventModal`) and Axios JWT interceptors.

### Reflection on AI Impact
Using AI allowed me to move rapidly through repetitive boilerplate—such as Tailwind layout classes and Supertest setup hooks—freeing up focus for **software craftsmanship, architecture, and data integrity**. Rather than blindly accepting generated code, I enforced a strict **Red-Green-Refactor** commit cadence, structured the backend into clean **Controller -> Service -> Model** layers following SOLID principles, and implemented atomic MongoDB `$inc` updates to prevent race conditions during concurrent ticket bookings. All raw, unedited AI chat transcripts are preserved in the [`prompts/`](./prompts) directory.
