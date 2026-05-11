'use strict';

const { askClaude } = require('./claude');
const { buildSpeechResponse, buildEmptyResponse } = require('./response');
const { getHistory, addToHistory, clearSession } = require('./session');
const log = require('./logger');

const RESET_COMMANDS = new Set([
  'resetar contexto',
  'resetar o contexto',
  'limpar contexto',
  'limpar o contexto',
  'apagar contexto',
  'apagar o contexto',
  'novo contexto',
  'limpar historico',
  'apagar historico',
  'limpar histórico',
  'apagar histórico',
]);

// palavras que indicam intenção de reset (para capturar erros de reconhecimento de voz)
const RESET_KEYWORDS = [
  ['resetar', 'contexto'],
  ['resetar', 'context'],
  ['limpar', 'contexto'],
  ['limpar', 'context'],
  ['apagar', 'contexto'],
  ['apagar', 'context'],
  ['novo', 'contexto'],
  ['novo', 'context'],
  ['nova', 'contexto'],
  ['nova', 'context'],
  ['limpar', 'histórico'],
  ['limpar', 'historico'],
  ['apagar', 'histórico'],
  ['apagar', 'historico'],
];

function isResetCommand(text) {
  const lower = text.toLowerCase().trim();
  if (RESET_COMMANDS.has(lower)) return true;
  // fuzzy: verifica se contém combinação de palavras-chave de reset
  return RESET_KEYWORDS.some(([a, b]) => lower.includes(a) && lower.includes(b));
}

async function handleAlexaRequest(body) {
  const requestType = body?.request?.type;
  const userId = body?.session?.user?.userId;
  log.request(requestType, body?.request?.intent?.name);

  if (requestType === 'LaunchRequest') {
    log.launch();
    return buildSpeechResponse(
      'Olá! Pode me fazer uma pergunta.',
      false
    );
  }

  if (requestType === 'IntentRequest') {
    return handleIntent(body.request.intent, userId);
  }

  if (requestType === 'SessionEndedRequest') {
    log.session('sessão Alexa fechada (contexto preservado)');
    return buildEmptyResponse();
  }

  return buildSpeechResponse('Não entendi a solicitação. Por favor, tente novamente.');
}

async function handleIntent(intent, userId) {
  const intentName = intent?.name;

  switch (intentName) {
    case 'AMAZON.FallbackIntent':
    case 'PerguntarIntent':
      return handlePerguntarIntent(intent, userId);

    case 'ResetarContextoIntent': {
      const frase = intent?.slots?.pergunta?.value || '';
      if (!isResetCommand(frase)) {
        return handlePerguntarIntent(intent, userId);
      }
      clearSession(userId);
      log.session('contexto resetado pelo usuário');
      return buildSpeechResponse('Contexto resetado. Pode começar uma nova conversa.', false);
    }

    case 'AMAZON.HelpIntent':
      return buildSpeechResponse(
        'Pode me fazer qualquer pergunta. Para começar do zero, diga: resetar contexto.',
        false
      );

    case 'AMAZON.StopIntent':
    case 'AMAZON.CancelIntent':
    case 'AMAZON.NavigateHomeIntent':
      log.session(`${intentName} (contexto preservado)`);
      return buildSpeechResponse('Até mais!');

    default:
      return buildSpeechResponse(
        'Não entendi o que você quer. Tente me fazer uma pergunta diretamente.',
        false
      );
  }
}

async function handlePerguntarIntent(intent, userId) {
  const pergunta = intent?.slots?.pergunta?.value;

  if (!pergunta) {
    return buildSpeechResponse(
      'Não ouvi sua pergunta. Tente novamente dizendo: perguntar, e então sua dúvida.',
      false
    );
  }

  // captura comandos de reset mesmo que a Alexa os classifique como PerguntarIntent
  if (isResetCommand(pergunta)) {
    clearSession(userId);
    log.session('contexto resetado pelo usuário (via PerguntarIntent)');
    return buildSpeechResponse('Contexto resetado. Pode começar uma nova conversa.', false);
  }

  const history = getHistory(userId);

  log.question(pergunta);
  if (history.length) log.context(`${history.length / 2 | 0} turno(s) no histórico`);
  log.thinking();
  const resposta = await askClaude(pergunta, history);
  log.answer(resposta);

  addToHistory(userId, 'user', pergunta);
  addToHistory(userId, 'assistant', resposta);

  return buildSpeechResponse(resposta, false);
}

module.exports = { handleAlexaRequest };
