
// Audio Constants
const NOTE_FREQS: Record<string, number> = {
  'C2': 65.41, 'D2': 73.42, 'Eb2': 77.78, 'E2': 82.41, 'F2': 87.31, 'G2': 98.00, 'A2': 110.00, 'Bb2': 116.54, 'B2': 123.47,
  'C3': 130.81, 'D3': 146.83, 'Eb3': 155.56, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00, 'A3': 220.00, 'Bb3': 233.08, 'B3': 246.94,
  'C4': 261.63, 'D4': 293.66, 'Eb4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'Ab4': 415.30, 'A4': 440.00, 'Bb4': 466.16, 'B4': 493.88,
  'C5': 523.25, 'D5': 587.33, 'Eb5': 622.25, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00,
  'C6': 1046.50
};

type SongPattern = { note: string | null; len: number }[];

const MENU_THEME: SongPattern = [
  { note: 'C3', len: 4 }, { note: 'Eb3', len: 4 }, { note: 'G3', len: 4 }, { note: 'Bb3', len: 4 },
  { note: 'C4', len: 4 }, { note: 'Bb3', len: 4 }, { note: 'G3', len: 4 }, { note: 'Eb3', len: 4 },
  { note: 'F3', len: 8 }, { note: 'Ab3', len: 8 }, { note: 'G3', len: 16 },
];

const BATTLE_THEME: SongPattern = [
  // Bass drive
  { note: 'C2', len: 2 }, { note: 'C2', len: 2 }, { note: 'Eb2', len: 2 }, { note: 'C2', len: 2 },
  { note: 'F2', len: 2 }, { note: 'C2', len: 2 }, { note: 'G2', len: 2 }, { note: 'Bb2', len: 2 },
  // Melody
  { note: 'C4', len: 2 }, { note: 'C4', len: 2 }, { note: 'Eb4', len: 2 }, { note: 'C4', len: 2 },
  { note: 'F4', len: 2 }, { note: 'G4', len: 2 }, { note: 'C5', len: 4 },
];

const BOSS_THEME: SongPattern = [
  { note: 'C2', len: 1 }, { note: 'C3', len: 1 }, { note: 'F#4', len: 2 }, 
  { note: 'C2', len: 1 }, { note: 'C3', len: 1 }, { note: 'F4', len: 2 },
  { note: 'C2', len: 1 }, { note: 'C3', len: 1 }, { note: 'E4', len: 2 },
  { note: 'Eb4', len: 4 }, { note: 'D4', len: 4 }
];

export class AudioEngine {
  private static ctx: AudioContext | null = null;
  private static masterGain: GainNode | null = null;
  private static isMuted: boolean = false;
  
  // BGM State
  private static currentSong: SongPattern | null = null;
  private static noteIndex: number = 0;
  private static nextNoteTime: number = 0;
  private static timerID: number | null = null;
  private static tempo: number = 120; // BPM

  static init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.3; // Master volume
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  static playSfx(type: 'SHOOT' | 'ENEMY_SHOOT' | 'EXPLOSION_SMALL' | 'EXPLOSION_LARGE' | 'HIT' | 'UI_CLICK' | 'WARNING' | 'POWERUP') {
    if (!this.ctx || !this.masterGain || this.isMuted) return;
    this.init(); // Ensure context is running

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.masterGain);

    switch (type) {
      case 'SHOOT':
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, t);
        osc.frequency.exponentialRampToValueAtTime(110, t + 0.1);
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
        osc.start(t);
        osc.stop(t + 0.1);
        break;
        
      case 'ENEMY_SHOOT':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, t);
        osc.frequency.linearRampToValueAtTime(100, t + 0.15);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.15);
        osc.start(t);
        osc.stop(t + 0.15);
        break;

      case 'HIT':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(200, t);
        osc.frequency.linearRampToValueAtTime(50, t + 0.05);
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.05);
        osc.start(t);
        osc.stop(t + 0.05);
        break;

      case 'UI_CLICK':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, t);
        osc.frequency.exponentialRampToValueAtTime(800, t + 0.05);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.05);
        osc.start(t);
        osc.stop(t + 0.05);
        break;
      
      case 'WARNING':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, t);
        osc.frequency.setValueAtTime(880, t + 0.2);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.setValueAtTime(0.2, t + 0.2);
        gain.gain.setValueAtTime(0, t + 0.4);
        osc.start(t);
        osc.stop(t + 0.4);
        break;

      case 'EXPLOSION_SMALL':
        this.playNoise(0.1, 0.3);
        break;

      case 'EXPLOSION_LARGE':
        this.playNoise(0.4, 0.5);
        break;
    }
  }

  private static playNoise(duration: number, volume: number) {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    // Filter to make it sound like an explosion (lowpass)
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, t);
    filter.frequency.linearRampToValueAtTime(100, t + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    
    noise.start(t);
  }

  // --- Music Sequencer ---

  static playBGM(type: 'MENU' | 'BATTLE' | 'BOSS') {
    if (this.currentSong && ((type === 'MENU' && this.currentSong === MENU_THEME) || 
                             (type === 'BATTLE' && this.currentSong === BATTLE_THEME) ||
                             (type === 'BOSS' && this.currentSong === BOSS_THEME))) {
        return; // Already playing this track
    }

    this.stopBGM();
    this.init();
    
    switch(type) {
        case 'MENU': this.currentSong = MENU_THEME; this.tempo = 100; break;
        case 'BATTLE': this.currentSong = BATTLE_THEME; this.tempo = 140; break;
        case 'BOSS': this.currentSong = BOSS_THEME; this.tempo = 160; break;
    }

    this.noteIndex = 0;
    if (this.ctx) this.nextNoteTime = this.ctx.currentTime;
    this.scheduleNextNote();
  }

  static stopBGM() {
      if (this.timerID !== null) {
          window.clearTimeout(this.timerID);
          this.timerID = null;
      }
      this.currentSong = null;
  }

  private static scheduleNextNote() {
      if (!this.currentSong || !this.ctx || !this.masterGain) return;

      const secondsPerBeat = 60.0 / this.tempo;
      // Lookahead: schedule notes for the next 0.1s
      while (this.nextNoteTime < this.ctx.currentTime + 0.1) {
          this.playNote(this.currentSong[this.noteIndex]);
          
          // Advance
          const beatLen = this.currentSong[this.noteIndex].len / 4; // 4 = quarter note
          this.nextNoteTime += beatLen * secondsPerBeat;
          
          this.noteIndex++;
          if (this.noteIndex >= this.currentSong.length) {
              this.noteIndex = 0; // Loop
          }
      }

      this.timerID = window.setTimeout(() => this.scheduleNextNote(), 25);
  }

  private static playNote(item: { note: string | null; len: number }) {
      if (!this.ctx || !this.masterGain || !item.note) return;
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'square'; // Chiptune style
      osc.frequency.value = NOTE_FREQS[item.note];
      
      // Envelope
      const t = this.nextNoteTime;
      const duration = (item.len / 4) * (60.0 / this.tempo);
      
      gain.gain.setValueAtTime(0.05, t); // BGM lower volume than SFX
      gain.gain.exponentialRampToValueAtTime(0.01, t + duration - 0.05);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start(t);
      osc.stop(t + duration);
  }
}
