'use strict';

function escapeXml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSpeechResponse(text, shouldEndSession = true) {
  const ssml = `<speak><voice name="Ricardo">${escapeXml(text)}</voice></speak>`;
  return {
    version: '1.0',
    response: {
      outputSpeech: {
        type: 'SSML',
        ssml,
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
