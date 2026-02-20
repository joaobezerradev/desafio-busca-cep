# Busca de CEPs por Raio — Desafio Backend

API performática desenvolvida com Node.js e NestJS para busca de CEPs dentro de um raio geográfico.

## 🚀 Tecnologias

- **Node.js**: Runtime
- **NestJS**: Framework Base
- **Worker Threads**: Processamento paralelo para não bloquear o event loop
- **IoC Manual**: Injeção de dependência centralizada na camada de infraestrutura
- **EJS**: Engine de visualização para a página de busca

## 🔧 Instalação e Execução

### Localmente

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Configure o arquivo `.env` (use o `.env.example` como base):
   ```bash
   cp .env.example .env
   ```
3. Execute em modo de desenvolvimento:
   ```bash
   npm run start:dev
   ```

### Via Docker (Recomendado)

O projeto já vem configurado com Docker e Docker Compose.

1. Suba o container:
   ```bash
   docker-compose up -d
   ```
A aplicação estará disponível em `http://localhost:3000`.

## 📡 API Endpoints

### Buscar CEPs por Raio
`GET /postal-codes/search-by-radius`

**Parâmetros de Query:**
- `cep`: CEP de origem (ex: 01001-000)
- `raioKm`: Raio em quilômetros (ex: 5)

**Resposta de Sucesso (200 OK):**
```json
{
  "ceps": ["01001-000", "01002-000", ...]
}
```

## 📊 Telemetria

Os logs estruturados são gravados em `logs/telemetry.jsonl` contendo:
- Tempo de execução (ms)
- Uso de memória (heap, rss)
- Uso de CPU (user, system)

## 🏗️ Arquitetura

O projeto segue princípios de Clean Architecture com IoC centralizado:
- `src/domain`: Entidades, interfaces de repositório e erros de negócio.
- `src/application`: Casos de uso pura.
- `src/infra`: Implementações concretas (CSV, Cache, Telemetria) e Container IoC.
- `src/presentation`: Controllers, DTOs e filtros de exceção.
