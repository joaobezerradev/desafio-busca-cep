# Desafio CEP API

API para busca de CEPs dentro de um raio geográfico, construída com NestJS.

## Requisitos

- Node.js >= 18
- npm >= 9

## Instalação

```bash
npm install
```

## Variáveis de ambiente

Há um **único ponto de entrada** para configuração: o módulo `infra/config`, que carrega o `.env` (via dotenv) e valida as variáveis com **env-var**. Não há valores default — todas as variáveis são obrigatórias e a aplicação falha na subida se alguma estiver ausente ou inválida.

Crie o `.env` a partir do exemplo e defina todos os valores:

```bash
cp .env.example .env
```

Edite o `.env` com os valores desejados.

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `PORT` | Porta HTTP da API | `3000` |
| `NODE_ENV` | Ambiente de execução | `development` ou `production` |
| `LOGS_DIR` | Pasta onde os logs são gravados | `./logs` |
| `TELEMETRY_LOG_PATH` | Caminho completo do arquivo de telemetria (JSONL) | `./logs/telemetry.jsonl` |
| `CSV_PATH` | Caminho do CSV de CEPs (colunas: cep, latitude, longitude) | `./data/postal-codes.csv` |
| `WORKER_DIR` | Pasta dos workers compilados (.js) | `./dist/infra/worker` |
| `CACHE_TTL_MS` | TTL do cache de busca em milissegundos | `3600000` (1 hora) |

## Executar

Certifique-se de ter o `.env` criado e preenchido antes de subir a API.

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

## Fluxo da aplicação

1. O usuário informa CEP e raio (km) na página HTML (`GET /`).
2. A API valida os dados recebidos (CEP obrigatório e válido, raio positivo).
3. A API calcula a área geográfica com base no raio (origem + raio em km).
4. A API busca os CEPs dentro do raio informado (haversine em worker thread).
5. A API retorna um JSON com os CEPs encontrados (`{ "ceps": ["...", ...] }`).
6. A página HTML exibe os resultados em lista.

## Requisitos funcionais

### Endpoint HTTP
`GET /postal-codes/search-by-radius` recebe:
- **cep** (string) — CEP de origem
- **raioKm** (number) — raio em quilômetros

### Retorno esperado
- Lista de CEPs localizados dentro do raio informado
- Resposta em formato JSON: `{ "ceps": ["...", ...] }`

### Tratamento de erros
A API retorna erros adequados para:
- **CEP inválido** — `400 Bad Request` (ausente ou formato inválido)
- **CEP inexistente na base** — `404 Not Found`
- **Parâmetros inválidos** — `400 Bad Request` (ex.: raioKm ausente, negativo ou não numérico)

## Requisitos técnicos

- **Não bloquear o event loop** — Leitura do CSV e cálculo haversine rodam em **worker threads** (`search-by-radius.worker`, `get-coordinates.worker`). O thread principal só agenda trabalho e espera o resultado de forma assíncrona; nenhuma operação síncrona pesada na requisição.
- **Múltiplas requisições simultâneas** — Cada requisição dispara seu próprio worker; não há fila global nem lock. O NestJS trata requisições de forma concorrente por padrão.
- **Escrita eficiente e assíncrona** — Telemetria usa `appendFile` (fs/promises) em modo fire-and-forget (sem `await`), com `.catch()` para não propagar erro. A resposta ao cliente não espera a escrita no disco.
- **Código organizado e bem estruturado** — Camadas: **domain** (contratos), **application** (use cases), **infra** (repositório CSV, workers, telemetria), **presentation** (controllers, DTOs). Barrels por módulo e validação via DTO.

## Testar o endpoint

### Via navegador
Acesse `http://localhost:3000` para usar a interface HTML.

### Via curl
```bash
curl "http://localhost:3000/postal-codes/search-by-radius?cep=01310-100&raioKm=5"
```

### Resposta esperada
```json
{
  "ceps": ["01310-100", "01310-200", "..."]
}
```

## Base de dados

O arquivo `data/postal-codes.csv` deve conter as colunas:
```
cep,latitude,longitude
```

A base de CEPs foi extraída de [Maahzuka/database-CEPS](https://github.com/Maahzuka/database-CEPS) (dados dos Correios com latitude/longitude por município). O repositório inclui uma amostra para teste; para produção, use o dataset completo ou outras fontes como [CEP Aberto](https://www.cepaberto.com/).

## Cache

Resultados de busca por CEP + raio são cacheados em memória (CEPs conhecidos). O TTL é definido pela variável `CACHE_TTL_MS` (milissegundos); por exemplo `3600000` para 1 hora ou `300000` para 5 minutos.

## Telemetria

Ao executar a API, cada requisição gera uma linha em **`logs/telemetry.jsonl`** (pasta criada na subida do app; o arquivo é criado na primeira requisição).

Exemplo de linha (JSON por linha):
```json
{"timestamp":"2026-02-20T12:00:00.000Z","method":"GET","url":"/postal-codes/search-by-radius?cep=01310-100&raioKm=5","statusCode":200,"executionTimeMs":37,"memory":{"heapUsedMb":18.97,"rssMb":104.09},"cpu":{"userUs":35575,"systemUs":3251}}
```

Para ver o log: rode a API, faça uma requisição (navegador ou curl) e abra `logs/telemetry.jsonl`.

## Arquitetura

```
src/
├── main.ts
├── app.module.ts
├── domain/
│   ├── cache/                      # ICacheManager (get/set com TTL opcional)
│   └── repositories/               # Contrato do repositório (CEPs, coordenadas)
├── application/                    # Use case SearchByRadius (usa cache + repo)
├── infra/
│   ├── config/                     # Único ponto de env: dotenv + env-var (sem default)
│   ├── cache/                      # InMemoryCacheManager (CEPs conhecidos)
│   ├── repositories/               # CsvPostalCodeRepository (worker threads)
│   ├── worker/                     # search-by-radius, get-coordinates
│   └── telemetry/                  # Interceptor — log JSON por requisição
└── presentation/
    ├── postal-code/                # GET /postal-codes/search-by-radius
    └── page/                       # GET / — página HTML de busca
```
