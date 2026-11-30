# Saúde Recife — Frontend

Aplicação web responsiva e PWA do Saúde Recife. Pacientes buscam profissionais e unidades, agendam e acompanham consultas, usam o Assistente de IA e recebem notificações. Há também áreas para profissionais de saúde e administradores.

## Tecnologias

- React 19 e React Router
- Vite
- Tailwind CSS
- Axios
- Lucide React
- Service Worker (PWA e Web Push)

## Estrutura

```text
public/            manifest, service worker e imagens
src/components/    componentes reutilizáveis
src/contexts/      sessão, autenticação e preferências
src/pages/         telas de paciente, profissional e administração
src/services/      cliente HTTP e contratos da API
src/utils/         notificações push e acessibilidade
src/App.jsx        rotas e proteção de acesso
src/main.jsx       inicialização
```

## Pré-requisitos

- Node.js 20 ou superior
- Backend do Saúde Recife em execução (local ou no Render)

## Instalação e execução local

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Abra `http://localhost:5173`.

## Variáveis de ambiente

Crie `.env` a partir de `.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

Em desenvolvimento, se `VITE_API_URL` não for definida, o cliente usa `http://localhost:5000/api`. Em produção, a aplicação usa o mesmo domínio (`/api`) como fallback, portanto **defina `VITE_API_URL` na Vercel** apontando para a URL do backend no Render.

## Scripts

```text
npm run dev      # desenvolvimento
npm run build    # build de produção (saída em dist/)
npm run preview  # prévia do build
npm run lint     # análise estática
```

## Publicação na Vercel

1. Importe o repositório na Vercel.
2. Framework: **Vite** (detecção automática).
3. Build Command: `npm run build`.
4. Output Directory: `dist`.
5. Em **Environment Variables**, cadastre:

| Variável | Valor |
| --- | --- |
| `VITE_API_URL` | `https://<seu-backend>.onrender.com/api` |

O arquivo `vercel.json` já contém o rewrite necessário para as rotas SPA.

## Comunicação com o backend

- Todas as chamadas passam por `src/services/api.js`.
- O token JWT é enviado pelo interceptor do Axios.
- Notificações push exigem HTTPS (Vercel já fornece).
- O service worker nunca armazena respostas da API em cache.

## Observações

- Preferências de tema escuro, modo de visão e notificações são salvas no banco e aplicadas no login.
- Dados de demonstração ficam apenas em scripts do repositório backend; não há dados sensíveis neste frontend.
- Não versionar `.env` nem arquivos `*.local`.
