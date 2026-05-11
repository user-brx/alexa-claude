'use strict';

const { extractKeywords, buildContextSummary } = require('../src/context');

describe('extractKeywords', () => {
  it('remove stopwords e mantém palavras-chave', () => {
    const out = extractKeywords('me fala sobre a capital do Brasil');
    expect(out).toEqual(expect.arrayContaining(['capital', 'brasil']));
    expect(out).not.toContain('me');
    expect(out).not.toContain('sobre');
    expect(out).not.toContain('a');
  });

  it('normaliza acentos', () => {
    const out = extractKeywords('fotossíntese é importante');
    expect(out).toContain('fotossintese');
  });

  it('respeita limite máximo', () => {
    const out = extractKeywords('Einstein nasceu em mil oitocentos e setenta e nove na cidade de Ulm Alemanha', 3);
    expect(out).toHaveLength(3);
  });

  it('retorna array vazio para entrada vazia', () => {
    expect(extractKeywords('')).toEqual([]);
    expect(extractKeywords(null)).toEqual([]);
  });

  it('não duplica palavras', () => {
    const out = extractKeywords('brasil brasil brasil capital');
    expect(out.filter((w) => w === 'brasil')).toHaveLength(1);
  });
});

describe('buildContextSummary', () => {
  it('retorna string vazia quando não há histórico', () => {
    expect(buildContextSummary([])).toBe('');
  });

  it('extrai palavras-chave de pergunta e resposta', () => {
    const history = [
      { role: 'user', content: 'me fala sobre Einstein' },
      { role: 'assistant', content: 'Albert Einstein foi um físico alemão famoso' },
    ];
    const summary = buildContextSummary(history);
    expect(summary).toContain('einstein');
    expect(summary).toContain('fisico');
    expect(summary).toContain('alemao');
  });

  it('processa múltiplos turnos', () => {
    const history = [
      { role: 'user', content: 'me fala sobre Einstein' },
      { role: 'assistant', content: 'Einstein foi um físico' },
      { role: 'user', content: 'quando ele nasceu' },
      { role: 'assistant', content: 'Em mil oitocentos e setenta e nove' },
    ];
    const summary = buildContextSummary(history);
    const linhas = summary.split('\n');
    expect(linhas).toHaveLength(2);
  });
});
