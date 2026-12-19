const test = require('node:test');
const assert = require('node:assert');
const { createApp, sleep } = require('./helpers/run-app');

const options = { timeout: 60000, concurrency: true };

test('uygulama', options, async (t) => {
    await Promise.all([
        t.test('ilk kurulumda ekranlar boş durur', async (t) => {
            const app = await (await createApp(t)).open();
            const podium = await app.screen('podium.html?id=1');
            const head = await app.screen('head.html?id=1');
            assert.deepStrictEqual([await podium('container'), await head('container')], ['', '']);
        }),

        t.test('BÜYÜK ayarı Türkçe harfleri doğru çevirir', async (t) => {
            const app = await (await createApp(t)).open();
            const podium = await app.screen('podium.html?id=1');
            const head = await app.screen('head.html?id=1');
            await app.type('pName', 'ilgi ışık');
            await app.type('hN1', 'ilgi ışık');
            await app.panel(`updateDesign('transform', 'uppercase'); pushAll()`);
            await sleep(300);
            assert.deepStrictEqual([await podium('n'), await head('n')], ['İLGİ IŞIK', 'İLGİ IŞIK']);
        }),

        t.test('tek ekran gönderme diğer ekranları değiştirmez', async (t) => {
            const app = await (await createApp(t)).open();
            const first = await app.screen('head.html?id=1');
            const second = await app.screen('head.html?id=2');
            await app.type('hN1', 'Bir');
            await app.type('hN2', 'İki');
            await app.panel(`pushTarget('head1')`);
            await sleep(300);
            assert.deepStrictEqual([await first('n'), await second('n')], ['Bir', '']);
        }),

        t.test('gönderilmemiş isim bağlantı kopunca ve yeniden açınca kutuda kalır', async (t) => {
            const files = await createApp(t);
            let app = await files.open();
            await app.type('pName', 'Canlı');
            await app.panel(`pushAll()`);
            await app.type('pName', 'Taslak');
            await app.panel(`socket.disconnect(); socket.connect(); 1`);
            await sleep(500);
            assert.strictEqual(await app.panel(`pName.value`), 'Taslak');
            await app.close();
            app = await files.open();
            assert.deepStrictEqual(await app.panel(`[pName.value, liveData.pName]`), ['Taslak', 'Canlı']);
        }),

        t.test('kutulara başka bir kayda ait eski taslak gelmez', async (t) => {
            const app = await (await createApp(t)).open();
            await app.type('pName', 'Eski taslak');
            await app.panel(`applyState({ pName: 'Başka kayıt' })`);
            assert.strictEqual(await app.panel(`pName.value`), 'Başka kayıt');
        }),

        t.test('yarım kalan oturum düzenlemesi uygulama kapanınca kaybolmaz', async (t) => {
            const files = await createApp(t);
            let app = await files.open();
            await app.panel(`showProgram(); newDateInput.value = '2027-01-01'; addProgramDay(); addSession()`);
            await app.type('sessTitle', 'Yarım');
            await app.close();
            app = await files.open();
            assert.strictEqual(await app.panel(`programData.days[0].sessions[0].title`), 'Yarım');
        })
    ]);
});
