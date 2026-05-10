'use strict';

const { askClaude } = require('./claude');
const { buildSpeechResponse, buildEmptyResponse } = require('./response');
const log = require('./logger');

async function handleAlexaRequest(body) {
  const requestType = body?.request?.type;
  log.request(requestType, body?.request?.intent?.name);

  if (requestType === 'LaunchRequest') {
    log.launch();
    return buildSpeechResponse(
      'Olá! Sou seu assistente com inteligência artificial. Pode me fazer uma pergunta.',
      false
    );
  }

  if (requestType === 'IntentRequest') {
    return handleIntent(body.request.intent);
  }

  if (requestType === 'SessionEndedRequest') {
    log.session('encerrada pelo usuário');
    return buildEmptyResponse();
  }

  return buildSpeechResponse('Não entendi a solicitação. Por favor, tente novamente.');
}

async function handleIntent(intent) {
  const intentName = intent?.name;

  switch (intentName) {
    case 'PerguntarIntent':
      return handlePerguntarIntent(intent);

    case 'AMAZON.HelpIntent':
      return buildSpeechResponse(
        'Você pode me fazer qualquer pergunta. Por exemplo: perguntar qual a capital do Brasil. Como posso te ajudar?',
        false
      );

    case 'AMAZON.StopIntent':
    case 'AMAZON.CancelIntent':
    case 'AMAZON.NavigateHomeIntent':
      log.session(intentName);
      return buildSpeechResponse('Até mais!');

    default:
      return buildSpeechResponse(
        'Não entendi o que você quer. Tente me fazer uma pergunta diretamente.',
        false
      );
  }
}

async function handlePerguntarIntent(intent) {
  const pergunta = intent?.slots?.pergunta?.value;

  if (!pergunta) {
    return buildSpeechResponse(
      'Não ouvi sua pergunta. Tente novamente dizendo: perguntar, e então sua dúvida.',
      false
    );
  }

  log.question(pergunta);
  log.thinking();
  const resposta = await askClaude(pergunta);
  log.answer(resposta);
  return buildSpeechResponse(resposta);
}

module.exports = { handleAlexaRequest };
