// node clips.mjs OUT.json : the recorded movements from art/men-data.js (bone turns and hip place, 30 a second) for moves.py
import fs from'fs';import vm from'vm';import{fileURLToPath}from'url';const O=fileURLToPath(new URL('../../../',import.meta.url));
const src=fs.readFileSync(O+'men.js','utf8').replace('return{make,pose','return{read,D:()=>D,make,pose');
const{Men}=vm.runInNewContext(fs.readFileSync(O+'art/men-data.js','utf8')+src+';({Men})',{atob,Math,Uint8Array,Int16Array,Object,document:{}});Men.read();const D=Men.D(),out={names:D.names,parent:D.parent};
for(const k of['run','jog','sprint','idle']){const m=D.moves[k];out[k]={n:m.n,step:m.step,q:[...m.q].map(v=>+(v/32767).toFixed(5)),h:[...m.h].map(v=>+(v/8192).toFixed(5))}}
fs.writeFileSync(process.argv[2],JSON.stringify(out));
