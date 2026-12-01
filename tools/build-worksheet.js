// Builds a self-contained interactive worksheet: embeds the mp3 clips as data URIs so the sheet works
// inside the platform's sandboxed frame without fetching anything.
//   node tools/build-worksheet.js worksheets/src/madd-saken.src.html worksheets/audio-madd worksheets/madd-saken.html
const fs=require('fs'),path=require('path');
const [src,dir,out]=process.argv.slice(2);
const aud={};for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.mp3')).sort())aud[f.slice(0,-4)]='data:audio/mpeg;base64,'+fs.readFileSync(path.join(dir,f)).toString('base64');
fs.writeFileSync(out,fs.readFileSync(src,'utf8').replace('/*__AUDIO__*/','window.AUD='+JSON.stringify(aud)+';'));
console.log(out,(fs.statSync(out).size/1024|0)+'KB',Object.keys(aud).length,'clips');
