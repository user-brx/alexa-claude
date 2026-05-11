'use strict';

const Anthropic = require('@anthropic-ai/sdk');
const log = require('./logger');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `Você é um assistente de voz inteligente integrado à Alexa.
Responda MUITO CONCISO e direto — máximo 2 a 3 frases curtas para ser falado em voz alta.
Sem markdown, listas, bullet points ou emojis.
Seja breve e natural. Se não sabe, diga "não sei".`;

const CLAUDE_TIMEOUT_MS = 7000;
const MODEL = 'claude-haiku-4-5-20251001';
const MAX_HISTORY_TURNS = 6; // últimos 6 turnos (12 mensagens) enviados ao Claude

// monta array de mensagens: histórico recente + pergunta atual
function buildMessages(question, history) {
  const recent = history.slice(-(MAX_HISTORY_TURNS * 2)); // user+assistant por turno
  const messages = recent.map((m) => ({ role: m.role, content: m.content }));
  messages.push({ role: 'user', content: question });
  return messages;
}

async function askClaude(question, history = []) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CLAUDE_TIMEOUT_MS);

  try {
    const message = await client.messages.create(
      {
        model: MODEL,
        max_tokens: 150,
        system: SYSTEM_PROMPT,
        messages: buildMessages(question, history),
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
