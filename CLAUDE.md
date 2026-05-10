# CLAUDE.md

Documentação completa do projeto está em [README.md](README.md).

## O que é este projeto

Servidor Node.js + Express que funciona como backend de uma Alexa Custom Skill em português. Recebe requisições POST da Alexa, consulta a API da Anthropic (Claude) e retorna a resposta no formato JSON que a Alexa fala em voz alta.

## Comandos

```bash
npm install       # instalar dependências
npm start         # rodar na porta 3000
npm run dev       # rodar com hot reload
npm test          # rodar testes (jest)
ngrok http 3000   # expor com HTTPS em outro terminal
```

## Arquitetura

```
Alexa (POST /) → index.js → handler.js → claude.js → Anthropic API
                                       ↓
                              response.js → JSON no formato Alexa
```

- **index.js** — Express, rotas `/`, `/health`, `/perguntar`
- **src/handler.js** — roteia intents da Alexa
- **src/claude.js** — chama a API da Anthropic com timeout de 7s
- **src/response.js** — monta o JSON de resposta no formato da Alexa

## Restrições críticas

- Alexa exige resposta em até **8 segundos** — timeout do Claude está em 7s
- Respostas devem ser texto puro, sem markdown ou emojis — são faladas em voz alta
- Endpoint deve ser **HTTPS** — usar ngrok para desenvolvimento local

## URL de teste rápido

Com o servidor rodando, testar no browser:

```
http://localhost:3000/perguntar?q=qual é a capital do brasil
```

## Atenção: dotenv com override

O `index.js` usa `require('dotenv').config({ override: true })` — necessário porque a variável `ANTHROPIC_API_KEY` pode existir vazia no ambiente do shell, e sem `override: true` o dotenv ignora o `.env`.

## Invocation name

O skill usa `claudinho` como nome de invocação. Exemplos válidos:
- "Alexa, abre o claudinho"
- "Alexa, fale com o claudinho qual é a capital do Brasil"
- "Alexa, pergunte ao claudinho como funciona a fotossíntese"

O arquivo `alexa-interaction-model.json` contém as amostras de frases.

## Matar processo na porta 3000 (Windows)

```bash
netstat -ano | grep ":3000"
taskkill //F //PID <PID>
```
