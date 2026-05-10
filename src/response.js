'use strict';

function buildSpeechResponse(text, shouldEndSession = true) {
  return {
    version: '1.0',
    response: {
      outputSpeech: {
        type: 'PlainText',
        text,
      },
      shouldEndSession,
    },
  };
}

function buildEmptyResponse() {
  return {
    version: '1.0',
    response: {},
  };
}

module.exports = { buildSpeechResponse, buildEmptyResponse };
