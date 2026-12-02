<div align="center">

# Saúde Recife — Frontend

**Aplicação web responsiva e PWA para pacientes, profissionais de saúde e administradores.**

![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)
![Web Push](https://img.shields.io/badge/Web_Push-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)

</div>

## Sobre

Frontend do **Saúde Recife**, projeto integrador da equipe 7. Pacientes buscam profissionais e unidades, agendam e acompanham consultas, usam o Assistente de IA e recebem notificações. Há também áreas para profissionais de saúde e administradores.

A aplicação é uma PWA instalável, com Service Worker, Web Push e suporte a acessibilidade.

## Funcionalidades

- Cadastro, login e recuperação de senha.
- Portal do paciente com busca de profissionais e unidades.
- Agendamento e acompanhamento de consultas.
- Assistente de IA para triagem e apoio ao agendamento.
- Área do profissional com agenda e atendimentos.
- Painel administrativo com notificações e suporte.
- Chat de suporte.
- Notificações push (Web Push).
- Preferências de tema, visão e notificações.
- PWA com manifest, Service Worker e modo offline da interface.

## Stack

| Tecnologia | Uso |
|---|---|
| React 19 | Interface |
| React Router 7 | Rotas e proteção de acesso |
| Vite 6 | Build e dev server |
| Tailwind CSS 3 | Estilos |
| Axios | Cliente HTTP |
| Lucide React | Ícones |
| Service Worker + Web Push | PWA e notificações |

## Estrutura

```text
.
├── public/
│   ├── manifest.webmanifest
│   ├── sw.js
│   └── imagens
├── src/
│   ├── components/       # componentes reutilizáveis
│   ├── contexts/         # sessão, autenticação e preferências
│   ├── pages/            # telas de paciente, profissional e admin
│   ├── services/         # cliente HTTP e contratos da API
│   ├── utils/            # push e acessibilidade
│   ├── App.jsx           # rotas e proteção
│   └── main.jsx
├── vercel.json
└── package.json
```

## Como executar

### Pré-requisitos

- Node.js 20+
- Backend do Saúde Recife em execução ([eqp7PI-BACKEND](https://github.com/JGOliveiraQ/eqp7PI-BACKEND))

### Instalação

```bash
git clone https://github.com/JGOliveiraQ/eqp7PI-FRONTEND.git
cd eqp7PI-FRONTEND
npm install
cp .env.example .env
npm run dev
```

Abra `http://localhost:5173`.

### Variáveis de ambiente

```env
VITE_API_URL=http://localhost:5000/api
```

Em desenvolvimento, se `VITE_API_URL` não for definida, o cliente usa `http://localhost:5000/api`. Em produção, a aplicação usa o mesmo domínio (`/api`) como fallback — **defina `VITE_API_URL` na Vercel** apontando para o backend no Render.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Desenvolvimento |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Prévia do build |
| `npm run lint` | Análise estática |

## Publicação na Vercel

1. Importe o repositório na Vercel.
2. Framework: **Vite** (detecção automática).
3. Build Command: `npm run build`.
4. Output Directory: `dist`.
5. Em **Environment Variables**, cadastre:

| Variável | Valor |
|---|---|
| `VITE_API_URL` | `https://<seu-backend>.onrender.com/api` |

O arquivo `vercel.json` já contém o rewrite necessário para as rotas SPA.

## Comunicação com o backend

- Todas as chamadas passam por `src/services/api.js`.
- O token JWT é enviado pelo interceptor do Axios.
- Notificações push exigem HTTPS (a Vercel já fornece).
- O Service Worker nunca armazena respostas da API em cache.

## Observações

- Preferências de tema, modo de visão e notificações são salvas no banco e aplicadas no login.
- Dados de demonstração ficam apenas em scripts do repositório backend; não há dados sensíveis neste frontend.
- Não versionar `.env` nem arquivos `*.local`.

## Backend

A API está em [eqp7PI-BACKEND](https://github.com/JGOliveiraQ/eqp7PI-BACKEND).

---

Projeto acadêmico — **Saúde Recife / Equipe 7**.
