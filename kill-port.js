#!/usr/bin/env node

const { execSync } = require('child_process');
const os = require('os');

const PORT = 3000;

try {
  if (os.platform() === 'win32') {
    // Windows
    const cmd = `netstat -ano | findstr :${PORT} | for /f "tokens=5" %a in ('more') do taskkill /F /PID %a 2>nul`;
    execSync(cmd, { shell: 'cmd.exe', stdio: 'inherit' });
  } else {
    // macOS e Linux
    execSync(`lsof -ti:${PORT} | xargs kill -9 2>/dev/null || true`, { stdio: 'inherit' });
  }
  console.log(`✓ Porta ${PORT} liberada`);
} catch (err) {
  console.log(`✓ Porta ${PORT} não estava em uso`);
}
