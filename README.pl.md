# Eco Grid Pulse

Aplikacja internetowa, która pomaga kierowcom aut elektrycznych w Wielkiej Brytanii ładować samochód wtedy, gdy energia w sieci jest najczystsza. Pokazuje brytyjski miks energetyczny na trzy dni, znajduje najczystsze okno ładowania i pozwala zarezerwować ładowarkę.

**Wersja online:** https://eco-grid-pulse.vercel.app

## Funkcje

- **Miks energetyczny:** średni udział każdego źródła energii dziś, jutro i pojutrze oraz łączny udział czystej energii.
- **Najlepsze okno ładowania:** użytkownik wybiera od 1 do 6 pełnych godzin i dostaje najczystsze okno w ciągu najbliższych 48 godzin. Okno może zacząć się jednego dnia i skończyć następnego.
- **Mapa i wyszukiwarka ładowarek:** ładowarki na mapie i na liście, z wyszukiwaniem po mieście.
- **Rezerwacje:** wolne terminy co 30 minut, rezerwacja na 1–6 godzin, kalendarz z rezerwacjami użytkownika i anulowanie przed rozpoczęciem.
- **Konta:** logowanie e-mailem i hasłem, z tokenem JWT i jego odświeżaniem.
- **Układ dopasowany** do komputera, tabletu i telefonu.

## Technologie

| Część | Technologie |
|---|---|
| Backend | Java 21, Spring Boot 3.5 (Web, Data JPA, Security, Validation), JJWT, Lombok, Maven |
| Frontend | React 19, TypeScript, Vite, React Router, Recharts, Leaflet, czysty CSS |
| Baza danych | PostgreSQL 17 |
| Testy | JUnit 5, Mockito, AssertJ, MockMvc, Vitest, Testing Library |
| Hosting | Render (Docker), Vercel, Neon |
| Dane zewnętrzne | [Carbon Intensity API](https://carbonintensity.org.uk/), [OpenStreetMap](https://www.openstreetmap.org/copyright) |

## Uruchomienie lokalne

**Wymagania:** JDK 21 lub nowsze, Node.js 22.12 lub nowszy i Docker do bazy danych. Nie trzeba ustawiać żadnych zmiennych środowiskowych.

```bash
git clone https://github.com/maksluczak/eco-grid-pulse.git
cd eco-grid-pulse
```

**1. Baza danych** (PostgreSQL na porcie 5332)

```bash
cd backend
docker compose up -d
```

Możesz też użyć własnego PostgreSQL. Ustaw wtedy zmienne `DB_URL`, `DB_USERNAME` i `DB_PASSWORD` opisane w sekcji [Konfiguracja](#konfiguracja).

**2. Backend** (http://localhost:8080), w katalogu `backend`

```bash
./mvnw spring-boot:run
```

W systemie Windows użyj `mvnw.cmd spring-boot:run`. Pierwsze uruchomienie tworzy tabele i dodaje 8 przykładowych ładowarek.

**3. Frontend** (http://localhost:5173), w nowym terminalu, z głównego katalogu repozytorium

```bash
cd frontend
npm install
npm run dev
```

## API

Wszystkie ścieżki zaczynają się od `/api/v1`. Endpointy oznaczone „tak” wymagają nagłówka `Authorization: Bearer <token>`.

| Metoda | Ścieżka | Logowanie | Opis |
|---|---|---|---|
| `POST` | `/auth/register` | nie | Tworzy konto i zwraca token |
| `POST` | `/auth/authenticate` | nie | Loguje i zwraca token |
| `POST` | `/auth/refresh` | stary token | Zwraca nowy token. Stary może już być wygasły |
| `GET` | `/chargers` | nie | Wszystkie ładowarki |
| `GET` | `/chargers/{id}` | nie | Jedna ładowarka |
| `GET` | `/chargers/city/{city}` | nie | Ładowarki w mieście (wielkość liter nie ma znaczenia) |
| `GET` | `/chargers/{id}/availability?date=2026-11-30` | nie | Terminy w danym dniu z najdłuższą możliwą rezerwacją. `0` oznacza mniej niż godzinę wolnego czasu |
| `GET` | `/energy/generation-mix` | nie | Miks energetyczny na trzy dni |
| `GET` | `/energy/charging-window?durationHours=3` | nie | Najczystsze okno o długości 1–6 godzin |
| `POST` | `/reservations` | tak | Rezerwuje ładowarkę |
| `GET` | `/reservations/me` | tak | Rezerwacje użytkownika |
| `PATCH` | `/reservations/{id}/cancel` | tak | Anuluje rezerwację, która się jeszcze nie zaczęła |

Przykładowa odpowiedź z `/energy/charging-window?durationHours=3`:

```json
{
  "startTime": "2026-11-28T06:00:00Z",
  "endTime": "2026-11-28T09:00:00Z",
  "durationHours": 3,
  "cleanEnergyPercentage": 80.98
}
```

## Testy

```bash
cd backend && ./mvnw test
```

```bash
cd frontend && npm test
```