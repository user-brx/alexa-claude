'use strict';

const c = {
  reset:   '\x1b[0m',
  bright:  '\x1b[1m',
  dim:     '\x1b[2m',
  green:   '\x1b[32m',
  cyan:    '\x1b[36m',
  yellow:  '\x1b[33m',
  red:     '\x1b[31m',
  magenta: '\x1b[35m',
  blue:    '\x1b[34m',
  white:   '\x1b[37m',
  gray:    '\x1b[90m',
  bgGreen: '\x1b[42m',
  bgRed:   '\x1b[41m',
};

function timestamp() {
  return `${c.gray}[${new Date().toLocaleTimeString('pt-BR')}]${c.reset}`;
}

function divider() {
  console.log(`${c.gray}${'─'.repeat(60)}${c.reset}`);
}

const log = {
  start(port) {
    console.log('');
    console.log(`${c.green}${c.bright}╔══════════════════════════════════════════╗${c.reset}`);
    console.log(`${c.green}${c.bright}║      ALEXA-CLAUDE SERVER  •  ONLINE      ║${c.reset}`);
    console.log(`${c.green}${c.bright}╚══════════════════════════════════════════╝${c.reset}`);
    console.log(`${c.cyan}  ▶ Porta  : ${c.white}${c.bright}${port}${c.reset}`);
    console.log(`${c.cyan}  ▶ Status : ${c.green}${c.bright}ATIVO${c.reset}`);
    console.log(`${c.cyan}  ▶ Teste  : ${c.white}http://localhost:${port}/perguntar?q=ola${c.reset}`);
    console.log('');
  },

  request(type, intent) {
    divider();
    console.log(`${timestamp()} ${c.blue}${c.bright}◆ REQUEST ALEXA${c.reset}`);
    console.log(`${c.cyan}  ╠ Tipo   : ${c.white}${type}${c.reset}`);
    if (intent) {
      console.log(`${c.cyan}  ╚ Intent : ${c.magenta}${c.bright}${intent}${c.reset}`);
    }
  },

  question(text) {
    console.log(`${timestamp()} ${c.yellow}${c.bright}? PERGUNTA${c.reset}`);
    console.log(`${c.yellow}  ╚ "${c.white}${text}${c.yellow}"${c.reset}`);
  },

  context(summary) {
    console.log(`${timestamp()} ${c.blue}◇ CONTEXTO COMPACTO${c.reset}`);
    summary.split('\n').forEach((line) => {
      console.log(`${c.dim}  ${line}${c.reset}`);
    });
  },

  thinking() {
    console.log(`${timestamp()} ${c.magenta}⟳ Consultando Claude API...${c.reset}`);
  },

  answer(text) {
    console.log(`${timestamp()} ${c.green}${c.bright}✔ RESPOSTA${c.reset}`);
    console.log(`${c.green}  ╚ "${c.white}${text}${c.green}"${c.reset}`);
  },

  timeout() {
    console.log(`${timestamp()} ${c.red}${c.bright}✖ TIMEOUT — Claude não respondeu a tempo${c.reset}`);
  },

  error(msg) {
    console.log(`${timestamp()} ${c.red}${c.bright}✖ ERRO — ${msg}${c.reset}`);
  },

  launch() {
    divider();
    console.log(`${timestamp()} ${c.cyan}${c.bright}▶ LAUNCH REQUEST — Skill aberta${c.reset}`);
  },

  session(intent) {
    console.log(`${timestamp()} ${c.gray}⏹ SESSION ENDED — ${intent}${c.reset}`);
  },

  http(method, path, status) {
    const statusColor = status < 400 ? c.green : c.red;
    console.log(`${timestamp()} ${c.dim}${method.padEnd(4)} ${path.padEnd(25)} ${statusColor}${status}${c.reset}`);
  },
};

module.exports = log;
