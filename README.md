# Eco Grid Pulse

A web app that helps EV drivers in the UK charge when the electricity grid is at its cleanest. It shows the UK generation mix for three days, finds the cleanest charging window and lets users book a charger.

**Live demo:** https://eco-grid-pulse.vercel.app

## Features

- **Generation mix:** average share of each energy source for today, tomorrow and the day after, with the total share of clean energy.
- **Best charging window:** the user picks 1 to 6 full hours and gets the cleanest window in the next 48 hours. A window can start on one day and end on the next.
- **Charger map and search:** chargers on a map and in a list, with search by city.
- **Reservations:** free slots every 30 minutes, booking for 1 to 6 hours, a calendar with the user's reservations, and cancelling before the start time.
- **Accounts:** email and password login with JWT and token refresh.
- **Responsive layout** for desktop, tablet and phone.

## Tech stack

| Part | Technologies |
|---|---|
| Backend | Java 21, Spring Boot 3.5 (Web, Data JPA, Security, Validation), JJWT, Lombok, Maven |
| Frontend | React 19, TypeScript, Vite, React Router, Recharts, Leaflet, plain CSS |
| Database | PostgreSQL 17 |
| Tests | JUnit 5, Mockito, AssertJ, MockMvc, Vitest, Testing Library |
| Hosting | Render (Docker), Vercel, Neon |
| External data | [Carbon Intensity API](https://carbonintensity.org.uk/), [OpenStreetMap](https://www.openstreetmap.org/copyright) |

## Run it locally

**You need:** JDK 21 or newer, Node.js 22.12 or newer, and Docker for the database. No environment variables are required.

```bash
git clone https://github.com/maksluczak/eco-grid-pulse.git
cd eco-grid-pulse
```

**1. Database** (PostgreSQL on port 5332)

```bash
cd backend
docker compose up -d
```

You can also use your own PostgreSQL. Set the `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` variables described in [Configuration](#configuration).

**2. Backend** (http://localhost:8080), in the `backend` directory

```bash
./mvnw spring-boot:run
```

On Windows, use `mvnw.cmd spring-boot:run`. The first start creates the tables and adds 8 sample chargers.

**3. Frontend** (http://localhost:5173), in a new terminal, from the repository root

```bash
cd frontend
npm install
npm run dev
```

## API

All paths start with `/api/v1`. Endpoints marked "yes" need an `Authorization: Bearer <token>` header.

| Method | Path | Login | Description |
|---|---|---|---|
| `POST` | `/auth/register` | no | Creates an account and returns a token |
| `POST` | `/auth/authenticate` | no | Logs in and returns a token |
| `POST` | `/auth/refresh` | old token | Returns a new token. The old one may already be expired |
| `GET` | `/chargers` | no | All chargers |
| `GET` | `/chargers/{id}` | no | One charger |
| `GET` | `/chargers/city/{city}` | no | Chargers in a city (case-insensitive) |
| `GET` | `/chargers/{id}/availability?date=2026-11-30` | no | Slots for a day with the longest possible booking. `0` means less than one free hour |
| `GET` | `/energy/generation-mix` | no | Generation mix for three days |
| `GET` | `/energy/charging-window?durationHours=3` | no | Cleanest window for 1 to 6 hours |
| `POST` | `/reservations` | yes | Books a charger |
| `GET` | `/reservations/me` | yes | The user's reservations |
| `PATCH` | `/reservations/{id}/cancel` | yes | Cancels a reservation that has not started |

Example response from `/energy/charging-window?durationHours=3`:

```json
{
  "startTime": "2026-11-28T06:00:00Z",
  "endTime": "2026-11-28T09:00:00Z",
  "durationHours": 3,
  "cleanEnergyPercentage": 80.98
}
```

## Tests

```bash
cd backend && ./mvnw test
```

```bash
cd frontend && npm test
```