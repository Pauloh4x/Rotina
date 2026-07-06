/* Storage */
const Storage = {
  P: 'lq_',
  save(k,v){ try{localStorage.setItem(this.P+k,JSON.stringify(v));}catch(e){console.error(e);} },
  load(k){ try{const d=localStorage.getItem(this.P+k);return d?JSON.parse(d):null;}catch(e){return null;} },
  remove(k){ localStorage.removeItem(this.P+k); },
  init() {
    if(!this.load('user')) this.save('user', this.defaultUser());
    if(!this.load('tasks')) this.save('tasks',[]);
    if(!this.load('habits')) this.save('habits',[]);
    if(!this.load('stats')) this.save('stats',{daily:{}});
    if(!this.load('settings')) this.save('settings',{theme:'dark',pomodoroFocus:25,pomodoroShort:5,pomodoroLong:15});
    if(!this.load('inventory')) this.save('inventory',{owned:['🧑‍💻'],equipped:{avatar:'🧑‍💻',frame:null,pet:null,sword:null,shield:null,cape:null}});
    if(!this.load('achievements')) this.save('achievements',[]);
    if(!this.load('goals')) this.save('goals',[]);
    if(!this.load('missions')) this.save('missions',[]);
    if(!this.load('journal')) this.save('journal',[]);
    if(!this.load('pomodoro')) this.save('pomodoro',{sessions:0,today:Utils.today()});
    const u=this.load('user');
    if(u&&u.lastLogin!==Utils.today()){
      const y=new Date();y.setDate(y.getDate()-1);
      if(u.lastLogin===y.toISOString().split('T')[0]) u.streak++; else u.streak=1;
      u.daysUsed++; u.lastLogin=Utils.today();
      this.save('user',u);
    }
  },
  defaultUser(){ return {name:'',avatar:'🧑‍💻',class:'estudioso',xp:0,gold:0,diamonds:0,level:1,streak:0,life:100,maxLife:100,energy:100,maxEnergy:100,title:'Iniciante',totalXP:0,totalGold:0,tasksCompleted:0,habitsCompleted:0,studyMinutes:0,readingMinutes:0,workoutsCompleted:0,missionsCompleted:0,daysUsed:1,lastLogin:Utils.today()}; },
  recordDaily(field,val){
    const s=this.load('stats')||{daily:{}};
    const t=Utils.today();
    if(!s.daily[t]) s.daily[t]={habits:0,tasks:0,xp:0,gold:0,study:0,reading:0,workouts:0,water:0,mood:0};
    s.daily[t][field]=(s.daily[t][field]||0)+val;
    this.save('stats',s);
  },
  getDaily(t){ const s=this.load('stats')||{daily:{}}; return s.daily[t]||{habits:0,tasks:0,xp:0,gold:0,study:0,reading:0,workouts:0,water:0,mood:0}; },
  backup(){const d={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(this.P))d[k]=JSON.parse(localStorage.getItem(k));}const b=new Blob([JSON.stringify(d,null,2)],{type:'application/json'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download='lifequest_backup_'+Utils.today()+'.json';a.click();URL.revokeObjectURL(u);Utils.toast('Backup exportado!','success');},
  reset(){const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(this.P))keys.push(k);}keys.forEach(k=>localStorage.removeItem(k));this.init();Utils.toast('Dados resetados','warning');}
};
