'use strict';

const fs = require('fs');
const path = require('path');

const TIMEOUT_MS = 10 * 60 * 1000;
const FILE = path.join(__dirname, '..', 'historico.json');

let store = loadStore();

function loadStore() {
  try {
    const raw = fs.readFileSync(FILE, 'utf8');
    const data = JSON.parse(raw);
    return new Map(Object.entries(data));
  } catch {
    return new Map();
  }
}

function saveStore() {
  // remove entradas com histórico vazio antes de salvar
  for (const [userId, entry] of store) {
    if (!entry.history || entry.history.length === 0) {
      store.delete(userId);
    }
  }
  const data = Object.fromEntries(store);
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), 'utf8');
}

function getHistory(userId) {
  const entry = store.get(userId);
  if (!entry) return [];

  const inativo = Date.now() - entry.lastActivity;
  if (inativo > TIMEOUT_MS) {
    store.delete(userId);
    saveStore();
    return [];
  }

  // filtra mensagens com mais de 10 minutos
  const cutoff = Date.now() - TIMEOUT_MS;
  return entry.history.filter((m) => m.timestamp >= cutoff);
}

function addToHistory(userId, role, content) {
  const history = getHistory(userId);
  history.push({ role, content, timestamp: Date.now() });
  store.set(userId, { history, lastActivity: Date.now() });
  saveStore();
}

function clearSession(userId) {
  store.delete(userId);
  saveStore();
}

module.exports = { getHistory, addToHistory, clearSession };
