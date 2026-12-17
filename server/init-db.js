import 'dotenv/config';
import {createStore} from './store.js';
import {seed} from './seed.js';
if(!process.env.MONGO_URI)throw Error('Set MONGO_URI in .env before running npm run seed.');
const store=await createStore();
try{
 const result=await seed(store);
 if(result.skipped)console.log('Database already initialized. No existing records were changed.');
 else console.log('MongoDB initialized:',JSON.stringify(result,null,2));
}finally{await store.close();}
