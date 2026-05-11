'use strict';

const { buildSpeechResponse, buildEmptyResponse } = require('../src/response');

describe('buildSpeechResponse', () => {
  it('retorna estrutura SSML com voz Ricardo', () => {
    const res = buildSpeechResponse('Olá, mundo.');
    expect(res.version).toBe('1.0');
    expect(res.response.outputSpeech.type).toBe('SSML');
    expect(res.response.outputSpeech.ssml).toContain('Ricardo');
    expect(res.response.outputSpeech.ssml).toContain('Olá, mundo.');
    expect(res.response.shouldEndSession).toBe(true);
  });

  it('mantém sessão aberta quando shouldEndSession é false', () => {
    const res = buildSpeechResponse('Como posso ajudar?', false);
    expect(res.response.shouldEndSession).toBe(false);
  });

  it('escapa caracteres especiais no SSML', () => {
    const res = buildSpeechResponse('a & b < c > d');
    expect(res.response.outputSpeech.ssml).toContain('&amp;');
    expect(res.response.outputSpeech.ssml).toContain('&lt;');
    expect(res.response.outputSpeech.ssml).toContain('&gt;');
  });

  it('inclui version 1.0', () => {
    expect(buildSpeechResponse('teste').version).toBe('1.0');
  });
});

describe('buildEmptyResponse', () => {
  it('retorna response vazio com version 1.0', () => {
    expect(buildEmptyResponse()).toEqual({ version: '1.0', response: {} });
  });
});
