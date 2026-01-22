# CurationOps Dashboard

> **Dashboard de Monitoramento e Controle Operacional para Orquestração de Curadoria de Ativos Digitais**

Plataforma moderna de monitoramento que gerencia a ingestão de arquivos de Object Storage (DigitalOcean Spaces/S3) e despacha metadados para fila de mensageria (RabbitMQ) seguindo critérios de curadoria específicos.

![Stack](https://img.shields.io/badge/Stack-FastAPI%20%2B%20React-blue)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python)
![Node](https://img.shields.io/badge/Node-18%2B-339933?logo=node.js)

---

## 📋 Índice

- [Características](#-características)
- [Arquitetura](#-arquitetura)
- [Pré-requisitos](#-pré-requisitos)
- [Instalação](#-instalação)
- [Configuração](#-configuração)
- [Execução](#-execução)
- [Uso](#-uso)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [API Endpoints](#-api-endpoints)
- [Regras de Negócio](#-regras-de-negócio)

---

## ✨ Características

### Backend (Python/FastAPI)
- ✅ Arquitetura em camadas (Services, Business Logic, Controllers)
- ✅ Integração com DigitalOcean Spaces (S3-compatible)
- ✅ Integração com RabbitMQ (mensageria persistente)
- ✅ Filtros de curadoria configuráveis
- ✅ Logging estruturado
- ✅ Validação de dados com Pydantic
- ✅ Paginação de objetos S3

### Frontend (React)
- ✅ Design System baseado em Atomic Design
- ✅ Tema dark moderno e elegante
- ✅ Componentes Shadcn/UI
- ✅ Dashboard em tempo real
- ✅ Teste manual de conexões
- ✅ Monitoramento de fila RabbitMQ
- ✅ Logs de execução em tempo real

---

## 🏗 Arquitetura

```
┌─────────────────┐
│  React Frontend │
│   (Port 3000)   │
└────────┬────────┘
         │ HTTP/REST
         ▼
┌─────────────────┐      ┌──────────────────┐
│  FastAPI Backend│─────▶│  DigitalOcean    │
│   (Port 8001)   │      │  Spaces (S3)     │
└────────┬────────┘      └──────────────────┘
         │
         ▼
┌─────────────────┐      ┌──────────────────┐
│    MongoDB      │      │    RabbitMQ      │
│   (Port 27017)  │      │   (Port 5672)    │
└─────────────────┘      └──────────────────┘
```

### Service Layer (Backend)

```
services/
├── s3_service.py          # Comunicação com S3
├── rabbitmq_service.py    # Comunicação com RabbitMQ
├── filter_logic.py        # Regras de filtro
└── curation_job.py        # Orquestrador principal
```

### Component Layer (Frontend - Atomic Design)

```
components/
├── atoms/           # Componentes básicos (Button, Badge, etc)
├── molecules/       # Combinações de átomos (ServiceStatus, StatCard)
├── organisms/       # Seções complexas (ControlPanel, StatsDashboard)
└── templates/       # Layouts de página (MainLayout)
```

---

## 🔧 Pré-requisitos

### Software Necessário

| Software | Versão Mínima | Download |
|----------|---------------|----------|
| **Python** | 3.11+ | [python.org](https://www.python.org/downloads/) |
| **Node.js** | 18.0+ | [nodejs.org](https://nodejs.org/) |
| **Yarn** | 1.22+ | [yarnpkg.com](https://classic.yarnpkg.com/en/docs/install) |
| **MongoDB** | 5.0+ | [mongodb.com](https://www.mongodb.com/try/download/community) |

### Serviços Externos

- **DigitalOcean Spaces** (ou AWS S3)
- **RabbitMQ Server** (pode ser local ou remoto)

---

## 📦 Instalação

### 1. Clone o Repositório

```bash
git clone <repository-url>
cd curation-ops-dashboard
```

### 2. Configuração do Backend (Python)

```bash
# Navegar para o diretório backend
cd backend

# Criar ambiente virtual Python
python -m venv venv

# Ativar ambiente virtual
# Linux/Mac:
source venv/bin/activate
# Windows:
venv\Scripts\activate

# Instalar dependências
pip install -r requirements.txt
```

#### requirements.txt do Backend
```txt
fastapi==0.115.12
uvicorn[standard]==0.34.0
python-dotenv==1.2.1
motor==3.7.0
pydantic==2.10.6
boto3==1.42.29
pika==1.3.2
```

### 3. Configuração do Frontend (Node.js)

```bash
# Navegar para o diretório frontend
cd ../frontend

# Instalar dependências com Yarn
yarn install
```

---

## ⚙️ Configuração

### 1. Variáveis de Ambiente - Backend

Crie o arquivo `/backend/.env`:

```env
# MongoDB
MONGO_URL=mongodb://localhost:27017
DB_NAME=curation_ops_db
CORS_ORIGINS=*

# DigitalOcean Spaces (S3)
DO_SPACES_KEY=your_access_key_here
DO_SPACES_SECRET=your_secret_key_here
DO_SPACES_ENDPOINT=https://sfo3.digitaloceanspaces.com
DO_SPACES_REGION=sfo3
DO_SPACES_BUCKET=your_bucket_name

# RabbitMQ
RABBITMQ_HOST=localhost
RABBITMQ_PORT=5672
RABBITMQ_USER=guest
RABBITMQ_PASS=guest
RABBITMQ_QUEUE=fila_legendas
```

### 2. Variáveis de Ambiente - Frontend

Crie o arquivo `/frontend/.env`:

```env
# Backend API URL
REACT_APP_BACKEND_URL=http://localhost:8001

# WebSocket (caso necessário)
WDS_SOCKET_PORT=443
ENABLE_HEALTH_CHECK=false
```

### 3. Obter Credenciais

#### DigitalOcean Spaces
1. Acesse [cloud.digitalocean.com](https://cloud.digitalocean.com)
2. Vá em **API** → **Spaces Keys**
3. Gere um novo **Access Key** e **Secret Key**
4. Anote o endpoint da sua região (ex: `sfo3.digitaloceanspaces.com`)

#### RabbitMQ
Se estiver usando RabbitMQ local:
```bash
# Instalar RabbitMQ via Docker
docker run -d --name rabbitmq \
  -p 5672:5672 \
  -p 15672:15672 \
  rabbitmq:3-management

# Acessar Management UI: http://localhost:15672
# Usuário padrão: guest / guest
```

---

## 🚀 Execução

### Método 1: Desenvolvimento (Modo Manual)

#### Terminal 1 - Backend
```bash
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

#### Terminal 2 - Frontend
```bash
cd frontend
yarn start
```

#### Terminal 3 - MongoDB (se não estiver rodando)
```bash
mongod --dbpath /path/to/your/data
```

### Método 2: Usando Supervisor (Produção)

Se estiver em ambiente com supervisor configurado:

```bash
# Reiniciar backend
sudo supervisorctl restart backend

# Reiniciar frontend
sudo supervisorctl restart frontend

# Ver status
sudo supervisorctl status

# Ver logs
tail -f /var/log/supervisor/backend.out.log
tail -f /var/log/supervisor/frontend.out.log
```

### URLs de Acesso

| Serviço | URL | Descrição |
|---------|-----|-----------|
| **Frontend** | http://localhost:3000 | Dashboard principal |
| **Backend API** | http://localhost:8001 | API REST |
| **API Docs** | http://localhost:8001/docs | Swagger UI (FastAPI) |
| **MongoDB** | mongodb://localhost:27017 | Database |
| **RabbitMQ UI** | http://localhost:15672 | Management Interface |

---

## 💡 Uso

### 1. Verificar Status dos Serviços

Ao acessar o dashboard, o sistema automaticamente verifica a conexão com:
- ✅ DigitalOcean Spaces (S3)
- ✅ RabbitMQ

### 2. Testar Conexões Manualmente

Clique no botão **"Testar Conexão"** no painel de infraestrutura para executar um teste real de conectividade com ambos os serviços.

### 3. Iniciar Varredura de Curadoria

1. Certifique-se de que ambos os serviços estão **conectados** (badges verdes)
2. Clique no botão **"Iniciar Varredura"**
3. O sistema irá:
   - Listar todos os arquivos do bucket S3
   - Aplicar filtros de curadoria
   - Enviar mensagens para a fila RabbitMQ
   - Exibir estatísticas em tempo real

### 4. Monitorar Estatísticas

O dashboard exibe:
- **Total Escaneado**: Quantidade de arquivos processados
- **Imagens Enviadas para IA**: Arquivos válidos enviados à fila
- **Arquivos Ignorados**: Arquivos que não passaram nos filtros
- **Mensagens na Fila**: Quantidade atual de mensagens no RabbitMQ
- **Erros**: Falhas durante o processamento

### 5. Logs em Tempo Real

A seção de logs mostra:
- Inicialização do sistema
- Testes de conexão
- Progresso da varredura
- Erros e avisos

---

## 📁 Estrutura do Projeto

```
curation-ops-dashboard/
│
├── backend/                        # Backend Python (FastAPI)
│   ├── services/                   # Camada de serviços
│   │   ├── __init__.py
│   │   ├── s3_service.py          # Integração S3
│   │   ├── rabbitmq_service.py    # Integração RabbitMQ
│   │   ├── filter_logic.py        # Lógica de filtros
│   │   └── curation_job.py        # Orquestrador
│   ├── server.py                   # Aplicação FastAPI principal
│   ├── requirements.txt            # Dependências Python
│   └── .env                        # Variáveis de ambiente (criar)
│
├── frontend/                       # Frontend React
│   ├── public/                     # Assets estáticos
│   ├── src/
│   │   ├── components/
│   │   │   ├── atoms/             # Componentes básicos
│   │   │   │   ├── StatusBadge.jsx
│   │   │   │   ├── ActionButton.jsx
│   │   │   │   ├── MetricCard.jsx
│   │   │   │   ├── TestButton.jsx
│   │   │   │   └── LogLine.jsx
│   │   │   ├── molecules/         # Componentes compostos
│   │   │   │   ├── ServiceStatus.jsx
│   │   │   │   ├── StatGroup.jsx
│   │   │   │   └── JobControl.jsx
│   │   │   ├── organisms/         # Seções complexas
│   │   │   │   ├── InfrastructurePanel.jsx
│   │   │   │   ├── StatsDashboard.jsx
│   │   │   │   ├── LiveLogViewer.jsx
│   │   │   │   └── ControlPanel.jsx
│   │   │   ├── templates/         # Layouts
│   │   │   │   └── MainLayout.jsx
│   │   │   └── ui/                # Shadcn/UI components
│   │   ├── pages/
│   │   │   └── Dashboard.jsx      # Página principal
│   │   ├── App.js                 # Aplicação React
│   │   ├── App.css                # Estilos globais
│   │   └── index.css              # Estilos Tailwind
│   ├── package.json               # Dependências Node
│   ├── tailwind.config.js         # Configuração Tailwind
│   └── .env                       # Variáveis de ambiente (criar)
│
├── .env                           # Variáveis globais (opcional)
└── README.md                      # Este arquivo
```

---

## 🔌 API Endpoints

### Health Check

```http
GET /api/health
```

**Response:**
```json
{
  "s3": {
    "status": "connected",
    "bucket": "bucketcoomerst"
  },
  "rabbitmq": {
    "status": "connected",
    "queue": "fila_legendas"
  },
  "overall": "healthy"
}
```

### Teste Manual de Conexão

```http
POST /api/health/test
```

**Response:**
```json
{
  "s3": {
    "status": "connected",
    "bucket": "bucketcoomerst",
    "tested_at": "2025-01-22T02:56:05.123Z"
  },
  "rabbitmq": {
    "status": "connected",
    "queue": "fila_legendas",
    "tested_at": "2025-01-22T02:56:05.456Z"
  },
  "overall": "healthy"
}
```

### Iniciar Varredura de Curadoria

```http
POST /api/scan/start
```

**Response:**
```json
{
  "total_scanned": 1523,
  "images_sent": 1287,
  "files_ignored": 236,
  "ignored_reasons": {
    "directory": 45,
    "contains_banner": 89,
    "invalid_extension": 102
  },
  "errors": 0,
  "status": "completed"
}
```

### Estatísticas da Fila RabbitMQ

```http
GET /api/queue/stats
```

**Response:**
```json
{
  "queue_name": "fila_legendas",
  "message_count": 1287,
  "timestamp": "2025-01-22T02:58:30.789Z"
}
```

### Histórico de Varreduras

```http
GET /api/scan/history
```

**Response:**
```json
[
  {
    "timestamp": "2025-01-22T02:56:00.000Z",
    "stats": {
      "total_scanned": 1523,
      "images_sent": 1287,
      "files_ignored": 236
    }
  }
]
```

---

## 📜 Regras de Negócio

### Filtros de Curadoria (BR_03)

#### ✅ Arquivos Incluídos
Apenas arquivos com as seguintes extensões (case-insensitive):
- `.jpg`
- `.jpeg`
- `.png`
- `.webp`
- `.bmp`

#### ❌ Arquivos Excluídos
1. **Diretórios/Pastas** (caminhos terminados em `/`)
2. **Arquivos com "banner"** no path (case-insensitive)
   - Exemplo: `images/banner_top.jpg` → ❌ Ignorado
   - Exemplo: `banners/hero.png` → ❌ Ignorado

### Formato da Mensagem (BR_04)

Cada arquivo válido gera uma mensagem JSON enviada ao RabbitMQ:

```json
{
  "path": "images/produto/foto001.jpg",
  "size": 245678,
  "timestamp": "2025-01-22T02:56:05.123Z"
}
```

### Persistência (BR_02)

- **Fila**: Durável (`durable=true`)
- **Mensagens**: Persistentes (`deliveryMode=2`)
- **Heartbeat**: 600 segundos

---

## 🧪 Testes

### Testar Backend

```bash
cd backend

# Testar health endpoint
curl http://localhost:8001/api/health

# Testar scan (via POST)
curl -X POST http://localhost:8001/api/scan/start

# Testar estatísticas da fila
curl http://localhost:8001/api/queue/stats
```

### Testar Frontend

```bash
cd frontend

# Executar testes (se configurados)
yarn test

# Build de produção
yarn build
```

---

## 🐛 Troubleshooting

### Backend não inicia

```bash
# Verificar logs
tail -f /var/log/supervisor/backend.err.log

# Verificar portas
lsof -i :8001

# Verificar variáveis de ambiente
cd backend && python -c "from dotenv import load_dotenv; import os; load_dotenv(); print(os.environ.get('DO_SPACES_KEY'))"
```

### Frontend não conecta ao Backend

1. Verificar `REACT_APP_BACKEND_URL` no `/frontend/.env`
2. Verificar CORS no backend (`CORS_ORIGINS`)
3. Verificar se backend está rodando: `curl http://localhost:8001/api/health`

### Erro de conexão com S3

1. Verificar credenciais (`DO_SPACES_KEY`, `DO_SPACES_SECRET`)
2. Verificar endpoint e região
3. Testar via AWS CLI:
```bash
aws s3 ls s3://bucketcoomerst --endpoint-url https://sfo3.digitaloceanspaces.com
```

### Erro de conexão com RabbitMQ

1. Verificar se RabbitMQ está rodando: `sudo systemctl status rabbitmq-server`
2. Testar porta: `telnet localhost 5672`
3. Verificar credenciais (user/pass)

---

## 📝 Logs

### Backend Logs
```bash
# Supervisor logs
tail -f /var/log/supervisor/backend.out.log
tail -f /var/log/supervisor/backend.err.log

# Application logs (se configurado)
tail -f /app/backend/logs/app.log
```

### Frontend Logs
```bash
# Browser console: F12 → Console
# Supervisor logs
tail -f /var/log/supervisor/frontend.out.log
```

---

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch: `git checkout -b feature/nova-funcionalidade`
3. Commit suas mudanças: `git commit -m 'Adiciona nova funcionalidade'`
4. Push para a branch: `git push origin feature/nova-funcionalidade`
5. Abra um Pull Request

---

## 📄 Licença

Este projeto está sob a licença MIT.

---

## 👥 Autores

- **CurationOps Team**

---

## 🆘 Suporte

Para dúvidas ou problemas:
- 📧 Email: support@curationops.com
- 💬 Issues: [GitHub Issues](https://github.com/your-repo/issues)

---

**Desenvolvido com ❤️ usando FastAPI + React**
