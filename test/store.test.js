const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { JsonStore } = require('../store');

function tempFile(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'isimlik-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    return path.join(dir, 'veri.json');
}

test('flush bekleyen son kaydı hemen yazar', (t) => {
    const file = tempFile(t);
    const store = new JsonStore(file);
    store.save({ a: 1 });
    store.save({ a: 2 });
    store.flush();
    assert.deepStrictEqual(new JsonStore(file).load(), { a: 2 });
    assert.deepStrictEqual(fs.readdirSync(path.dirname(file)), ['veri.json']);
});

test('dosya yoksa veya bozuksa null döner', (t) => {
    const file = tempFile(t);
    assert.strictEqual(new JsonStore(file).load(), null);
    fs.writeFileSync(file, '{bozuk');
    assert.strictEqual(new JsonStore(file).load(), null);
});

test('bozuk dosyanın kopyası saklanır, yeni kayıt onu silmez', (t) => {
    const file = tempFile(t);
    fs.writeFileSync(file, '{bozuk');
    const store = new JsonStore(file);
    store.load();
    store.save({ a: 1 });
    store.flush();
    assert.strictEqual(fs.readFileSync(file + '.bozuk', 'utf8'), '{bozuk');
});
