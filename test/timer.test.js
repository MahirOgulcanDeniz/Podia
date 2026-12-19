const test = require('node:test');
const assert = require('node:assert');
const { Timer } = require('../timer');

function setup(t) {
    const clock = { ms: 0 };
    const sent = [];
    const timer = new Timer((s) => sent.push(s), () => clock.ms);
    t.after(() => timer.pause());
    const advance = (ms) => { clock.ms += ms; timer.tick(); };
    return { timer, sent, advance };
}

test('süre gerçek saatten hesaplanır, geciken adımlar kaymaya yol açmaz', (t) => {
    const { timer, advance } = setup(t);
    timer.command({ action: 'start', minutes: '10' });
    assert.strictEqual(timer.snapshot().text, '10:00');
    advance(65000);
    assert.strictEqual(timer.snapshot().text, '08:55');
});

test('durdur ve devam et kalan süreyi korur', (t) => {
    const { timer, advance } = setup(t);
    timer.command({ action: 'start', minutes: 2 });
    advance(30000);
    timer.command({ action: 'stop' });
    advance(60000);
    assert.deepStrictEqual(timer.snapshot(), { action: 'show', text: '01:30', color: 'white' });
    timer.command({ action: 'continue' });
    advance(40000);
    assert.deepStrictEqual(timer.snapshot(), { action: 'show', text: '00:50', color: '#ff5252' });
});

test('süre bitince kırmızı 00:00 ekranda kalır', (t) => {
    const { timer, sent, advance } = setup(t);
    timer.command({ action: 'start', minutes: 1 });
    advance(90000);
    assert.deepStrictEqual(sent.at(-1), { action: 'show', text: '00:00', color: 'red' });
    assert.strictEqual(timer.running, false);
});

test('temizle sayacı gizler, devam et yeniden başlatmaz', (t) => {
    const { timer, sent } = setup(t);
    timer.command({ action: 'start', minutes: 1 });
    timer.command({ action: 'clear' });
    assert.strictEqual(sent.at(-1).action, 'hide');
    timer.command({ action: 'continue' });
    assert.strictEqual(timer.running, false);
});

test('yalnızca görünen değer değişince yayın yapılır', (t) => {
    const { timer, sent, advance } = setup(t);
    timer.command({ action: 'start', minutes: 1 });
    advance(100);
    advance(100);
    assert.strictEqual(sent.length, 1);
});

test('bozuk komut sunucuyu çökertmez', (t) => {
    const { timer } = setup(t);
    timer.command(null);
    timer.command({ action: 'yok' });
    timer.command({ action: 'start', minutes: 'abc' });
    assert.strictEqual(timer.snapshot().text, '00:00');
});
