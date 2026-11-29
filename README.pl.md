# Eco Grid Pulse

Aplikacja internetowa, która pomaga kierowcom aut elektrycznych w Wielkiej Brytanii ładować samochód wtedy, gdy energia w sieci jest najczystsza. Pokazuje brytyjski miks energetyczny na trzy dni, znajduje najczystsze okno ładowania i pozwala zarezerwować ładowarkę.

**Wersja online:** https://eco-grid-pulse.vercel.app

## Funkcje

- **Miks energetyczny:** średni udział każdego źródła energii dziś, jutro i pojutrze oraz łączny udział czystej energii.
- **Najczystszy wolny termin:** użytkownik wybiera ładowarkę i od 1 do 6 pełnych godzin, a aplikacja znajduje najczystszy termin, który można zarezerwować w ciągu najbliższych 48 godzin. Termin może zacząć się jednego dnia i skończyć następnego.
- **Mapa i wyszukiwarka ładowarek:** ładowarki na mapie i na liście, z wyszukiwaniem po mieście.
- **Rezerwowanie:** wolne terminy co 30 minut na najbliższe 14 dni. Każdy może je sprawdzić, a logowanie jest potrzebne tylko do rezerwacji.
- **Moje rezerwacje:** aktualne, zakończone i anulowane rezerwacje, kalendarz filtrujący listę według dnia i anulowanie przed rozpoczęciem.
- **Konta:** logowanie e-mailem i hasłem. Krótko ważny access token jest trzymany w pamięci. Refresh token jest w cookie `HttpOnly`, a baza przechowuje tylko jego hash. Wylogowanie usuwa refresh token.
- **Układ dopasowany** do komputera, tabletu i telefonu.

## Technologie

| Część | Technologie |
|---|---|
| Backend | Java 21, Spring Boot 3.5, JJWT, Lombok, Maven |
| Frontend | React 19, TypeScript, Vite, CSS |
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

**2. Backend** (http://localhost:8080), w katalogu `backend`

```bash
./mvnw spring-boot:run
```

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
| `POST` | `/auth/register` | nie | Tworzy konto, zwraca access token i ustawia cookie z refresh tokenem |
| `POST` | `/auth/authenticate` | nie | Loguje, zwraca access token i ustawia cookie z refresh tokenem |
| `POST` | `/auth/refresh` | cookie | Zwraca nowy access token |
| `POST` | `/auth/logout` | cookie | Usuwa refresh token i czyści cookie |
| `GET` | `/chargers` | nie | Wszystkie ładowarki |
| `GET` | `/chargers/{id}` | nie | Jedna ładowarka |
| `GET` | `/chargers/city/{city}` | nie | Ładowarki w mieście (wielkość liter nie ma znaczenia) |
| `GET` | `/chargers/{id}/availability?date=2026-11-30` | nie | Terminy w danym dniu z najdłuższą możliwą rezerwacją. `0` oznacza mniej niż godzinę wolnego czasu |
| `GET` | `/energy/generation-mix` | nie | Miks energetyczny na trzy dni |
| `GET` | `/energy/charging-window?durationHours=3` | nie | Najczystsze okno o długości 1–6 godzin. Z `&chargerId=1` uwzględnia tylko terminy, które można zarezerwować na tej ładowarce |
| `POST` | `/reservations` | tak | Rezerwuje ładowarkę |
| `GET` | `/reservations/me?status=ACTIVE` | tak | Rezerwacje użytkownika. Opcjonalny status to `ACTIVE`, `COMPLETED` lub `CANCELED` |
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

## Decyzje projektowe

- **Podział według funkcji:** backend i frontend są podzielone według funkcji, takich jak energia, ładowarki i rezerwacje, więc powiązany kod jest w jednym miejscu.
- **Przesuwane okno:** algorytm sprawdza każdy możliwy początek w 30-minutowych danych prognozy, więc przejście przez północ nie wymaga osobnej obsługi. Pomija luki w danych, a przy remisie wybiera wcześniejsze okno.
- **Tylko terminy do zarezerwowania:** po wybraniu ładowarki ten sam algorytm uwzględnia tylko terminy, które są wolne i mieszczą się w jej godzinach otwarcia.
- **`TreeMap` zamiast `HashMap`:** sortuje źródła energii według nazwy, więc API zawsze zwraca je w przewidywalnej kolejności. Przy kilku źródłach koszt sortowania jest pomijalny.
- **Wszędzie czas brytyjski:** backend działa w strefie `Europe/London`, a frontend pokazuje godziny rezerwacji bez przeliczania, więc każdy użytkownik widzi czas lokalny ładowarki.
- **Tokeny poza pamięcią przeglądarki dostępną dla JavaScriptu:** access token jest w pamięci aplikacji, a refresh token w cookie `HttpOnly`, przy czym baza przechowuje tylko jego hash. Zapytania przechodzą przez proxy Vercela, więc cookie należy do domeny aplikacji.
- **Status wyliczany przy odczycie:** rezerwacja otrzymuje status `COMPLETED` na podstawie czasu zakończenia, bez zadania cyklicznego, które nie działałoby, gdy darmowy serwer śpi.
- **Testy dobrane według ryzyka:** 20 testów backendu i 10 frontendu skupia się na logice, w której błąd jest kosztowny lub łatwy do przeoczenia, np. oknie ładowania, nakładaniu się rezerwacji, obsłudze czasu i sesji.