'use strict';

const Anthropic = require('@anthropic-ai/sdk');
const log = require('./logger');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `Você é um assistente de voz inteligente integrado à Alexa.
Responda sempre de forma clara, concisa e natural para ser falado em voz alta.
Evite markdown, listas com bullet points, emojis ou qualquer formatação visual.
Use frases curtas e diretas. Máximo de 3 a 4 frases por resposta.
Se não souber algo, diga claramente que não sabe.`;

const CLAUDE_TIMEOUT_MS = 7000;
const MODEL = 'claude-haiku-4-5-20251001';

async function askClaude(question) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CLAUDE_TIMEOUT_MS);

  try {
    const message = await client.messages.create(
      {
        model: MODEL,
        max_tokens: 300,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: question }],
      },
      { signal: controller.signal }
    );

    const textBlock = message.content.find((b) => b.type === 'text');
    return textBlock ? textBlock.text.trim() : 'Não consegui obter uma resposta.';
  } catch (err) {
    if (err.name === 'AbortError' || controller.signal.aborted) {
      log.timeout();
      return 'A consulta demorou mais do que o esperado. Por favor, tente novamente.';
    }
    log.error(err.message);
    return 'Ocorreu um erro ao consultar o assistente. Tente novamente mais tarde.';
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { askClaude };
