import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url),C=require('../public/core.js');
export async function update(){const path=new URL('../data/latest.json',import.meta.url);let old;try{old=JSON.parse(await fs.readFile(path,'utf8'));}catch{}const next=await C.refresh(old);await fs.writeFile(new URL('../data/latest.tmp.json',import.meta.url),JSON.stringify(next));await fs.rename(new URL('../data/latest.tmp.json',import.meta.url),path);if(!next.refreshOk)console.error('Source checks failed; prior games retained with the failed-check status.');else console.log(`Saved ${next.games.length} finals; latest ${next.games.at(-1).date}; source ${next.provider}`);return next;}
if(process.argv[1]===fileURLToPath(import.meta.url)){const result=await update();if(!result.refreshOk)process.exitCode=1;}
