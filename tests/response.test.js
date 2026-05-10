'use strict';

const { buildSpeechResponse, buildEmptyResponse } = require('../src/response');

describe('buildSpeechResponse', () => {
  it('retorna estrutura correta com texto e sessão encerrada por padrão', () => {
    const res = buildSpeechResponse('Olá, mundo.');
    expect(res).toEqual({
      version: '1.0',
      response: {
        outputSpeech: { type: 'PlainText', text: 'Olá, mundo.' },
        shouldEndSession: true,
      },
    });
  });

  it('mantém sessão aberta quando shouldEndSession é false', () => {
    const res = buildSpeechResponse('Como posso ajudar?', false);
    expect(res.response.shouldEndSession).toBe(false);
  });

  it('outputSpeech.type é sempre PlainText', () => {
    const res = buildSpeechResponse('teste');
    expect(res.response.outputSpeech.type).toBe('PlainText');
  });

  it('inclui version 1.0', () => {
    const res = buildSpeechResponse('teste');
    expect(res.version).toBe('1.0');
  });
});

describe('buildEmptyResponse', () => {
  it('retorna response vazio com version 1.0', () => {
    const res = buildEmptyResponse();
    expect(res).toEqual({ version: '1.0', response: {} });
  });
});
