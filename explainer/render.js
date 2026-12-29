const { chromium } = require('playwright'); const fs = require('fs'); const { spawn } = require('child_process');
const OUT = process.argv[2], PAGE = process.argv[3] || 'explainer.html';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 600, height: 1000 } });
  await p.goto('file:///home/user/instaunfollowers/explainer/' + PAGE); await p.waitForFunction('window.READY', null, { timeout: 30000 });
  // effects track
  const wav = await p.evaluate(async () => {
    const s = await SOUND.renderOffline(window.scoreSound, window.DURATION, 48000, { voiceover: true });
    const n = s.inter.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
    v.setUint32(24, 48000, true); v.setUint32(28, 48000 * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s.inter[i])) * 32767, true);
    let bin = ''; const u8 = new Uint8Array(buf); for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return btoa(bin);
  });
  fs.writeFileSync(OUT + '/effects.wav', Buffer.from(wav, 'base64'));
  const D = await p.evaluate(() => window.DURATION), N = Math.round(D * 30);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT + '/video.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < N; i++) {
    const u = await p.evaluate((t) => { window.seek(t); return document.getElementById('cv').toDataURL('image/jpeg', 0.96); }, i / 30);
    const buf = Buffer.from(u.split(',')[1], 'base64');
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log('frame', i, '/', N);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); await b.close(); console.log('done');
})();
