import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import {createStore} from './store.js';
import {seed} from './seed.js';
import {createApp} from './app.js';
const mongo=Boolean(process.env.MONGO_URI);
if(mongo&&(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32||process.env.JWT_SECRET.startsWith('replace-with-')))throw Error('Set JWT_SECRET to a random secret of at least 32 characters when using MongoDB.');
if(process.env.NODE_ENV==='production'&&(!mongo||process.env.COOKIE_SECURE!=='true'))throw Error('Production requires MONGO_URI and COOKIE_SECURE=true behind HTTPS.');
const store=await createStore();
if(mongo&&!(await store.all('users')).length){await store.close();throw Error('Database is empty. Run npm run seed to initialize it explicitly.');}
if(!mongo)await seed(store);
const app=createApp(store);app.use(express.static(path.resolve('dist')));app.get(/.*/,(_,res)=>res.sendFile(path.resolve('dist/index.html')));
const port=Number(process.env.PORT||3000);
app.listen(port,process.env.HOST||'127.0.0.1',()=>console.log('Fresh Tray: http://localhost:'+port));
