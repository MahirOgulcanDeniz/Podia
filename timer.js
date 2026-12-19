// Tek ve ortak sayaç: süre gerçek saatten hesaplanır, tüm ekranlar ve paneller aynı sayacı görür.
const MAX_MINUTES = 999;

function formatTime(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function colorFor(sec) {
    if (sec === 0) return 'red';
    if (sec < 10 && sec % 2 === 0) return 'yellow';
    return sec <= 60 ? '#ff5252' : 'white';
}

class Timer {
    constructor(onChange, now = () => performance.now()) {
        this.onChange = onChange;
        this.now = now;
        this.visible = false;
        this.running = false;
        this.remainingMs = 0;
        this.endAt = 0;
        this.lastSent = null;
        this.interval = null;
    }

    msLeft() {
        return this.running ? Math.max(0, this.endAt - this.now()) : this.remainingMs;
    }

    snapshot() {
        if (!this.visible) return { action: 'hide', text: '00:00', color: 'white' };
        const sec = Math.ceil(this.msLeft() / 1000);
        return { action: 'show', text: formatTime(sec), color: colorFor(sec) };
    }

    tick() {
        if (this.running && this.msLeft() === 0) this.pause();
        const snap = this.snapshot();
        const key = JSON.stringify(snap);
        if (key === this.lastSent) return;
        this.lastSent = key;
        this.onChange(snap);
    }

    run() {
        clearInterval(this.interval);
        this.endAt = this.now() + this.remainingMs;
        this.running = true;
        this.visible = true;
        // Sık kontrol edilir ama yalnızca görünen değer değişince yayınlanır
        this.interval = setInterval(() => this.tick(), 100);
        this.tick();
    }

    pause() {
        this.remainingMs = this.msLeft();
        this.running = false;
        clearInterval(this.interval);
    }

    command(data) {
        switch (data?.action) {
            case 'start': {
                const minutes = Math.min(MAX_MINUTES, Math.max(0, parseInt(data.minutes, 10) || 0));
                this.running = false;
                this.remainingMs = minutes * 60000;
                this.run();
                break;
            }
            case 'continue':
                if (!this.running && this.remainingMs > 0) this.run();
                break;
            case 'stop':
                this.pause();
                this.tick();
                break;
            case 'clear':
                this.pause();
                this.remainingMs = 0;
                this.visible = false;
                this.tick();
                break;
        }
    }
}

module.exports = { Timer };
