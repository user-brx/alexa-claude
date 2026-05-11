'use strict';

const STOPWORDS = new Set([
  'a', 'o', 'as', 'os', 'e', 'é', 'de', 'do', 'da', 'dos', 'das',
  'um', 'uma', 'uns', 'umas', 'em', 'no', 'na', 'nos', 'nas',
  'para', 'pra', 'por', 'pelo', 'pela', 'pelos', 'pelas',
  'com', 'sem', 'que', 'qual', 'quais', 'como', 'quando', 'onde', 'porque', 'porquê', 'quê',
  'me', 'te', 'se', 'lhe', 'lhes',
  'mas', 'ou', 'nem', 'também', 'só', 'apenas',
  'foi', 'são', 'era', 'eram', 'ser', 'estar', 'está', 'estão', 'tem', 'têm', 'ter',
  'esse', 'essa', 'isso', 'este', 'esta', 'isto', 'aquele', 'aquela', 'aquilo',
  'eu', 'tu', 'ele', 'ela', 'nós', 'vós', 'eles', 'elas', 'você', 'vocês',
  'meu', 'minha', 'seu', 'sua', 'nosso', 'nossa',
  'sobre', 'até', 'então', 'já', 'aqui', 'ali', 'lá', 'agora', 'ainda',
  'fala', 'falar', 'fale', 'conta', 'contar', 'conte', 'diz', 'dizer', 'diga',
  'explica', 'explicar', 'explique', 'pergunta', 'perguntar', 'saber', 'sabe',
  'fazer', 'faz', 'feito', 'ir', 'vai', 'vou', 'foi',
  'muito', 'pouco', 'bem', 'mal', 'mais', 'menos', 'tudo', 'nada',
  'sim', 'não', 'talvez',
]);

function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ');
}

function extractKeywords(text, max = 8) {
  if (!text) return [];
  const seen = new Set();
  const words = [];
  for (const w of normalize(text).split(/\s+/)) {
    if (w.length <= 2 || STOPWORDS.has(w) || seen.has(w)) continue;
    seen.add(w);
    words.push(w);
    if (words.length >= max) break;
  }
  return words;
}

function buildContextSummary(history) {
  if (!history.length) return '';

  // agrupa em turnos [user, assistant]
  const turns = [];
  for (let i = 0; i < history.length; i += 2) {
    const q = history[i];
    const a = history[i + 1];
    if (q?.role === 'user') turns.push({ q, a });
  }

  if (!turns.length) return '';

  // seleciona: primeiro + meio + últimas 3 (sem duplicatas)
  const selected = new Map();
  const add = (idx) => { if (turns[idx]) selected.set(idx, turns[idx]); };

  add(0);                                      // primeiro
  add(Math.floor((turns.length - 1) / 2));     // meio
  const last3Start = Math.max(0, turns.length - 3);
  for (let i = last3Start; i < turns.length; i++) add(i);

  const lines = [];
  for (const { q, a } of selected.values()) {
    const qWords = extractKeywords(q.content, 6).join(' ');
    const aWords = a ? extractKeywords(a.content, 8).join(' ') : '';
    if (!qWords && !aWords) continue;
    lines.push(`- [${qWords}] → [${aWords}]`);
  }

  return lines.join('\n');
}

module.exports = { extractKeywords, buildContextSummary };
