const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
function load(file, dependencies = {}) {
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const exports = {};
  new Function('exports', 'require', code)(exports, name => {
    if (!(name in dependencies)) throw new Error(`Unexpected import ${name}`);
    return dependencies[name];
  });
  return exports;
}
const { errorMessage, withTimeout } = load('src/utils/errors.ts');
test('permission errors identify Firebase access failure', () => {
  assert.match(errorMessage({ code: 'permission-denied' }), /Firebase bloqueou/);
  assert.match(errorMessage({ code: 'firestore/unavailable' }), /internet/);
  assert.match(errorMessage(null), /inesperado/);
});
test('read timeouts finish instead of leaving a perpetual spinner', async () => {
  await assert.rejects(withTimeout(new Promise(() => {}), 10), /demorou demais/);
  assert.equal(await withTimeout(Promise.resolve(42), 100), 42);
  const failure = new Error('original failure');
  await assert.rejects(withTimeout(Promise.reject(failure)), e => e === failure);
});
test('photo survives removal of temporary device URI and stays below document limit', async () => {
  let attempts = 0;
  const { preparePhoto } = load('src/utils/photos.ts', {
    'expo-image-manipulator': { SaveFormat: { JPEG: 'jpeg' }, manipulateAsync: async () => {
      attempts++;
      return { base64: attempts === 1 ? 'A'.repeat(700001) : 'YWJj' };
    } },
  });
  assert.equal(await preparePhoto('file:///temporary.jpg'), 'data:image/jpeg;base64,YWJj');
  assert.equal(attempts, 2);
});
test('oversize photos and image processing errors do not get stored', async () => {
  const { preparePhoto } = load('src/utils/photos.ts', {
    'expo-image-manipulator': { SaveFormat: { JPEG: 'jpeg' }, manipulateAsync: async () => ({base64: 'A'.repeat(700001)}) },
  });
  await assert.rejects(preparePhoto('file:///large.jpg'), /muito grande/);
  const broken = load('src/utils/photos.ts', {
    'expo-image-manipulator': { SaveFormat: { JPEG: 'jpeg' }, manipulateAsync: async () => { throw new Error('unreadable'); } },
  });
  await assert.rejects(broken.preparePhoto('file:///missing.jpg'), /unreadable/);
});
