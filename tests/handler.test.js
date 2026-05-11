'use strict';

jest.mock('../src/claude', () => ({
  askClaude: jest.fn().mockResolvedValue('Resposta de teste do Claude.'),
}));

const { handleAlexaRequest } = require('../src/handler');

function makeIntentRequest(intentName, slots = {}) {
  return {
    request: {
      type: 'IntentRequest',
      intent: { name: intentName, slots },
    },
  };
}

function getSsml(res) {
  return res.response.outputSpeech.ssml || '';
}

describe('LaunchRequest', () => {
  it('returns welcome message with session open', async () => {
    const res = await handleAlexaRequest({ request: { type: 'LaunchRequest' } });
    expect(getSsml(res)).toMatch(/pergunta/i);
    expect(res.response.shouldEndSession).toBe(false);
  });
});

describe('SessionEndedRequest', () => {
  it('returns empty response', async () => {
    const res = await handleAlexaRequest({ request: { type: 'SessionEndedRequest' } });
    expect(res.response).toEqual({});
  });
});

describe('PerguntarIntent', () => {
  it('calls Claude and returns its answer', async () => {
    const { askClaude } = require('../src/claude');
    const req = makeIntentRequest('PerguntarIntent', {
      pergunta: { value: 'qual a capital do Brasil' },
    });
    const res = await handleAlexaRequest(req);
    expect(askClaude).toHaveBeenCalledWith('qual a capital do Brasil', expect.any(String));
    expect(getSsml(res)).toContain('Resposta de teste do Claude.');
    expect(res.response.shouldEndSession).toBe(false);
  });

  it('prompts again when slot is empty', async () => {
    const req = makeIntentRequest('PerguntarIntent', { pergunta: { value: undefined } });
    const res = await handleAlexaRequest(req);
    expect(getSsml(res)).toMatch(/não ouvi/i);
    expect(res.response.shouldEndSession).toBe(false);
  });
});

describe('Built-in intents', () => {
  it('HelpIntent keeps session open', async () => {
    const res = await handleAlexaRequest(makeIntentRequest('AMAZON.HelpIntent'));
    expect(res.response.shouldEndSession).toBe(false);
  });

  it('StopIntent ends session', async () => {
    const res = await handleAlexaRequest(makeIntentRequest('AMAZON.StopIntent'));
    expect(res.response.shouldEndSession).toBe(true);
    expect(getSsml(res)).toMatch(/até mais/i);
  });

  it('CancelIntent ends session', async () => {
    const res = await handleAlexaRequest(makeIntentRequest('AMAZON.CancelIntent'));
    expect(res.response.shouldEndSession).toBe(true);
  });
});

describe('Unknown intent', () => {
  it('returns fallback message with session open', async () => {
    const res = await handleAlexaRequest(makeIntentRequest('UnknownIntent'));
    expect(getSsml(res)).toMatch(/não entendi/i);
    expect(res.response.shouldEndSession).toBe(false);
  });
});
