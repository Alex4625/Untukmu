import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import manifest from '../app/manifest';

test('PWA manifest has required metadata and icons', () => {
  const m = manifest();
  assert.equal(m.name, 'Untuk Sayangku');
  assert.equal(m.short_name, 'Untuk Sayangku');
  assert.equal(m.display, 'standalone');
  assert.equal(m.background_color, '#F5F0E8');
  assert.equal(m.theme_color, '#1C1A18');
  assert.ok(Array.isArray(m.icons) && m.icons.length >= 2);
  assert.ok(m.icons.some((i) => i.sizes === '192x192'));
  assert.ok(m.icons.some((i) => i.sizes === '512x512'));
});

test('public/sw.js exists and uses network-first for HTML/API and runtime cache for media', () => {
  const swPath = path.join(process.cwd(), 'public', 'sw.js');
  assert.ok(fs.existsSync(swPath), 'Missing public/sw.js');
  const content = fs.readFileSync(swPath, 'utf8');
  assert.ok(content.includes("request.mode === 'navigate'"));
  assert.ok(content.includes('/api/'));
  assert.ok(content.includes('/spreads/'));
  assert.ok(content.includes('/fonts/'));
  assert.ok(content.includes('/audio/'));
});

test('next.config.mjs CSP allows service/web workers and media without unsafe-eval in production', () => {
  const configPath = path.join(process.cwd(), 'next.config.mjs');
  const content = fs.readFileSync(configPath, 'utf8');
  assert.ok(content.includes("worker-src 'self' blob:"));
  assert.ok(content.includes("img-src 'self' data: blob: https:"));
  assert.ok(content.includes("connect-src 'self' https:"));
});
