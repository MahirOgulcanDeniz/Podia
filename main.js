const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const { Timer } = require('./timer');
const { saveBackground, migrateEmbeddedBackgrounds } = require('./backgrounds');
const { JsonStore } = require('./store');

// Uygulama ikinci kez açılırsa yeni kopya kapanır, açık olan pencere öne gelir
if (!app.requestSingleInstanceLock()) {
    app.quit();
    return;
}

// --- SUNUCU KURULUMU ---
const expressApp = express();
const server = http.createServer(expressApp);
const stateStore = new JsonStore(path.join(__dirname, 'lastState.json'));
const programStore = new JsonStore(path.join(__dirname, 'program.json'));

const STATE_VERSION = 2;
let lastState = stateStore.load();
if (lastState && migrateState(lastState)) stateStore.save(lastState);

let programData = programStore.load() || { days: [], activeSessionId: null };
if (!programData.days) programData.days = [];

// Eski sürümün kayıtlarını günceller, değişiklik olduysa true döner
function migrateState(state) {
    let changed = migrateEmbeddedBackgrounds(__dirname, state);
    if (!state.version) {
        // Eskiden Kalınlık ayarı çalışmıyor, isimler hep kalın görünüyordu; görünüm aynı kalsın
        Object.values(state.configs || {}).forEach(conf => { conf.weight = 'bold'; });
        state.version = STATE_VERSION;
        changed = true;
    }
    return changed;
}

// Limitleri artır
const io = socketIo(server, {
    maxHttpBufferSize: 1e8 // 100 MB
});

// Ortak sayaç
const timer = new Timer((snapshot) => io.emit('timer-update', snapshot));

// Dosyaları sun
expressApp.use(express.static(__dirname));

// Socket.io Bağlantısı
io.on('connection', (socket) => {
    if (lastState) {
        socket.emit('state-load', lastState);
        socket.emit('update-display', lastState);
    }
    socket.emit('program-load', programData);
    socket.emit('timer-update', timer.snapshot());

    // Ekran Güncellemeleri
    socket.on('update-display', (data) => {
        lastState = { ...data, version: STATE_VERSION };
        stateStore.save(lastState);
        io.emit('update-display', data);
    });

    // Sayaç komutları: start, continue, stop, clear
    socket.on('timer-command', (data) => timer.command(data));

    // Program kaydet/yükle
    socket.on('program-save', (data) => {
        programData = data;
        programStore.save(programData);
        // Gönderen panelde zaten güncel; geri göndermek o sırada yazılanı ezerdi
        socket.broadcast.emit('program-load', programData);
    });
});

const PORT = 3000;
server.on('error', (err) => {
    dialog.showErrorBox('Sunucu başlatılamadı', err.code === 'EADDRINUSE'
        ? `${PORT} portunu başka bir program kullanıyor. O programı kapatıp yeniden deneyin.`
        : err.message);
    app.quit();
});
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});

// --- ELECTRON PENCERE AYARLARI ---
let mainWindow;

app.on('ready', () => {
    // Ana Kontrol Penceresi
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        icon: path.join(__dirname, 'main.png'),
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    mainWindow.loadURL(`http://localhost:${PORT}/control.html`);
    mainWindow.setMenuBarVisibility(false);
});

// Panelden seçilen arka planı dosyaya kaydeder, adresini döndürür
ipcMain.handle('save-background', (event, mimeType, bytes) => saveBackground(__dirname, mimeType, bytes));

app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
});

app.on('will-quit', () => {
    stateStore.flush();
    programStore.flush();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
