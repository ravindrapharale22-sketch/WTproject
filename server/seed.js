import bcrypt from 'bcryptjs';
import {randomUUID} from 'node:crypto';
import {nutritionDefaults} from './nutrition.js';
import {indiaDate,mealSchedule} from './schedule.js';
export const today=indiaDate;
export function dateOffset(n,now=new Date()){const d=new Date(today(now)+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
export const stamp=()=>new Date().toISOString();
export const uid=()=>randomUUID();
export const seedAccounts=[
 ['admin','Meera Joshi','admin',''],
 ['student','Aarav Patil','student','7-A'],['student2','Isha Naik','student','7-A'],
 ['student3','Vivaan Kulkarni','student','7-B'],['student4','Ananya Rao','student','7-B'],
 ['parent','Anjali Patil','parent',''],['parent2','Kavita Naik','parent',''],
 ['parent3','Mahesh Kulkarni','parent',''],['parent4','Priya Rao','parent',''],
 ['teacher','Sanjay Kulkarni','teacher','7-A'],['teacher2','Neha Deshpande','teacher','7-B'],
 ['kitchen','Ravi Desai','kitchen','']
];
const menus={
 Breakfast:[
 ['Idli & sambar',['Rice','Urad dal','Toor dal','Vegetables'],[]],
 ['Vegetable poha',['Flattened rice','Peas','Onion','Peanuts'],['peanuts']],
 ['Upma & banana',['Semolina','Carrots','Peas','Banana'],['wheat']],
 ['Moong dal chilla',['Moong dal','Onion','Coriander'],[]],
 ['Ragi porridge & fruit',['Ragi','Milk','Banana'],['milk']],
 ['Vegetable dosa & chutney',['Rice','Urad dal','Coconut','Vegetables'],[]],
 ['Methi paratha & curd',['Wheat','Fenugreek','Curd'],['wheat','milk']]
 ],
 Lunch:[
 ['Vegetable pulao & moong dal',['Rice','Moong dal','Carrots','Peas'],[]],
 ['Chapati & mixed vegetable curry',['Wheat','Seasonal vegetables','Cucumber'],['wheat']],
 ['Rice, sambar & curd',['Rice','Toor dal','Carrots','Curd'],['milk']],
 ['Paneer wrap & salad',['Wheat','Paneer','Lettuce','Tomato'],['wheat','milk']],
 ['Vegetable khichdi',['Rice','Moong dal','Vegetables'],[]],
 ['Rajma rice & cucumber',['Kidney beans','Rice','Cucumber'],[]],
 ['Vegetable rice & chana',['Rice','Chickpeas','Beans'],[]]
 ],
 Dinner:[
 ['Dal, rice & beans',['Toor dal','Rice','Green beans'],[]],
 ['Roti & aloo gobi',['Wheat','Potato','Cauliflower'],['wheat']],
 ['Vegetable stew & appam',['Rice','Coconut','Mixed vegetables'],[]],
 ['Palak dal & roti',['Spinach','Lentils','Wheat'],['wheat']],
 ['Chana masala & rice',['Chickpeas','Rice','Tomato'],[]],
 ['Vegetable pulao & raita',['Rice','Vegetables','Curd'],['milk']],
 ['Moong dal & vegetable roti',['Moong dal','Vegetables','Wheat'],['wheat']]
 ]
};
// This initializer creates fictional starter records only on an empty database.
// It never overwrites or deletes existing user data.
export async function seed(s,{password=process.env.SEED_PASSWORD||'FreshTray@123',now=new Date()}={}){
 if((await s.all('users')).length)return {skipped:true};
 if(Buffer.byteLength(password)<10||Buffer.byteLength(password)>72)throw Error('SEED_PASSWORD must contain 10–72 bytes.');
 const names=['users','student_profiles','meals','feedback','complaints','nutrition_resources','notifications'];
 for(const name of names)if((await s.all(name)).length)throw Error('Database is not empty. Use a new database for the starter data.');
 const users=await Promise.all(seedAccounts.map(async([login,name,role,className])=>({id:uid(),login,name,role,className,active:true,passwordHash:await bcrypt.hash(password,12),createdAt:stamp(),provenance:'starter'})));
 await s.insertMany('users',users);
 const students=users.filter(u=>u.role==='student'),parents=users.filter(u=>u.role==='parent');
 await s.insertMany('student_profiles',students.map((u,i)=>({id:uid(),studentId:u.id,parentId:parents[i].id,allergens:[],preferences:'',updatedAt:stamp(),provenance:'starter'})));
 const weekStart=dateOffset(-7,now);
 const meals=[];
 for(let i=0;i<7;i++)for(const type of Object.keys(mealSchedule)){
  const [title,ingredients,allergens]=menus[type][i];const date=dateOffset(i-7,now);
  meals.push({id:uid(),date,type,weekStart,title,ingredients,allergens,allergensReviewed:false,description:'',status:'Served',nutrition:'',createdAt:date+'T00:00:00+05:30',provenance:'starter'});
 }
 await s.insertMany('meals',meals);
 const feedback=[];
 for(let i=0;i<meals.length;i++)for(let j=0;j<students.length;j++){
  if(i===meals.length-1&&j===0)continue; // Leave one historical meal available for a first rating.
  const m=meals[i],level=(i+j)%7;
  const ratings=level===0?{taste:2,quality:3,quantity:2,hygiene:3}:level===1?{taste:3,quality:3,quantity:3,hygiene:4}:{taste:4+(i+j)%2,quality:4,quantity:4,hygiene:5};
  feedback.push({id:uid(),studentId:students[j].id,mealId:m.id,ratings,average:Object.values(ratings).reduce((a,b)=>a+b,0)/4,comment:level===0?'Portion or taste could be improved.':level===1?'The meal was satisfactory.':'',createdAt:m.date+'T23:00:00+05:30',provenance:'starter'});
 }
 await s.insertMany('feedback',feedback);
 await s.insertMany('nutrition_resources',nutritionDefaults.map(resource=>({id:uid(),...resource,createdAt:stamp()})));
 return {skipped:false,users:users.length,students:students.length,parents:parents.length,meals:meals.length,feedback:feedback.length,start:weekStart,end:dateOffset(-1,now)};
}
