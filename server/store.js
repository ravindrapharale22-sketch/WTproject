import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
export const tables=['users','student_profiles','meals','feedback','complaints','nutrition_resources','notifications'];
export async function createStore({uri=process.env.MONGO_URI,file=process.env.DATA_FILE||'data/fresh-tray.json'}={}){
 if(uri){
  await mongoose.connect(uri,{serverSelectionTimeoutMS:5000});
  const db=mongoose.connection.db;
  const c=n=>db.collection(n);
  await c('users').createIndex({login:1},{unique:true});
  await c('feedback').createIndex({studentId:1,mealId:1},{unique:true});
  await c('student_profiles').createIndex({studentId:1},{unique:true});
  await c('meals').createIndex({date:1,type:1},{unique:true});
  for(const n of tables) await c(n).createIndex({id:1},{unique:true});
  return {mode:'MongoDB',all:async n=>c(n).find({}, {projection:{_id:0}}).toArray(),insert:async(n,x)=>{await c(n).insertOne({...x});return x},insertMany:async(n,items)=>{await c(n).insertMany(items.map(x=>({...x})));return items},update:async(n,id,p)=>c(n).updateOne({id},{$set:p}),remove:async(n,id)=>c(n).deleteOne({id}),close:()=>mongoose.disconnect()};
 }
 let state;
 try {state=JSON.parse(await fs.readFile(file,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;state=Object.fromEntries(tables.map(n=>[n,[]]));}
 const save=async()=>{await fs.mkdir(path.dirname(file),{recursive:true});const tmp=file+'.tmp';await fs.writeFile(tmp,JSON.stringify(state,null,2));await fs.rename(tmp,file);};
 return {mode:'Local file database',all:async n=>structuredClone(state[n]),insert:async(n,x)=>{state[n].push(structuredClone(x));await save();return x},insertMany:async(n,items)=>{const before=state[n];state[n]=[...before,...structuredClone(items)];try{await save();return items}catch(e){state[n]=before;throw e}},update:async(n,id,p)=>{const i=state[n].findIndex(x=>x.id===id);if(i<0)throw Error('Record not found');state[n][i]={...state[n][i],...p};await save();},remove:async(n,id)=>{state[n]=state[n].filter(x=>x.id!==id);await save();},close:async()=>{}};
}
