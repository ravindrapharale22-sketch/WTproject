import {seed} from '../server/seed.js';
import {tables} from '../server/store.js';
import fs from 'node:fs/promises';
const data=Object.fromEntries(tables.map(n=>[n,[]]));
await seed({all:async n=>data[n],insertMany:async(n,rows)=>data[n].push(...rows)});
const snake=k=>k.replace(/[A-Z]/g,m=>'_'+m.toLowerCase());
const quote=v=>v===null?'NULL':typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='number'?String(v):"'"+(typeof v==='object'?JSON.stringify(v):v).replaceAll("'","''")+"'";
const out=['-- Optional PostgreSQL starter data (fictional). Run schema.sql first.','-- Generated at '+new Date().toISOString()+'. Regenerate with npm run export:sql.','BEGIN;'];
for(const [table,rows] of Object.entries(data))for(const row of rows){const keys=Object.keys(row);out.push('INSERT INTO '+table+' ('+keys.map(snake).join(', ')+') VALUES ('+keys.map(k=>quote(row[k])).join(', ')+');');}
out.push('COMMIT;','');
await fs.writeFile(new URL('../database/seed.sql',import.meta.url),out.join('\n'));
