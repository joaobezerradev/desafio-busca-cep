# Desafio CEP API

API para busca de CEPs dentro de um raio geográfico, construída com NestJS.

## Requisitos

- Node.js >= 18
- npm >= 9

## Instalação

```bash
npm install
```

## Executar

### Desenvolvimento
```bash
npm run start:dev
```

### Produção
```bash
npm run build
npm run start:prod
```

A API estará disponível em `http://localhost:3000`.

## Testar o endpoint

### Via navegador
Acesse `http://localhost:3000` para usar a interface HTML.

### Via curl
```bash
curl "http://localhost:3000/cep/busca?cep=01310100&raioKm=5"
```

### Resposta esperada
```json
{
  "cep": "01310100",
  "raioKm": 5,
  "total": 42,
  "ceps": ["01001000", "01002000", "..."]
}
```

### Erros tratados
- `400 Bad Request` — CEP inválido ou parâmetros fora do intervalo
- `404 Not Found` — CEP não encontrado na base de dados
- `422 Unprocessable Entity` — falha na validação do DTO

## Base de dados

O arquivo `data/ceps.csv` deve conter as colunas:
```
cep,latitude,longitude
```

O repositório inclui uma amostra de ~200 CEPs para teste.
Para produção, substitua pelo dataset completo do [CEP Aberto](https://www.cepaberto.com/).

## Telemetria

Cada requisição gera uma entrada JSON em `logs/telemetry.log`:
```json
{
  "timestamp": "2026-02-20T12:00:00.000Z",
  "method": "GET",
  "url": "/cep/busca?cep=01310100&raioKm=5",
  "durationMs": 12,
  "memory": { "heapUsedMB": "45.23", "heapTotalMB": "62.00", "rssMB": "88.10" },
  "cpu": { "userMs": "8.00", "systemMs": "1.20" },
  "error": null
}
```

## Arquitetura

```
src/
├── main.ts                          # Bootstrap NestJS
├── app.module.ts                    # Módulo raiz
├── cep/
│   ├── cep.module.ts
│   ├── cep.controller.ts            # GET /cep/busca
│   ├── cep.service.ts               # Carga do CSV + índice espacial
│   └── dto/search-cep.dto.ts        # Validação de entrada
├── telemetry/
│   └── telemetry.interceptor.ts     # Log assíncrono por requisição
└── workers/
    └── radius.worker.js             # Worker thread — cálculo haversine
```
