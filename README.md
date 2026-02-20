# Postal code search by radius

API that returns all postal codes (CEPs) within a given radius (km) from an origin postal code. Built with NestJS and Clean Architecture. Heavy work runs in worker threads so the main event loop is not blocked.

## Setup

- Node.js 18+
- Place a CSV at `data/postal-codes.csv` with header: `postalCode,latitude,longitude` (e.g. from CEP Aberto).

## Install

```bash
npm install
```

## Run

```bash
npm run build
npm run start
```

Dev (watch):

```bash
npm run start:dev
```

Server runs at `http://localhost:3000`.

## Test the endpoint

**Request**

- Method: `GET`
- URL: `http://localhost:3000/postal-codes/search-by-radius?cep=01310-100&raioKm=5`
- Query: `cep` (string), `raioKm` (number, km)

**Response**

```json
{ "postalCodes": ["01310-100", "01310-200", ...] }
```

**Errors**

- `400` – Invalid `cep` or `raioKm`
- `404` – Origin postal code not found in the database

You can also open `http://localhost:3000/index.html` to use the test page.

## Telemetry

Each request is logged to `logs/telemetry.jsonl` (JSON lines) with:

- `executionTimeMs`
- `memoryHeapUsedMb`, `memoryRssMb`
- `cpuUserUs`, `cpuSystemUs`
- `timestamp`, `method`, `url`

Logging is asynchronous and does not block the response.
