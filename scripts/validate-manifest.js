import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));

assert.equal(manifest.manifest_version, 3);
assert.equal(typeof manifest.name, 'string');
assert.equal(typeof manifest.version, 'string');
assert.ok(Array.isArray(manifest.content_scripts));
assert.ok(manifest.content_scripts[0].js.includes('src/content-loader.js'));
assert.ok(manifest.permissions.includes('storage'));

console.log('manifest ok');
