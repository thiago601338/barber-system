import { spawnSync } from 'node:child_process';

const branch = 'codex/barber-hostinger-preview-20261130';
if (process.env.CONTEXT !== 'deploy-preview' || process.env.HEAD !== branch) {
  throw new Error('Este build só pode rodar no rascunho de migração do Barber.');
}

const key = process.env.BARBER_HOSTINGER_PREVIEW_PUBLIC_KEY_20261130;
if (!key || !/^eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+$/.test(key)) {
  throw new Error('A chave pública do ambiente de teste está indisponível.');
}

const claims = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString('utf8'));
if (claims.role !== 'anon' || claims.iss !== 'barber-private') {
  throw new Error('A chave pública precisa pertencer ao runtime de teste.');
}

const result = spawnSync('npm', ['run', 'build'], {
  env: {
    ...process.env,
    VITE_SUPABASE_URL: 'https://api-barber.goobusca.com.br',
    VITE_SUPABASE_PUBLISHABLE_KEY: key,
  },
  shell: process.platform === 'win32',
  stdio: 'inherit',
});

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
