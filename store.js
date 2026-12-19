// JSON dosyasına gecikmeli ve güvenli kayıt: önce geçici dosyaya yazar, sonra asıl dosyanın yerine koyar.
// Böylece kayıt yarıda kesilirse eski dosya bozulmaz.
const fs = require('fs');

class JsonStore {
    constructor(file) {
        this.file = file;
        this.pending = undefined;
        this.saveTimer = null;
    }

    load() {
        try {
            if (fs.existsSync(this.file)) return JSON.parse(fs.readFileSync(this.file, 'utf8'));
        } catch (err) {
            console.error(`Okunamadı (${this.file}):`, err.message);
            this.keepDamagedCopy();
        }
        return null;
    }

    // Sonraki kayıt bozuk dosyanın üzerine yazacağı için elle kurtarılabilsin diye kopyası saklanır
    keepDamagedCopy() {
        try {
            fs.copyFileSync(this.file, this.file + '.bozuk');
        } catch (err) {
            console.error('Bozuk dosya kopyalanamadı:', err.message);
        }
    }

    save(data) {
        this.pending = data;
        clearTimeout(this.saveTimer);
        this.saveTimer = setTimeout(() => this.flush(), 200);
    }

    // Bekleyen kaydı hemen yazar; uygulama kapanırken de çağrılır
    flush() {
        clearTimeout(this.saveTimer);
        if (this.pending === undefined) return;
        try {
            fs.writeFileSync(this.file + '.tmp', JSON.stringify(this.pending), 'utf8');
            fs.renameSync(this.file + '.tmp', this.file);
            this.pending = undefined;
        } catch (err) {
            console.error(`Kaydedilemedi (${this.file}):`, err.message);
        }
    }
}

module.exports = { JsonStore };
