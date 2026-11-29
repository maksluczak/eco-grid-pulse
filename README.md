# Eco Grid Pulse

A web app that helps EV drivers in the UK charge when the electricity grid is at its cleanest. It shows the UK generation mix for three days, finds the cleanest charging window and lets users book a charger.

**Live demo:** https://eco-grid-pulse.vercel.app

## Features

- **Generation mix:** average share of each energy source for today, tomorrow and the day after, with the total share of clean energy.
- **Cleanest free time:** the user picks a charger and 1 to 6 full hours, and gets the cleanest time that can be booked in the next 48 hours. It can start on one day and end on the next.
- **Charger map and search:** chargers on a map and in a list, with search by city.
- **Booking:** free slots every 30 minutes for the next 14 days. Anyone can check them, and login is only needed to book.
- **My reservations:** current, completed and cancelled bookings, a calendar that filters the list by day, and cancelling before the start time.
- **Accounts:** email and password login. The short-lived access token is kept in memory. The refresh token is kept in an `HttpOnly` cookie, and the database stores only its hash. Logging out deletes the refresh token.
- **Responsive layout** for desktop, tablet and phone.

## Tech stack

| Part | Technologies |
|---|---|
| Backend | Java 21, Spring Boot 3.5, JJWT, Lombok, Maven |
| Frontend | React 19, TypeScript, Vite, CSS |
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

**2. Backend** (http://localhost:8080), in the `backend` directory

```bash
./mvnw spring-boot:run
```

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
| `POST` | `/auth/register` | no | Creates an account, returns an access token and sets the refresh token cookie |
| `POST` | `/auth/authenticate` | no | Logs in, returns an access token and sets the refresh token cookie |
| `POST` | `/auth/refresh` | cookie | Returns a new access token |
| `POST` | `/auth/logout` | cookie | Deletes the refresh token and clears the cookie |
| `GET` | `/chargers` | no | All chargers |
| `GET` | `/chargers/{id}` | no | One charger |
| `GET` | `/chargers/city/{city}` | no | Chargers in a city (case-insensitive) |
| `GET` | `/chargers/{id}/availability?date=2026-11-30` | no | Slots for a day with the longest possible booking. `0` means less than one free hour |
| `GET` | `/energy/generation-mix` | no | Generation mix for three days |
| `GET` | `/energy/charging-window?durationHours=3` | no | Cleanest window for 1 to 6 hours. With `&chargerId=1`, it only includes times that can be booked at that charger |
| `POST` | `/reservations` | yes | Books a charger |
| `GET` | `/reservations/me?status=ACTIVE` | yes | The user's reservations. The optional status is `ACTIVE`, `COMPLETED` or `CANCELED` |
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

## Design decisions

- **Feature-based structure:** both the backend and the frontend are split by feature, such as energy, chargers and reservations, so related code stays together.
- **Sliding window:** the algorithm checks every possible start in the 30-minute forecast data, so windows that cross midnight need no special handling. It skips gaps in the data, and the earlier window wins a tie.
- **Only bookable times:** once a charger is selected, the same algorithm only considers times that are free and within its opening hours.
- **`TreeMap` instead of `HashMap`:** it sorts energy sources by name, so the API always returns them in a predictable order. With only a few sources, the cost of sorting is negligible.
- **UK time everywhere:** the backend runs in the `Europe/London` time zone, and the frontend shows booking times without converting them, so every user sees the charger's local time.
- **Tokens out of JavaScript storage:** the access token is kept in memory and the refresh token in an `HttpOnly` cookie, with only its hash in the database. Requests go through a Vercel proxy, so the cookie is first-party.
- **Status calculated on read:** a reservation becomes `COMPLETED` based on its end time, without a scheduled job that wouldn't run while the free server sleeps.
- **Tests based on risk:** 20 backend and 10 frontend tests focus on logic where bugs are costly or easy to miss, such as the charging window, overlapping bookings, time handling and sessions.