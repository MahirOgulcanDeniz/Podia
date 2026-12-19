// Arka plan resimleri dosyada tutulur; ekranlara resmin kendisi değil adresi gönderilir.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const FOLDER = 'backgrounds';
const EXTENSIONS = {
    'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
    'image/bmp': 'bmp', 'image/avif': 'avif', 'image/svg+xml': 'svg'
};

function saveBackground(rootDir, mimeType, bytes) {
    const ext = EXTENSIONS[mimeType];
    if (!ext) throw new Error('Desteklenmeyen resim türü: ' + mimeType);
    const buffer = Buffer.from(bytes);
    const name = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 24) + '.' + ext;
    const dir = path.join(rootDir, FOLDER);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name), buffer);
    return `/${FOLDER}/${name}`;
}

// Eski kayıtlarda resim, durumun içine base64 olarak gömülüydü. Dosyaya taşır, değişiklik olduysa true döner.
function migrateEmbeddedBackgrounds(rootDir, state) {
    let changed = false;
    for (const conf of Object.values(state?.configs || {})) {
        const match = /^data:([^;,]+);base64,(.+)$/s.exec(conf?.bgImage || '');
        if (!match) continue;
        try {
            conf.bgImage = saveBackground(rootDir, match[1], Buffer.from(match[2], 'base64'));
            changed = true;
        } catch (err) {
            console.error('Arka plan taşınamadı:', err.message);
        }
    }
    return changed;
}

module.exports = { saveBackground, migrateEmbeddedBackgrounds };
