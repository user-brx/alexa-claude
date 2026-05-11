# Alexa Claude

Backend de uma Alexa Custom Skill que responde perguntas em português usando a IA da Anthropic (Claude). Você fala com a Alexa, ela envia a pergunta para este servidor, o servidor consulta o Claude e devolve a resposta para a Alexa falar em voz alta.

## Pré-requisitos

- [Node.js 20+](https://nodejs.org) — runtime do servidor
- Conta na [Anthropic](https://console.anthropic.com) — para obter a chave da API do Claude
- Conta no [ngrok](https://ngrok.com) — para expor o servidor local com HTTPS (exigido pela Alexa)
- Conta no [Amazon Developer](https://developer.amazon.com) — para configurar a Alexa Skill

---

## 1. Instalar o Node.js

Acesse [nodejs.org](https://nodejs.org) e baixe a versão LTS (20 ou superior). Após instalar, confirme no terminal:

```bash
node -v   # deve mostrar v20.x.x ou superior
npm -v
```

---

## 2. Clonar e instalar o projeto

```bash
git clone https://github.com/user-brx/alexa-claude
cd alexa-claude
npm install
```

---

## 3. Obter a chave da API da Anthropic

1. Acesse [console.anthropic.com](https://console.anthropic.com)
2. Crie uma conta ou faça login
3. Vá em **API Keys** e clique em **Create Key**
4. Copie a chave gerada (começa com `sk-ant-...`)

---

## 4. Configurar o arquivo .env

Crie um arquivo `.env` na raiz do projeto:

```powershell
Copy-Item .env.example .env
```

Edite o `.env` e preencha com sua chave:

```
ANTHROPIC_API_KEY=sk-ant-sua-chave-aqui
PORT=3000
```

> O arquivo `.env` não é enviado ao git. Nunca compartilhe sua chave publicamente.

---

## 5. Iniciar o servidor

```bash
npm start
```

O servidor sobe na porta 3000. Para confirmar, acesse no browser:

```
http://localhost:3000
```

Deve retornar `ok`.

---

## 6. Testar a integração com o Claude

Com o servidor rodando, abra no browser e escreva qualquer pergunta:

```
http://localhost:3000/perguntar?q=qual é a capital do brasil
```

A resposta do Claude aparece direto na página. Use essa URL para validar que tudo está funcionando antes de configurar a Alexa.

---

## 7. Instalar e configurar o ngrok

A Alexa exige que o endpoint seja HTTPS. O ngrok cria um túnel HTTPS para o seu servidor local.

### 7.1 Instalar o ngrok

Acesse [ngrok.com/download](https://ngrok.com/download) e siga as instruções para seu sistema operacional.

### 7.2 Criar conta e obter o token

1. Crie uma conta em [ngrok.com](https://ngrok.com)
2. Acesse o dashboard e copie o **Authtoken**
3. Configure o token no terminal:

```bash
ngrok config add-authtoken SEU_TOKEN_AQUI
```

### 7.3 Iniciar o ngrok

Com o servidor já rodando (`npm start`), abra um **segundo terminal** e execute:

```bash
ngrok http 3000
```

Vai aparecer algo assim:

```
Forwarding  https://abc123.ngrok-free.app -> http://localhost:3000
```

Copie a URL HTTPS — ela será usada no console da Alexa.

---

## 8. Configurar a Alexa Skill

1. Acesse [developer.amazon.com/alexa/console/ask](https://developer.amazon.com/alexa/console/ask)
2. Crie uma nova skill ou abra a existente
3. No menu lateral, clique em **Endpoint**
4. Selecione **HTTPS**
5. Cole a URL HTTPS do ngrok no campo **Default Region**
6. Selecione o certificado: **"My development endpoint is a sub-domain of a domain that has a wildcard certificate from a certificate authority"**
7. Clique em **Save Endpoints**

### Importar o modelo de interação

No console da Alexa, vá em **Interaction Model > JSON Editor** e importe o arquivo `alexa-interaction-model.json` deste repositório.

**Nome de invocação:** `claudinho`

**Exemplos de frases para ativar:**
- "Alexa, abre o claudinho"
- "Alexa, fale com o claudinho sobre buracos negros"
- "Alexa, pergunte ao claudinho como funciona a fotossíntese"

**Depois que a skill abrir, fale naturalmente:**
- "me conta sobre inteligência artificial"
- "o que é fotossíntese"
- "quem inventou o avião"
- "como funciona o motor de um carro"
- "onde fica o Monte Everest"
- "quando surgiu a internet"

**O claudinho lembra do contexto da conversa** — você pode fazer perguntas de follow-up:
- "e quando ele nasceu?"
- "qual foi a teoria mais famosa dele?"
- "quantos anos ele tinha quando morreu?"

**Para resetar o contexto** (esquecer a conversa atual):
- "resetar contexto"
- "limpar contexto"
- "novo contexto"

---

## 9. Rodar os testes

```bash
npm test
```

Os testes cobrem todos os intents (LaunchRequest, PerguntarIntent, HelpIntent, StopIntent, CancelIntent) sem chamar a API real.

---

## Comportamento do contexto

O servidor mantém memória da conversa por usuário:

| Evento | Contexto |
|---|---|
| Nova pergunta | Salvo automaticamente em `historico.json` |
| Servidor reinicia | Contexto preservado (lido do arquivo) |
| 10 min sem interação | Contexto apagado automaticamente |
| "resetar contexto" | Apagado imediatamente |

O contexto enviado ao Claude é compacto — apenas palavras-chave do primeiro turno, turno do meio e últimas 3 perguntas — para manter as respostas rápidas e dentro do timeout de 8 segundos da Alexa.

## Fluxo completo

```
Você fala com a Alexa
        ↓
Alexa envia POST para o ngrok (HTTPS)
        ↓
ngrok repassa para http://localhost:3000
        ↓
index.js → handler.js → session.js (contexto) → claude.js → Anthropic API
        ↓
Resposta em voz (SSML) → Alexa fala em voz alta
```

## Estrutura do projeto

```
alexa-claude/
├── index.js                      # servidor Express (rotas POST / e GET /perguntar)
├── kill-port.js                  # utilitário para liberar a porta 3000
├── .env                          # variáveis de ambiente (NÃO vai ao git)
├── .env.example                  # template do .env (vai ao git)
├── .gitignore                    # arquivos ignorados pelo git
├── package.json                  # dependências do projeto
├── package-lock.json             # versões travadas das dependências
├── LICENSE                       # licença MIT
├── README.md                     # documentação (este arquivo)
├── CLAUDE.md                     # guia para Claude Code
├── alexa-interaction-model.json  # modelo de interação da Alexa Skill
│
├── src/                          # código-fonte
│   ├── handler.js                # roteia requisições por tipo/intent
│   ├── claude.js                 # comunica com API da Anthropic
│   ├── response.js               # constrói respostas SSML no formato Alexa
│   ├── session.js                # gerencia contexto por usuário (persistido em arquivo)
│   ├── context.js                # extrai palavras-chave para contexto compacto
│   └── logger.js                 # logs coloridos no terminal
│
└── tests/                        # testes automatizados (jest)
    ├── handler.test.js           # testa todos os intents
    ├── claude.test.js            # testa chamadas à API e erros
    ├── response.test.js          # testa construção de respostas
    └── context.test.js           # testa extração de palavras-chave
```

### O que cada arquivo faz

| Arquivo | Responsabilidade |
|---|---|
| `index.js` | Inicia o servidor Express na porta 3000, define rotas `/`, `/health`, `/perguntar` |
| `kill-port.js` | Mata qualquer processo usando a porta 3000 antes de subir o servidor |
| `src/handler.js` | Recebe requisição da Alexa e roteia para o handler correto baseado no tipo de request |
| `src/claude.js` | Chamada assíncrona à API da Anthropic com timeout de 7 segundos |
| `src/response.js` | Constrói resposta SSML com voz Ricardo no formato que a Alexa espera |
| `src/session.js` | Gerencia histórico de conversa por userId, persistido em `historico.json` |
| `src/context.js` | Extrai palavras-chave do histórico para montar contexto compacto ao Claude |
| `src/logger.js` | Logs coloridos e formatados no terminal para monitorar requisições em tempo real |
| `tests/*.test.js` | 25 testes cobrindo todos os casos (sucesso, erro, timeout, intents, contexto) |
| `.env` | Guarda `ANTHROPIC_API_KEY` e `PORT` (secreto, não vai ao git) |
| `.env.example` | Mostra quais variáveis são necessárias (público, vai ao git) |

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `ANTHROPIC_API_KEY` | Chave da API da Anthropic (`sk-ant-...`) |
| `PORT` | Porta do servidor (padrão: `3000`) |

## Comandos úteis

```bash
npm start            # inicia o servidor
npm run dev          # inicia com hot reload (nodemon)
npm run kill-port    # libera a porta 3000 se estiver ocupada
npm test             # roda os testes
ngrok http 3000      # expõe o servidor com HTTPS (em outro terminal)
```

## Licença

MIT — livre para usar, modificar e distribuir.
