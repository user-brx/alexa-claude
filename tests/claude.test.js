'use strict';

const mockCreate = jest.fn();

jest.mock('@anthropic-ai/sdk', () => {
  return jest.fn().mockImplementation(() => ({
    messages: { create: mockCreate },
  }));
});

const { askClaude } = require('../src/claude');

beforeEach(() => {
  mockCreate.mockReset();
});

describe('askClaude', () => {
  it('retorna o texto da resposta da API', async () => {
    mockCreate.mockResolvedValue({
      content: [{ type: 'text', text: '  Brasília é a capital.  ' }],
    });
    const res = await askClaude('qual a capital do Brasil?');
    expect(res).toBe('Brasília é a capital.');
  });

  it('retorna mensagem de fallback quando não há bloco de texto', async () => {
    mockCreate.mockResolvedValue({ content: [] });
    const res = await askClaude('pergunta qualquer');
    expect(res).toBe('Não consegui obter uma resposta.');
  });

  it('retorna mensagem de erro quando a API lança exceção', async () => {
    mockCreate.mockRejectedValue(new Error('network error'));
    const res = await askClaude('pergunta qualquer');
    expect(res).toBe('Ocorreu um erro ao consultar o assistente. Tente novamente mais tarde.');
  });

  it('retorna mensagem de timeout quando AbortError é lançado', async () => {
    mockCreate.mockRejectedValue(Object.assign(new Error('aborted'), { name: 'AbortError' }));
    const res = await askClaude('pergunta qualquer');
    expect(res).toBe('A consulta demorou mais do que o esperado. Por favor, tente novamente.');
  });
});
