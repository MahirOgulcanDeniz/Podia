const { app, BrowserWindow, ipcMain } = require('electron'); // ipcMain eklendi
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const fs = require('fs');

// --- SUNUCU KURULUMU ---
const expressApp = express();
const server = http.createServer(expressApp);
const stateFile = path.join(__dirname, 'lastState.json');
let lastState = null;
let stateSaveTimer = null;

function loadLastState() {
    try {
        if (fs.existsSync(stateFile)) {
            lastState = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
        }
    } catch (err) {
        console.error('Son durum okunamadı:', err.message);
        lastState = null;
    }
}

function saveLastState(data) {
    lastState = data;
    clearTimeout(stateSaveTimer);
    stateSaveTimer = setTimeout(() => {
        fs.writeFile(stateFile, JSON.stringify(lastState), 'utf8', (err) => {
            if (err) console.error('Son durum kaydedilemedi:', err.message);
        });
    }, 200);
}

loadLastState();

// Limitleri artır
const io = socketIo(server, {
    maxHttpBufferSize: 1e8 // 100 MB
});

// Dosyaları sun
expressApp.use(express.static(__dirname));

// Socket.io Bağlantısı
io.on('connection', (socket) => {
    if (lastState) {
        socket.emit('state-load', lastState);
        socket.emit('update-display', lastState);
    }

    // Ekran Güncellemeleri
    socket.on('update-display', (data) => {
        saveLastState(data);
        io.emit('update-display', data);
    });

    // Sayaç Sinyalleri (Timer)
    socket.on('timer-update', (data) => {
        io.emit('timer-update', data); // Tüm ekranlara saati gönder
    });
});

const PORT = 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});

// --- ELECTRON PENCERE AYARLARI ---
let mainWindow;
let timerWindow; // Sayaç penceresi değişkeni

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

// Sayaç Penceresini Açma Emri Gelirse
ipcMain.on('open-timer-window', () => {
    if (timerWindow) {
        timerWindow.focus(); // Zaten açıksa öne getir
        return;
    }

    timerWindow = new BrowserWindow({
        width: 600,
        height: 500,
        title: "SAYAÇ KONTROL",
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    timerWindow.loadURL(`http://localhost:${PORT}/timer.html`);
    timerWindow.setMenuBarVisibility(false);

    timerWindow.on('closed', () => {
        timerWindow = null;
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
