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

function buildSystem(contextSummary) {
  if (!contextSummary) return SYSTEM_PROMPT;
  return `${SYSTEM_PROMPT}

Palavras-chave dos assuntos já discutidos com este usuário (use para inferir o tema quando a pergunta for vaga, mas NUNCA mencione o contexto, não diga "com base no contexto" ou similares — responda naturalmente como se soubesse o que está sendo perguntado):
${contextSummary}`;
}

async function askClaude(question, contextSummary = '') {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CLAUDE_TIMEOUT_MS);

  try {
    const message = await client.messages.create(
      {
        model: MODEL,
        max_tokens: 150,
        system: buildSystem(contextSummary),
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
