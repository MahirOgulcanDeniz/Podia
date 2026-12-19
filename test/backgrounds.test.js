const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { saveBackground, migrateEmbeddedBackgrounds } = require('../backgrounds');

function tempDir(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'isimlik-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    return dir;
}

test('resim dosyaya yazılır, aynı resim tek dosya olur', (t) => {
    const dir = tempDir(t);
    const url = saveBackground(dir, 'image/png', Buffer.from('resim'));
    assert.match(url, /^\/backgrounds\/[0-9a-f]+\.png$/);
    assert.strictEqual(fs.readFileSync(path.join(dir, url), 'utf8'), 'resim');
    assert.strictEqual(saveBackground(dir, 'image/png', Buffer.from('resim')), url);
    assert.strictEqual(fs.readdirSync(path.join(dir, 'backgrounds')).length, 1);
});

test('resim olmayan dosya reddedilir', (t) => {
    assert.throws(() => saveBackground(tempDir(t), 'text/html', Buffer.from('x')));
});

test('eski gömülü arka planlar dosyaya taşınır, diğerleri değişmez', (t) => {
    const dir = tempDir(t);
    const state = { configs: {
        podium: { bgImage: 'data:image/jpeg;base64,' + Buffer.from('eski').toString('base64') },
        head1: { bgImage: '' }, head2: { bgImage: '/backgrounds/a.png' }
    } };
    assert.strictEqual(migrateEmbeddedBackgrounds(dir, state), true);
    assert.strictEqual(fs.readFileSync(path.join(dir, state.configs.podium.bgImage), 'utf8'), 'eski');
    assert.strictEqual(state.configs.head1.bgImage, '');
    assert.strictEqual(state.configs.head2.bgImage, '/backgrounds/a.png');
    assert.strictEqual(migrateEmbeddedBackgrounds(dir, state), false);
    assert.strictEqual(migrateEmbeddedBackgrounds(dir, null), false);
});
