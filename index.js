require('dotenv').config({ override: true });

const express = require('express');
const { handleAlexaRequest } = require('./src/handler');
const { askClaude } = require('./src/claude');
const log = require('./src/logger');

const app = express();
app.use(express.json());

app.post('/', async (req, res) => {
  try {
    const alexaResponse = await handleAlexaRequest(req.body);
    log.http('POST', '/', 200);
    res.json(alexaResponse);
  } catch (err) {
    log.error(err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/', (_req, res) => {
  log.http('GET', '/', 200);
  res.send('ok');
});

app.get('/health', (_req, res) => {
  log.http('GET', '/health', 200);
  res.json({ status: 'ok' });
});

app.get('/perguntar', async (req, res) => {
  const pergunta = req.query.q;
  if (!pergunta) {
    return res.send('Use: /perguntar?q=sua pergunta aqui');
  }
  log.question(pergunta);
  log.thinking();
  const resposta = await askClaude(pergunta);
  log.answer(resposta);
  log.http('GET', '/perguntar', 200);
  res.send(`<b>Pergunta:</b> ${pergunta}<br><br><b>Resposta:</b> ${resposta}`);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => log.start(PORT));
