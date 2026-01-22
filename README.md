# CurationOps Dashboard

> **Dashboard Full-stack para Orquestração de Curadoria de Ativos Digitais**

Plataforma moderna desenvolvida com **Remix Framework** que gerencia a ingestão de arquivos de Object Storage (DigitalOcean Spaces/S3) e despacha metadados para fila de mensageria (RabbitMQ) seguindo critérios de curadoria específicos.

![Stack](https://img.shields.io/badge/Stack-Remix%20%2B%20TypeScript-blue)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css)
![Node](https://img.shields.io/badge/Node-18%2B-339933?logo=node.js)

---

## 📋 Índice

- [Características](#-características)
- [Arquitetura](#-arquitetura)
- [Pré-requisitos](#-pré-requisitos)
- [Instalação](#-instalação)
- [Configuração](#-configuração)
- [Execução](#-execução)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [API Endpoints (Routes)](#-api-endpoints-routes)
- [Regras de Negócio](#-regras-de-negócio)

---

## ✨ Características

- 🚀 **Framework Remix**: Renderização híbrida (SSR/Client) com ótima performance e UX.
- 🛠 **TypeScript de Ponta a Ponta**: Tipagem rigorosa no frontend e backend.
- 📦 **Integrações Nativas**:
  - DigitalOcean Spaces (S3-compatible) via AWS SDK v3.
  - RabbitMQ via `amqplib` para mensageria persistente.
  - MongoDB para persistência de histórico.
- 🎨 **Design System**: Baseado em **Atomic Design** com componentes **Shadcn/UI** e **Tailwind CSS**.
- 📊 **Monitoramento Real-time**: Dashboard com logs de execução e estatísticas de fila.

---

## 🏗 Arquitetura

O projeto foi migrado de uma arquitetura separada (FastAPI + React) para uma aplicação **Single-Executable** com Remix.

```
┌──────────────────────────────────────────┐
│             Remix Application            │
│  (Frontend React + Backend Node.js)      │
└────────┬──────────────┬──────────────┬───┘
         │              │              │
         ▼              ▼              ▼
┌────────────────┐ ┌──────────────┐ ┌──────────────┐
│    MongoDB     │ │ DigitalOcean │ │   RabbitMQ   │
│  (Persistência)│ │  Spaces (S3) │ │ (Mensageria) │
└────────────────┘ └──────────────┘ └──────────────┘
```

---

## 🔧 Pré-requisitos

| Software | Versão Mínima |
|----------|---------------|
| **Node.js** | 18.0+ |
| **npm** | 9.0+ |
| **MongoDB** | 5.0+ |
| **RabbitMQ** | 3.x |

---

## 📦 Instalação

1. **Clone o Repositório**
   ```bash
   git clone <repository-url>
   cd Monitor-k8s
   ```

2. **Instale as Dependências**
   ```bash
   npm install
   ```

---

## ⚙️ Configuração

Crie um arquivo `.env` na raiz do projeto seguindo o modelo:

```env
# MongoDB
MONGO_URL=mongodb://localhost:27017
DB_NAME=curation_ops_db

# DigitalOcean Spaces (S3)
DO_SPACES_KEY=seu_access_key
DO_SPACES_SECRET=seu_secret_key
DO_SPACES_ENDPOINT=https://sfo3.digitaloceanspaces.com
DO_SPACES_REGION=sfo3
DO_SPACES_BUCKET=seu_bucket_name

# RabbitMQ
RABBITMQ_URL=amqp://guest:guest@localhost:5672
RABBITMQ_QUEUE=fila_legendas
```

---

## 🚀 Execução

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia o servidor de desenvolvimento (Vite) |
| `npm run build` | Compila o projeto para produção |
| `npm start` | Inicia o servidor em modo produção |
| `npm run typecheck` | Executa a verificação de tipos TypeScript |

---

## 📁 Estrutura do Projeto

O projeto segue a estrutura padrão do Remix com organização interna por camadas:

```
Monitor-k8s/
├── app/
│   ├── components/            # Design System (Atomic Design)
│   │   ├── atoms/             # Componentes básicos (Badge, Button)
│   │   ├── molecules/         # ServiceStatus, StatGroup
│   │   ├── organisms/         # ControlPanel, StatsDashboard
│   │   ├── templates/         # MainLayout
│   │   └── ui/                # Primitivos Shadcn/UI
│   ├── routes/                # Rotas e Endpoints API
│   │   ├── _index.tsx         # Dashboard Principal
│   │   └── api.*.ts           # Endpoints de serviço
│   ├── services/              # Lógica de Negócio (Server-side)
│   │   ├── curation.server.ts # Orquestrador
│   │   ├── s3.server.ts       # Integração S3
│   │   └── rabbitmq.server.ts # Integração RabbitMQ
│   ├── lib/                   # Utilitários
│   └── root.tsx               # Configuração global da App
├── public/                    # Assets estáticos
└── package.json               # Gerenciador único de dependências
```

---

## 🔌 API Endpoints (Routes)

Os endpoints agora são gerenciados por rotas Remix em `app/routes/api.*.ts`:

- `GET /api/health`: Verifica status das conexões S3 e RabbitMQ.
- `POST /api/health/test`: Executa teste manual de conectividade.
- `POST /api/scan/start`: Inicia o processo de varredura e envio para fila.
- `GET /api/queue/stats`: Obtém estatísticas atuais do RabbitMQ.
- `GET /api/scan/history`: Recupera histórico de varreduras do MongoDB.

---

## 📜 Regras de Negócio

### Filtros de Curadoria
Apenas arquivos que atendam aos seguintes critérios são processados:
1. **Extensões Válidas**: `.jpg`, `.jpeg`, `.png`, `.webp`, `.bmp`.
2. **Exclusões**:
   - Caminhos que representam diretórios (terminados em `/`).
   - Arquivos que contenham a palavra `"banner"` no caminho (case-insensitive).

### Formato da Mensagem (RabbitMQ)
```json
{
  "path": "images/produto/foto001.jpg",
  "size": 245678,
  "timestamp": "2026-01-22T14:30:00.000Z"
}
```

---

**Desenvolvido com ❤️ usando Remix + TypeScript**
