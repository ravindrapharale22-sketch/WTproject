// School meal service windows, in India Standard Time.
export const mealSchedule={
 Breakfast:{start:'07:00',end:'09:00',label:'7:00 AM – 9:00 AM',opens:'9:00 AM'},
 Lunch:{start:'12:30',end:'14:30',label:'12:30 PM – 2:30 PM',opens:'2:30 PM'},
 Dinner:{start:'19:00',end:'21:00',label:'7:00 PM – 9:00 PM',opens:'9:00 PM'}
};
export function indiaDate(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const get=k=>parts.find(p=>p.type===k).value;
 return get('year')+'-'+get('month')+'-'+get('day');
}
export function ratingOpensAt(meal){
 const window=mealSchedule[meal.type];return window?new Date(meal.date+'T'+window.end+':00+05:30'):null;
}
export function ratingOpen(meal,now=new Date()){
 const at=ratingOpensAt(meal);
 return at!==null&&Number.isFinite(at.getTime())&&now.getTime()>=at.getTime();
}
