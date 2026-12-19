// Uygulamayı geçici bir kopyada, ayrı portta açar ve paneli uzaktan kullanır.
// Böylece testler açık olan uygulamaya ve gerçek kayıtlara dokunmaz.
const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function freePort() {
    return new Promise((resolve) => {
        const server = net.createServer().listen(0, () => {
            const { port } = server.address();
            server.close(() => resolve(port));
        });
    });
}

async function waitFor(check, what) {
    for (let i = 0; i < 150; i++) {
        const value = await check();
        if (value) return value;
        await sleep(100);
    }
    throw new Error('Zaman aşımı: ' + what);
}

async function createApp(t) {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'isimlik-app-'));
    const dir = path.join(base, 'app');
    fs.mkdirSync(dir);
    for (const file of fs.readdirSync(ROOT)) {
        if (/\.(js|html|png)$/.test(file) || file === 'package.json') fs.copyFileSync(path.join(ROOT, file), path.join(dir, file));
    }
    const port = await freePort();
    const main = path.join(dir, 'main.js');
    const source = fs.readFileSync(main, 'utf8').replace('const PORT = 3000;', `const PORT = ${port};`);
    fs.writeFileSync(main, `module.paths.push(${JSON.stringify(path.join(ROOT, 'node_modules'))});\n${source}`);

    let child;
    t.after(async () => {
        if (child && child.exitCode === null) {
            const exited = new Promise((resolve) => child.once('exit', resolve));
            child.kill();
            await exited;
        }
        fs.rmSync(base, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
    });

    async function open() {
        const debugPort = await freePort();
        child = spawn(require('electron'), [dir, `--remote-debugging-port=${debugPort}`, `--user-data-dir=${path.join(base, 'profile')}`], {
            stdio: 'ignore'
        });
        const target = await waitFor(async () => {
            try {
                const pages = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json();
                return pages.find((page) => page.url.includes('control.html'));
            } catch { return null; }
        }, 'panel açılmadı');
        const ws = new WebSocket(target.webSocketDebuggerUrl);
        await new Promise((resolve) => { ws.onopen = resolve; });
        const waiting = new Map();
        let lastId = 0;
        ws.onmessage = (message) => {
            const data = JSON.parse(message.data);
            waiting.get(data.id)?.(data.result);
            waiting.delete(data.id);
        };
        // Verilen kodu panelde çalıştırır
        async function panel(expression) {
            const result = await new Promise((resolve) => {
                waiting.set(++lastId, resolve);
                ws.send(JSON.stringify({ id: lastId, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
            });
            if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description);
            return result.result.value;
        }
        await waitFor(() => panel(`document.readyState === 'complete' && typeof socket !== 'undefined' && socket.connected`), 'panel bağlanmadı');
        await sleep(200);

        return {
            panel,
            type: (id, text) => panel(`(() => { const e = document.getElementById('${id}'); e.value = ${JSON.stringify(text)}; e.dispatchEvent(new Event('input', { bubbles: true })); })()`),
            // Ekran sayfasını açar, içindeki yazıyı okuyan bir fonksiyon döndürür
            async screen(url) {
                await panel(`new Promise(r => { const f = document.createElement('iframe'); f.id = '${url}'; f.src = '/${url}'; f.onload = () => setTimeout(r, 400); document.body.appendChild(f); })`);
                return (id) => panel(`document.getElementById('${url}').contentDocument.getElementById('${id}').innerText.trim()`);
            },
            async close() {
                const exited = new Promise((resolve) => child.once('exit', resolve));
                await panel('setTimeout(() => window.close(), 50); 1');
                await exited;
            }
        };
    }
    return { dir, open };
}

module.exports = { createApp, waitFor, sleep };
