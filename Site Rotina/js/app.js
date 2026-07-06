/* LifeQuest App - Consolidated */
const App = {
  page: 'dashboard',
  pomoTimer: null,
  pomoRunning: false,
  pomoSec: 25*60,
  pomoMode: 'focus',
  chartInstances: {},
  calMonth: new Date().getMonth(),
  calYear: new Date().getFullYear(),

  init() {
    Storage.init();
    const user = Storage.load('user');
    if (!user || !user.name) { this.showSetup(); return; }
    this.showApp();
  },

  /* ====== SETUP ====== */
  showSetup() {
    document.getElementById('splash-screen').classList.add('hidden');
    document.getElementById('setup-screen').classList.remove('hidden');
    const c = document.getElementById('avatar-options');
    if (c) {
      c.innerHTML = Utils.avatars().slice(0,8).map((a,i)=>'<div class="avatar-option'+(i===0?' selected':'')+'" data-avatar="'+a+'">'+a+'</div>').join('');
      c.querySelectorAll('.avatar-option').forEach(el=>el.onclick=()=>{c.querySelectorAll('.avatar-option').forEach(e=>e.classList.remove('selected'));el.classList.add('selected');});
    }
    document.getElementById('btn-start').onclick = () => {
      const name = document.getElementById('setup-name').value.trim();
      if(!name){Utils.toast('Digite seu nome','warning');return;}
      const avatar = (document.querySelector('#avatar-options .avatar-option.selected')||{}).dataset?.avatar || '🧑‍💻';
      const cls = document.getElementById('setup-class').value;
      const u = Storage.defaultUser();
      u.name=name; u.avatar=avatar; u.class=cls; u.title=Utils.getTitle(1);
      Storage.save('user',u);
      this.createMissions();
      document.getElementById('setup-screen').classList.add('hidden');
      this.showApp();
    };
  },

  createMissions() {
    const ms = [
      {id:Utils.id(),type:'daily',name:'Complete 3 habitos',icon:'💪',target:3,current:0,reward:{xp:30,gold:15},done:false},
      {id:Utils.id(),type:'daily',name:'Complete 2 tarefas',icon:'☑️',target:2,current:0,reward:{xp:20,gold:10},done:false},
      {id:Utils.id(),type:'daily',name:'Estude 30 minutos',icon:'⏰',target:30,current:0,reward:{xp:25,gold:12},done:false},
      {id:Utils.id(),type:'daily',name:'Beba 6 copos de agua',icon:'💧',target:6,current:0,reward:{xp:15,gold:8},done:false},
      {id:Utils.id(),type:'weekly',name:'15 habitos na semana',icon:'🔥',target:15,current:0,reward:{xp:100,gold:50},done:false},
      {id:Utils.id(),type:'weekly',name:'10 tarefas na semana',icon:'📈',target:10,current:0,reward:{xp:80,gold:40},done:false},
      {id:Utils.id(),type:'weekly',name:'Treine 4 vezes',icon:'🏋️',target:4,current:0,reward:{xp:120,gold:60},done:false},
      {id:Utils.id(),type:'monthly',name:'50 habitos no mes',icon:'⭐',target:50,current:0,reward:{xp:300,gold:150},done:false},
      {id:Utils.id(),type:'monthly',name:'A alcance nivel 5',icon:'🏅',target:5,current:0,reward:{xp:200,gold:100},done:false}
    ];
    Storage.save('missions',ms);
  },

  /* ====== APP START ====== */
  showApp() {
    document.getElementById('splash-screen').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    const s = Storage.load('settings')||{theme:'dark'};
    document.documentElement.setAttribute('data-theme',s.theme);
    this.bindEvents();
    this.navigate('dashboard');
  },

  bindEvents() {
    document.querySelectorAll('.nav-item').forEach(i=>i.onclick=(e)=>{e.preventDefault();this.navigate(i.dataset.page);document.getElementById('sidebar').classList.remove('open');});
    document.getElementById('sidebar-toggle').onclick=()=>document.getElementById('sidebar').classList.toggle('collapsed');
    document.getElementById('mobile-menu-btn').onclick=()=>document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('btn-theme-toggle').onclick=()=>this.toggleTheme();
    document.getElementById('modal-close').onclick=()=>this.closeModal();
    document.getElementById('modal-overlay').onclick=(e)=>{if(e.target===e.currentTarget)this.closeModal();};
    document.querySelectorAll('#shop-tabs .tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('#shop-tabs .tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');this.renderShop(t.dataset.shop);});
    document.querySelectorAll('#mission-tabs .tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('#mission-tabs .tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');this.renderMissions(t.dataset.mission);});
    document.querySelectorAll('#goals-tabs .tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('#goals-tabs .tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');this.renderGoals(t.dataset.goal);});
    document.querySelectorAll('.stats-period-tabs .tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('.stats-period-tabs .tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');this.renderStats(t.dataset.period);});
    document.getElementById('btn-add-habit').onclick=()=>this.showHabitModal();
    document.getElementById('btn-add-task').onclick=()=>this.showTaskModal();
    document.getElementById('btn-add-goal').onclick=()=>this.showGoalModal();
    document.getElementById('btn-add-journal').onclick=()=>this.showJournalModal();
    document.getElementById('pomodoro-start').onclick=()=>this.pomoStart();
    document.getElementById('pomodoro-pause').onclick=()=>this.pomoPause();
    document.getElementById('pomodoro-reset').onclick=()=>this.pomoReset();
    document.getElementById('cal-prev').onclick=()=>{this.calMonth--;if(this.calMonth<0){this.calMonth=11;this.calYear--;}this.renderCalendar();};
    document.getElementById('cal-next').onclick=()=>{this.calMonth++;if(this.calMonth>11){this.calMonth=0;this.calYear++;}this.renderCalendar();};
    document.getElementById('habit-search').oninput=Utils.debounce(()=>this.renderHabits());
    document.getElementById('habit-filter-category').onchange=()=>this.renderHabits();
    document.getElementById('habit-filter-priority').onchange=()=>this.renderHabits();
    document.getElementById('task-search').oninput=Utils.debounce(()=>this.renderTasks());
    document.getElementById('task-filter-category').onchange=()=>this.renderTasks();
    document.getElementById('task-filter-status').onchange=()=>this.renderTasks();
    document.getElementById('task-sort').onchange=()=>this.renderTasks();
  },

  navigate(p) {
    this.page=p;
    document.querySelectorAll('.nav-item').forEach(i=>i.classList.toggle('active',i.dataset.page===p));
    document.querySelectorAll('.page').forEach(pg=>pg.classList.remove('active'));
    document.getElementById('page-'+p).classList.add('active');
    const titles={dashboard:'Dashboard',habits:'Hábitos',tasks:'Tarefas',character:'Personagem',shop:'Loja',achievements:'Conquistas',calendar:'Calendário',stats:'Estatísticas',missions:'Missões',goals:'Metas',pomodoro:'Pomodoro',journal:'Diário',profile:'Perfil',settings:'Configurações'};
    document.getElementById('topbar-title').textContent=titles[p]||p;
    this.renderPage();
  },

  renderPage() {
    switch(this.page){
      case 'dashboard': this.renderDashboard(); break;
      case 'habits': this.renderHabits(); break;
      case 'tasks': this.renderTasks(); break;
      case 'character': this.renderCharacter(); break;
      case 'shop': this.renderShop('avatars'); break;
      case 'achievements': this.renderAchievements(); break;
      case 'calendar': this.renderCalendar(); break;
      case 'stats': this.renderStats('7d'); break;
      case 'missions': this.renderMissions('daily'); break;
      case 'goals': this.renderGoals('daily'); break;
      case 'pomodoro': this.renderPomodoro(); break;
      case 'journal': this.renderJournal(); break;
      case 'profile': this.renderProfile(); break;
      case 'settings': this.renderSettings(); break;
    }
  },

  toggleTheme() {
    const s=Storage.load('settings')||{theme:'dark'};
    s.theme=s.theme==='dark'?'light':'dark';
    Storage.save('settings',s);
    document.documentElement.setAttribute('data-theme',s.theme);
    Utils.toast('Tema '+(s.theme==='dark'?'escuro':'claro'),'info');
  },

  /* ====== GAMIFICATION ====== */
  awardXP(amt,ev) {
    const u=Storage.load('user'); u.xp+=amt; u.totalXP+=amt;
    const li=Utils.levelFromXP(u.xp);
    if(li.level>u.level){u.level=li.level;u.title=Utils.getTitle(li.level);u.maxLife+=10;u.life=u.maxLife;u.maxEnergy+=5;u.energy=u.maxEnergy;Utils.showLevelUp(li.level);}
    u.xp=li.currentXP; Storage.save('user',u); Storage.recordDaily('xp',amt);
    if(ev) Utils.showXPPopup(ev.clientX,ev.clientY,amt,'xp');
    this.checkAchievements();
  },
  awardGold(amt,ev) {
    const u=Storage.load('user'); u.gold+=amt; u.totalGold+=amt; Storage.save('user',u); Storage.recordDaily('gold',amt);
    if(ev) Utils.showXPPopup(ev.clientX,ev.clientY,amt,'gold');
  },
  checkAchievements() {
    const u=Storage.load('user'); const ach=Storage.load('achievements')||[]; const nw=[];
    const chk=(id,cond,nm,ds,ic,rw)=>{if(cond&&!ach.find(a=>a.id===id)){const a={id,name:nm,desc:ds,icon:ic,reward:rw||{xp:50,gold:25},at:new Date().toISOString()};ach.push(a);nw.push(a);}};
    chk('t1',u.tasksCompleted>=1,'Primeira Tarefa','Complete sua primeira tarefa','✅',{xp:20,gold:10});
    chk('t10',u.tasksCompleted>=10,'10 Tarefas','Complete 10 tarefas','📋',{xp:50,gold:25});
    chk('t50',u.tasksCompleted>=50,'50 Tarefas','Complete 50 tarefas','📈',{xp:100,gold:50});
    chk('t100',u.tasksCompleted>=100,'100 Tarefas','Complete 100 tarefas','🌟',{xp:200,gold:100});
    chk('h1',u.habitsCompleted>=1,'Primeiro Habito','Complete seu primeiro habito','💪',{xp:20,gold:10});
    chk('h10',u.habitsCompleted>=10,'10 Habitos','Complete 10 habitos','🌟',{xp:50,gold:25});
    chk('h50',u.habitsCompleted>=50,'50 Habitos','Complete 50 habitos','🔥',{xp:100,gold:50});
    chk('h100',u.habitsCompleted>=100,'100 Habitos','Complete 100 habitos','👑',{xp:200,gold:100});
    chk('s3',u.streak>=3,'3 Dias','3 dias seguidos','🔥',{xp:30,gold:15});
    chk('s7',u.streak>=7,'Uma Semana','7 dias seguidos','⚡',{xp:75,gold:40});
    chk('s30',u.streak>=30,'Um Mes','30 dias seguidos','👑',{xp:300,gold:150});
    chk('lv5',u.level>=5,'Nivel 5','Alcance nivel 5','⭐',{xp:50,gold:25});
    chk('lv10',u.level>=10,'Nivel 10','Alcance nivel 10','🌟',{xp:100,gold:50});
    chk('lv20',u.level>=20,'Nivel 20','Alcance nivel 20','👑',{xp:200,gold:100});
    chk('lv50',u.level>=50,'Nivel 50','Alcance nivel 50','🌈',{xp:500,gold:250});
    chk('xp1k',u.totalXP>=1000,'1000 XP','Ganhe 1000 XP total','⚡',{xp:100,gold:50});
    chk('xp10k',u.totalXP>=10000,'10000 XP','Ganhe 10000 XP total','🌈',{xp:300,gold:150});
    chk('g500',u.totalGold>=500,'500 Ouro','Acumule 500 ouro','🪙',{xp:50,gold:100});
    chk('d7',u.daysUsed>=7,'Uma Semana','Use o app 7 dias','📅',{xp:50,gold:25});
    chk('d30',u.daysUsed>=30,'Um Mes','Use o app 30 dias','📆',{xp:150,gold:75});
    Storage.save('achievements',ach);
    nw.forEach(a=>{Utils.toast('Conquista: '+a.icon+' '+a.name+'!','success',5000);if(a.reward){this.awardXP(a.reward.xp);this.awardGold(a.reward.gold);}});
  },

  /* ====== DASHBOARD ====== */
  renderDashboard() {
    const u=Storage.load('user'); const li=Utils.levelFromXP(u.xp); const ds=Storage.getDaily(Utils.today());
    document.getElementById('greeting').textContent=Utils.greeting()+', '+u.name+'!';
    document.getElementById('greeting-sub').textContent=Utils.classInfo(u.class).e+' Nivel '+u.level+' - '+u.title;
    document.getElementById('sidebar-avatar').textContent=u.avatar;
    document.getElementById('sidebar-name').textContent=u.name;
    document.getElementById('sidebar-level').textContent='Nv.'+u.level+' | '+u.title;
    const hb=Storage.load('habits')||[]; const tk=Storage.load('tasks')||[]; const ms=(Storage.load('missions')||[]).filter(m=>m.type==='daily');
    const todayHb=hb.filter(h=>!h.activeDays||h.activeDays.includes(new Date().getDay()));
    const doneHb=todayHb.filter(h=>h.completedDates&&h.completedDates.includes(Utils.today()));
    const doneTk=tk.filter(t=>t.completed&&t.completedDate===Utils.today());
    const dayProg=todayHb.length+tk.filter(t=>t.dueDate===Utils.today()).length>0?
      Math.round(((doneHb.length+tk.filter(t=>t.completed&&t.completedDate===Utils.today()).length)/(todayHb.length+tk.filter(t=>t.dueDate===Utils.today()).length))*100):0;
    document.getElementById('dashboard-stats').innerHTML=[
      {i:'🎯',v:u.level,l:'Nivel',p:li.currentXP/li.neededXP*100},
      {i:'🌟',v:u.xp,l:'XP ('+li.currentXP+'/'+li.neededXP+')'},
      {i:'🪙',v:u.gold,l:'Ouro'},
      {i:'🔥',v:u.streak,l:'Sequencia'},
      {i:'☑️',v:doneTk.length,l:'Tarefas hoje'},
      {i:'💪',v:doneHb.length+'/'+todayHb.length,l:'Habitos'},
      {i:'🚀',v:ms.filter(m=>m.done).length+'/'+ms.length,l:'Missoes'},
      {i:'💧',v:ds.water||0,l:'Agua'},
      {i:'⏰',v:Math.round((ds.study||0)/60*10)/10+'h',l:'Estudado'},
      {i:'📖',v:Math.round((ds.reading||0)/60*10)/10+'h',l:'Leitura'},
      {i:'🏋️',v:ds.workouts||0,l:'Treinos'},
      {i:'📊',v:dayProg+'%',l:'Progresso do dia',p:dayProg}
    ].map(s=>'<div class="stat-card"><div class="stat-card-icon">'+s.i+'</div><div class="stat-card-value">'+s.v+'</div><div class="stat-card-label">'+s.l+'</div>'+(s.p!==undefined?'<div class="stat-card-progress"><div class="stat-card-progress-bar" style="width:'+s.p+'%"></div></div>':'')+'</div>').join('');
    document.getElementById('dashboard-daily').innerHTML='<h3>📅 Hoje</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:14px;">'+
      ['☑️ '+ds.tasks+' tarefas','💪 '+ds.habits+' habitos','🌟 '+ds.xp+' XP','🪙 '+ds.gold+' ouro','💧 '+ds.water+' copos','🏋️ '+ds.workouts+' treinos','⏰ '+Math.round((ds.study||0)/60*10)/10+'h estudo','📖 '+Math.round((ds.reading||0)/60*10)/10+'h leitura'].map(x=>'<div>'+x+'</div>').join('')+'</div>'+
      '<div style="margin-top:14px"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><span>Meta diaria</span><span>'+dayProg+'%</span></div><div class="progress-bar"><div class="progress-bar-fill" style="width:'+dayProg+'%"></div></div></div>';
    document.getElementById('dashboard-progress').innerHTML='<h3>🎯 Progresso</h3><div style="display:flex;flex-direction:column;gap:12px">'+
      [{l:'❤️ Vida',v:u.life,m:u.maxLife,c:'green'},{l:'⚡ Energia',v:u.energy,m:u.maxEnergy,c:'yellow'},{l:'🌟 XP',v:li.currentXP,m:li.neededXP,c:''}].map(b=>
        '<div class="char-bar"><div class="char-bar-header"><span>'+b.l+'</span><span>'+b.v+'/'+b.m+'</span></div><div class="progress-bar"><div class="progress-bar-fill '+b.c+'" style="width:'+(b.v/b.m*100)+'%"></div></div></div>'
      ).join('')+'</div>';
  },

  /* ====== HABITS ====== */
  renderHabits() {
    const srch=(document.getElementById('habit-search').value||'').toLowerCase();
    const cat=document.getElementById('habit-filter-category').value;
    const pri=document.getElementById('habit-filter-priority').value;
    let hb=(Storage.load('habits')||[]);
    if(srch) hb=hb.filter(h=>h.name.toLowerCase().includes(srch));
    if(cat!=='all') hb=hb.filter(h=>h.category===cat);
    if(pri!=='all') hb=hb.filter(h=>h.priority===pri);
    const c=document.getElementById('habits-list');
    if(!hb.length){c.innerHTML='<div class="empty-state"><div class="empty-state-icon">💪</div><h3>Nenhum habito</h3><p>Crie seu primeiro habito!</p></div>';return;}
    c.innerHTML=hb.map(h=>{
      const done=h.completedDates&&h.completedDates.includes(Utils.today());
      const streak=Utils.calcStreak(h.completedDates||[]);
      return '<div class="habit-card '+(done?'completed':'')+'"><div class="habit-icon" style="background:'+(h.color||'#667eea')+'22;color:'+(h.color||'#667eea')+'">'+h.icon+'</div><div class="habit-info"><div class="habit-name">'+h.name+'</div><div class="habit-meta"><span>'+(h.category||'Geral')+'</span><span class="habit-streak">🔥 '+streak+' dias</span><span>🌟 '+h.xp+'</span><span>🪙 '+h.coins+'</span></div></div><div class="habit-actions"><button class="habit-btn '+(done?'':'complete')+'" onclick="App.toggleHabit(\''+h.id+'\',event)">'+(done?'✖️':'✅')+'</button><button class="habit-btn" onclick="App.editHabit(\''+h.id+'\')">✏️</button><button class="habit-btn" onclick="App.delHabit(\''+h.id+'\')">🗑️</button></div></div>';
    }).join('');
  },
  toggleHabit(id,ev) {
    const hb=Storage.load('habits'); const h=hb.find(x=>x.id===id); if(!h)return;
    const t=Utils.today();
    if(h.completedDates&&h.completedDates.includes(t)){h.completedDates=h.completedDates.filter(d=>d!==t);h.totalCompletions=Math.max(0,(h.totalCompletions||1)-1);}
    else{if(!h.completedDates)h.completedDates=[];h.completedDates.push(t);h.totalCompletions=(h.totalCompletions||0)+1;this.awardXP(h.xp||10,ev);this.awardGold(h.coins||5,ev);Storage.recordDaily('habits');const u=Storage.load('user');u.habitsCompleted++;Storage.save('user',u);}
    Storage.save('habits',hb);this.renderHabits();this.checkAchievements();
  },
  showHabitModal(edit) {
    const h=edit?Storage.load('habits').find(x=>x.id===edit):null;
    const icons=Utils.habitIcons();const colors=Utils.habitColors();
    this.showModal(h?'Editar Habito':'Novo Habito',
      '<div class="form-group"><label>Nome</label><input class="input" id="m-hname" value="'+(h?h.name:'')+'" maxlength="30"></div>'+
      '<div class="form-group"><label>Icone</label><div class="emoji-options" id="m-hicons">'+icons.map(i=>'<div class="emoji-option'+(h&&h.icon===i?' selected':'')+'" data-v="'+i+'">'+i+'</div>').join('')+'</div></div>'+
      '<div class="form-group"><label>Cor</label><div class="color-options" id="m-hcolors">'+colors.map(c=>'<div class="color-option'+(h&&h.color===c?' selected':'')+'" data-v="'+c+'" style="background:'+c+'"></div>').join('')+'</div></div>'+
      '<div class="form-row"><div class="form-group"><label>Categoria</label><select class="select" id="m-hcat">'+['saude:Saúde','estudo:Estudo','exercicio:Exercicio','produtividade:Produtividade','lazer:Lazer','outros:Outros'].map(x=>{const[k,v]=x.split(':');return'<option value="'+k+'"'+(h&&h.category===k?' selected':'')+'>'+v+'</option>';}).join('')+'</select></div><div class="form-group"><label>Prioridade</label><select class="select" id="m-hpri"><option value="media"'+(!h||h.priority==='media'?' selected':'')+'>Media</option><option value="alta"'+(h&&h.priority==='alta'?' selected':'')+'>Alta</option><option value="baixa"'+(h&&h.priority==='baixa'?' selected':'')+'>Baixa</option></select></div></div>'+
      '<div class="form-row"><div class="form-group"><label>XP</label><input type="number" class="input" id="m-hxp" value="'+(h?h.xp:10)+'" min="1" max="100"></div><div class="form-group"><label>Moedas</label><input type="number" class="input" id="m-hcoins" value="'+(h?h.coins:5)+'" min="1" max="50"></div></div>',
      [{l:'Cancelar',c:'btn-secondary',f:'App.closeModal()'},{l:h?'Salvar':'Criar',c:'btn-primary',f:'App.saveHabit('+(h?"'"+h.id+"'":'null')+')'}]
    );
    document.querySelectorAll('#m-hicons .emoji-option').forEach(el=>el.onclick=()=>{document.querySelectorAll('#m-hicons .emoji-option').forEach(e=>e.classList.remove('selected'));el.classList.add('selected');});
    document.querySelectorAll('#m-hcolors .color-option').forEach(el=>el.onclick=()=>{document.querySelectorAll('#m-hcolors .color-option').forEach(e=>e.classList.remove('selected'));el.classList.add('selected');});
  },
  saveHabit(id) {
    const name=document.getElementById('m-hname').value.trim();
    if(!name){Utils.toast('Digite um nome','warning');return;}
    const icon=(document.querySelector('#m-hicons .emoji-option.selected')||{}).dataset?.v||'✅';
    const color=(document.querySelector('#m-hcolors .color-option.selected')||{}).dataset?.v||'#667eea';
    const data={name,icon,color,category:document.getElementById('m-hcat').value,priority:document.getElementById('m-hpri').value,xp:parseInt(document.getElementById('m-hxp').value)||10,coins:parseInt(document.getElementById('m-hcoins').value)||5};
    const hb=Storage.load('habits');
    if(id){const i=hb.findIndex(x=>x.id===id);if(i>=0)Object.assign(hb[i],data);}
    else{data.id=Utils.id();data.createdAt=new Date().toISOString();data.completedDates=[];data.totalCompletions=0;hb.push(data);}
    Storage.save('habits',hb);this.closeModal();this.renderHabits();Utils.toast(id?'Habito atualizado!':'Habito criado!','success');
  },
  editHabit(id){this.showHabitModal(id);},
  delHabit(id){this.showModal('Excluir','<p>Tem certeza?</p>',[{l:'Cancelar',c:'btn-secondary',f:'App.closeModal()'},{l:'Excluir',c:'btn-danger',f:'App.removeHabit("'+id+'")'}]);},
  removeHabit(id){Storage.save('habits',Storage.load('habits').filter(h=>h.id!==id));this.closeModal();this.renderHabits();},

  /* ====== TASKS ====== */
  renderTasks() {
    const srch=(document.getElementById('task-search').value||'').toLowerCase();
    const cat=document.getElementById('task-filter-category').value;
    const st=document.getElementById('task-filter-status').value;
    const srt=document.getElementById('task-sort').value;
    let tk=Storage.load('tasks')||[];
    if(srch) tk=tk.filter(t=>t.title.toLowerCase().includes(srch));
    if(cat!=='all') tk=tk.filter(t=>t.category===cat);
    if(st==='pending') tk=tk.filter(t=>!t.completed);
    else if(st==='done') tk=tk.filter(t=>t.completed);
    if(srt==='date') tk.sort((a,b)=>new Date(a.dueDate||'9999')-new Date(b.dueDate||'9999'));
    else if(srt==='priority'){const pr={alta:1,media:2,baixa:3};tk.sort((a,b)=>(pr[a.priority]||2)-(pr[b.priority]||2));}
    else tk.sort((a,b)=>a.title.localeCompare(b.title));
    const c=document.getElementById('tasks-list');
    if(!tk.length){c.innerHTML='<div class="empty-state"><div class="empty-state-icon">☑️</div><h3>Nenhuma tarefa</h3><p>Crie sua primeira tarefa!</p></div>';return;}
    c.innerHTML=tk.map(t=>{
      const overdue=!t.completed&&t.dueDate&&new Date(t.dueDate)<new Date(Utils.today());
      return '<div class="task-card '+(t.completed?'completed':'')+'"><div class="task-checkbox '+(t.completed?'checked':'')+'" onclick="App.toggleTask(\''+t.id+'\',event)">'+(t.completed?'✓':'')+'</div><div class="task-info"><div class="task-title">'+t.title+'</div>'+(t.description?'<div class="task-desc">'+t.description.slice(0,60)+'</div>':'')+'<div class="task-tags">'+(t.category?'<span class="task-tag">'+t.category+'</span>':'')+(t.priority?'<span class="task-tag priority-'+t.priority+'">'+t.priority+'</span>':'')+(t.dueDate?'<span class="task-tag'+(overdue?' priority-alta':'')+'">'+Utils.formatDate(t.dueDate)+'</span>':'')+'<span class="task-tag">🌟 '+t.xp+'</span> <span class="task-tag">🪙 '+t.coins+'</span></div></div><div class="task-actions"><button class="habit-btn" onclick="App.editTask(\''+t.id+'\')">✏️</button><button class="habit-btn" onclick="App.dupTask(\''+t.id+'\')">📋</button><button class="habit-btn" onclick="App.delTask(\''+t.id+'\')">🗑️</button></div></div>';
    }).join('');
  },
  toggleTask(id,ev) {
    const tk=Storage.load('tasks');const t=tk.find(x=>x.id===id);if(!t)return;
    if(t.completed){t.completed=false;t.completedDate=null;}
    else{t.completed=true;t.completedDate=Utils.today();this.awardXP(t.xp||15,ev);this.awardGold(t.coins||8,ev);Storage.recordDaily('tasks');const u=Storage.load('user');u.tasksCompleted++;Storage.save('user',u);}
    Storage.save('tasks',tk);this.renderTasks();this.checkAchievements();
  },
  showTaskModal(edit) {
    const t=edit?Storage.load('tasks').find(x=>x.id===edit):null;
    this.showModal(t?'Editar Tarefa':'Nova Tarefa',
      '<div class="form-group"><label>Titulo</label><input class="input" id="m-ttitle" value="'+(t?t.title:'')+'" maxlength="40"></div>'+
      '<div class="form-group"><label>Descricao</label><input class="input" id="m-tdesc" value="'+(t?(t.description||''):'' )+'" maxlength="100"></div>'+
      '<div class="form-row"><div class="form-group"><label>Categoria</label><select class="select" id="m-tcat">'+['trabalho:Trabalho','estudo:Estudo','casa:Casa','pessoal:Pessoal','outros:Outros'].map(x=>{const[k,v]=x.split(':');return'<option value="'+k+'"'+(t&&t.category===k?' selected':'')+'>'+v+'</option>';}).join('')+'</select></div><div class="form-group"><label>Prioridade</label><select class="select" id="m-tpri"><option value="media"'+(!t||t.priority==='media'?' selected':'')+'>Media</option><option value="alta"'+(t&&t.priority==='alta'?' selected':'')+'>Alta</option><option value="baixa"'+(t&&t.priority==='baixa'?' selected':'')+'>Baixa</option></select></div></div>'+
      '<div class="form-row"><div class="form-group"><label>Data</label><input type="date" class="input" id="m-tdate" value="'+(t?t.dueDate:Utils.today())+'"></div><div class="form-group"><label>Hora</label><input type="time" class="input" id="m-ttime" value="'+(t?(t.dueTime||''):'' )+'"></div></div>'+
      '<div class="form-row"><div class="form-group"><label>XP</label><input type="number" class="input" id="m-txp" value="'+(t?t.xp:15)+'" min="1" max="100"></div><div class="form-group"><label>Moedas</label><input type="number" class="input" id="m-tcoins" value="'+(t?t.coins:8)+'" min="1" max="50"></div></div>',
      [{l:'Cancelar',c:'btn-secondary',f:'App.closeModal()'},{l:t?'Salvar':'Criar',c:'btn-primary',f:'App.saveTask('+(t?"'"+t.id+"'":'null')+')'}]
    );
  },
  saveTask(id) {
    const title=document.getElementById('m-ttitle').value.trim();
    if(!title){Utils.toast('Digite um titulo','warning');return;}
    const data={title,description:document.getElementById('m-tdesc').value.trim(),category:document.getElementById('m-tcat').value,priority:document.getElementById('m-tpri').value,dueDate:document.getElementById('m-tdate').value,dueTime:document.getElementById('m-ttime').value,xp:parseInt(document.getElementById('m-txp').value)||15,coins:parseInt(document.getElementById('m-tcoins').value)||8};
    const tk=Storage.load('tasks');
    if(id){const i=tk.findIndex(x=>x.id===id);if(i>=0)Object.assign(tk[i],data);}
    else{data.id=Utils.id();data.createdAt=new Date().toISOString();data.completed=false;data.completedDate=null;tk.push(data);}
    Storage.save('tasks',tk);this.closeModal();this.renderTasks();Utils.toast(id?'Tarefa atualizada!':'Tarefa criada!','success');
  },
  editTask(id){this.showTaskModal(id);},
  dupTask(id){const tk=Storage.load('tasks');const t=tk.find(x=>x.id===id);if(!t)return;const n={...JSON.parse(JSON.stringify(t)),id:Utils.id(),completed:false,completedDate:null,title:t.title+' (cópia)'};tk.push(n);Storage.save('tasks',tk);this.renderTasks();},
  delTask(id){Storage.save('tasks',Storage.load('tasks').filter(t=>t.id!==id));this.renderTasks();},

  /* ====== CHARACTER ====== */
  renderCharacter() {
    const u=Storage.load('user');const li=Utils.levelFromXP(u.xp);const ci=Utils.classInfo(u.class);const inv=Storage.load('inventory');
    document.getElementById('char-avatar').textContent=(inv&&inv.equipped?inv.equipped.avatar:null)||u.avatar;
    document.getElementById('char-name').textContent=u.name;
    document.getElementById('char-class').textContent=ci.e+' '+ci.n;
    document.getElementById('char-title').textContent='"'+u.title+'"';
    document.getElementById('char-bars').innerHTML=[{l:'❤️ Vida',v:u.life,m:u.maxLife,c:'green'},{l:'⚡ Energia',v:u.energy,m:u.maxEnergy,c:'yellow'},{l:'🌟 XP',v:li.currentXP,m:li.neededXP,c:''}].map(b=>'<div class="char-bar"><div class="char-bar-header"><span>'+b.l+'</span><span>'+b.v+'/'+b.m+'</span></div><div class="progress-bar"><div class="progress-bar-fill '+b.c+'" style="width:'+(b.v/b.m*100)+'%"></div></div></div>').join('');
    document.getElementById('char-stats').innerHTML=[{i:'🎯',v:u.level,l:'Nivel'},{i:'🌟',v:u.totalXP.toLocaleString(),l:'XP Total'},{i:'🪙',v:u.gold.toLocaleString(),l:'Ouro'},{i:'💎',v:u.diamonds,l:'Diamantes'},{i:'🔥',v:u.streak,l:'Sequencia'},{i:'📅',v:u.daysUsed,l:'Dias'}].map(s=>'<div class="char-stat-card"><div class="stat-icon">'+s.i+'</div><div class="stat-value">'+s.v+'</div><div class="stat-label">'+s.l+'</div></div>').join('');
    const eq=[{k:'avatar',l:'Avatar',i:u.avatar},{k:'frame',l:'Moldura',i:'❓'},{k:'pet',l:'Pet',i:'❓'},{k:'sword',l:'Espada',i:'❓'},{k:'shield',l:'Escudo',i:'❓'},{k:'cape',l:'Capa',i:'❓'}];
    document.getElementById('char-equipment').innerHTML=eq.map(e=>'<div class="equip-slot"><div class="equip-slot-icon">'+e.i+'</div><div class="equip-slot-label">'+e.l+'</div></div>').join('');
  },

  /* ====== SHOP ====== */
  renderShop(cat) {
    const items={avatars:[{i:'🧑‍💻',n:'Dev',p:50},{i:'🧑‍🎯',n:'Atirador',p:50},{i:'🧑‍🔬',n:'Cientista',p:75},{i:'🧑‍🎨',n:'Artista',p:75},{i:'🧑‍🚀',n:'Explorador',p:100},{i:'🧑‍⚖️',n:'Juiz',p:100},{i:'🧑‍🍳',n:'Chef',p:80},{i:'🧑‍⚕️',n:'Medico',p:120},{i:'👩‍🚀',n:'Astronauta',p:150},{i:'👨‍🎤',n:'Cantor',p:90}],pets:[{i:'🐶',n:'Cachorro',p:100},{i:'🐱',n:'Gato',p:100},{i:'🦊',n:'Raposa',p:150},{i:'🐼',n:'Panda',p:200},{i:'🦁',n:'Leao',p:250}],swords:[{i:'⚔️',n:'Espada',p:100},{i:'🗡️',n:'Adaga',p:80},{i:'✨',n:'Magica',p:300}],shields:[{i:'🛡️',n:'Escudo',p:100}],capes:[{i:'🧣',n:'Capa',p:150},{i:'🎨',n:'Pintada',p:200},{i:'💎',n:'Brilhante',p:300}],frames:[{i:'💎',n:'Diamante',p:150},{i:'👑',n:'Coroa',p:200},{i:'⭐',n:'Estrela',p:100}],badges:[{i:'🏆',n:'Trofeu',p:180},{i:'🌟',n:'Estrela',p:100},{i:'🔥',n:'Fogo',p:120},{i:'⚡',n:'Raio',p:140}],themes:[]};
    const list=items[cat]||[];const u=Storage.load('user');const inv=Storage.load('inventory');
    document.getElementById('shop-coins').textContent='🪙 '+u.gold.toLocaleString();
    document.getElementById('shop-grid').innerHTML=list.map(item=>{
      const owned=inv&&inv.owned&&inv.owned.includes(item.i);
      const equipped=inv&&inv.equipped&&inv.equipped.avatar===item.i;
      return '<div class="shop-item '+(owned?'owned':'')+'"><div class="shop-item-icon">'+item.i+'</div><div class="shop-item-name">'+item.n+'</div>'+
        (owned?'<div class="shop-item-owned">'+(equipped?'✅ Equipado':'✔️ Possui')+'</div><button class="btn btn-sm '+(equipped?'btn-secondary':'btn-primary')+'" style="margin-top:8px;font-size:12px" onclick="App.equipItem(\''+item.i+'\')">'+(equipped?'Equipado':'Equipar')+'</button>':
        '<div class="shop-item-price">🪙 '+item.p+'</div><button class="btn btn-sm btn-primary" style="margin-top:8px;font-size:12px" onclick="App.buyItem(\''+item.i+'\','+item.p+')" '+(u.gold<item.p?'disabled':'')+'>'+(u.gold<item.p?'Sem ouro':'Comprar')+'</button>')+
        '</div>';
    }).join('');
  },
  buyItem(icon,price){const u=Storage.load('user');if(u.gold<price){Utils.toast('Ouro insuficiente!','error');return;}u.gold-=price;Storage.save('user',u);const inv=Storage.load('inventory');if(!inv.owned)inv.owned=[];inv.owned.push(icon);Storage.save('inventory',inv);Utils.toast('Item comprado!','success');this.renderShop(document.querySelector('#shop-tabs .tab.active').dataset.shop);},
  equipItem(icon){const inv=Storage.load('inventory');inv.equipped.avatar=icon;Storage.save('inventory',inv);const u=Storage.load('user');u.avatar=icon;Storage.save('user',u);Utils.toast('Item equipado!','success');this.renderShop(document.querySelector('#shop-tabs .tab.active').dataset.shop);},

  /* ====== ACHIEVEMENTS ====== */
  renderAchievements() {
    const ach=Storage.load('achievements')||[];
    const all=[{id:'t1',n:'Primeira Tarefa',d:'Complete 1 tarefa',i:'✅'},{id:'t10',n:'10 Tarefas',d:'Complete 10 tarefas',i:'📋'},{id:'t50',n:'50 Tarefas',d:'Complete 50 tarefas',i:'📈'},{id:'t100',n:'100 Tarefas',d:'Complete 100 tarefas',i:'🌟'},{id:'h1',n:'Primeiro Habito',d:'Complete 1 habito',i:'💪'},{id:'h10',n:'10 Habitos',d:'Complete 10 habitos',i:'🌟'},{id:'h50',n:'50 Habitos',d:'Complete 50 habitos',i:'🔥'},{id:'h100',n:'100 Habitos',d:'Complete 100 habitos',i:'👑'},{id:'s3',n:'3 Dias',d:'3 dias seguidos',i:'🔥'},{id:'s7',n:'Uma Semana',d:'7 dias seguidos',i:'⚡'},{id:'s30',n:'Um Mes',d:'30 dias seguidos',i:'👑'},{id:'lv5',n:'Nivel 5',d:'Alcance nivel 5',i:'⭐'},{id:'lv10',n:'Nivel 10',d:'Alcance nivel 10',i:'🌟'},{id:'lv20',n:'Nivel 20',d:'Alcance nivel 20',i:'👑'},{id:'lv50',n:'Nivel 50',d:'Alcance nivel 50',i:'🌈'},{id:'xp1k',n:'1000 XP',d:'Ganhe 1000 XP',i:'⚡'},{id:'xp10k',n:'10000 XP',d:'Ganhe 10000 XP',i:'🌈'},{id:'g500',n:'500 Ouro',d:'Acumule 500 ouro',i:'🪙'},{id:'d7',n:'Uma Semana',d:'Use 7 dias',i:'📅'},{id:'d30',n:'Um Mes',d:'Use 30 dias',i:'📆'}];
    document.getElementById('achievement-count').textContent='✔️ '+ach.length+'/'+all.length+' desbloqueadas';
    document.getElementById('achievements-grid').innerHTML=all.map(a=>{
      const u=ach.find(x=>x.id===a.id);
      return '<div class="achievement-card '+(u?'unlocked':'locked')+'"><div class="achievement-icon">'+a.i+'</div><div class="achievement-name">'+a.n+'</div><div class="achievement-desc">'+a.d+'</div>'+(u?'<div class="achievement-date">✔️ Desbloqueada</div>':'')+'</div>';
    }).join('');
  },

  /* ====== CALENDAR ====== */
  renderCalendar() {
    const months=['Janeiro','Fevereiro','Marco','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
    const days=['Dom','Seg','Ter','Qua','Qui','Sex','Sab'];
    document.getElementById('cal-month-year').textContent=months[this.calMonth]+' '+this.calYear;
    const first=new Date(this.calYear,this.calMonth,1).getDay();
    const dim=new Date(this.calYear,this.calMonth+1,0).getDate();
    const today=Utils.today();const stats=Storage.load('stats')||{daily:{}};
    let html=days.map(d=>'<div class="calendar-day-header">'+d+'</div>').join('');
    const pd=new Date(this.calYear,this.calMonth,0).getDate();
    for(let i=first-1;i>=0;i--) html+='<div class="calendar-day other-month">'+(pd-i)+'</div>';
    for(let d=1;d<=dim;d++){
      const ds=this.calYear+'-'+String(this.calMonth+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
      const isToday=ds===today;
      const dayStats=stats.daily[ds];
      let cls='calendar-day';
      if(isToday) cls+=' today';
      else if(dayStats&&(dayStats.habits>0||dayStats.tasks>0||dayStats.study>0)) cls+=dayStats.habits>=3?' productive':' partial';
      html+='<div class="'+cls+'" onclick="App.showCalDay(\''+ds+'\')">'+d+'</div>';
    }
    const rem=7-((first+dim)%7);if(rem<7)for(let i=1;i<=rem;i++)html+='<div class="calendar-day other-month">'+i+'</div>';
    document.getElementById('calendar-grid').innerHTML=html;
    document.getElementById('calendar-legend').innerHTML='<div class="calendar-legend-item"><div class="calendar-legend-dot" style="background:#22c55e"></div>Produtivo</div><div class="calendar-legend-item"><div class="calendar-legend-dot" style="background:#f59e0b"></div>Parcial</div><div class="calendar-legend-item"><div class="calendar-legend-dot" style="background:#667eea"></div>Hoje</div>';
  },
  showCalDay(ds) {
    const ds2=Storage.getDaily(ds);const hb=(Storage.load('habits')||[]).filter(h=>h.completedDates&&h.completedDates.includes(ds));const tk=(Storage.load('tasks')||[]).filter(t=>t.completedDate===ds);
    const el=document.getElementById('calendar-day-detail');el.classList.remove('hidden');
    el.innerHTML='<h3>📅 '+Utils.formatDate(ds)+'</h3><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px;margin:12px 0;font-size:13px;text-align:center">'+
      [{v:ds2.habits||0,l:'Habitos'},{v:ds2.tasks||0,l:'Tarefas'},{v:ds2.xp||0,l:'XP'},{v:ds2.gold||0,l:'Ouro'},{v:Math.round((ds2.study||0)/60*10)/10+'h',l:'Estudo'},{v:ds2.water||0,l:'Agua'}].map(x=>'<div><div style="font-size:18px;font-weight:800">'+x.v+'</div><div style="color:var(--text-secondary)">'+x.l+'</div></div>').join('')+'</div>'+
      (hb.length?'<h4 style="margin:8px 0">Habitos: </h4>'+hb.map(h=>'<span class="badge badge-success">'+h.icon+' '+h.name+'</span> ').join(''):'')+
      (tk.length?'<h4 style="margin:8px 0">Tarefas: </h4>'+tk.map(t=>'<span class="badge badge-primary">✅ '+t.title+'</span> ').join(''):'');
  },

  /* ====== STATS ====== */
  renderStats(period) {
    const days=period==='7d'?7:period==='30d'?30:365;
    const stats=Storage.load('stats')||{daily:{}};const u=Storage.load('user');
    const getSum=(f)=>{let s=0;for(let i=0;i<days;i++){const d=new Date();d.setDate(d.getDate()-i);const k=d.toISOString().split('T')[0];s+=stats.daily[k]?.[f]||0;}return s;};
    const getLabels=()=>{const l=[];for(let i=days-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);l.push(d.getDate()+'/'+(d.getMonth()+1));}return l;};
    const getData=(f)=>{const d=[];for(let i=days-1;i>=0;i--){const dt=new Date();dt.setDate(dt.getDate()-i);const k=dt.toISOString().split('T')[0];d.push(stats.daily[k]?.[f]||0);}return d;};
    document.getElementById('stats-summary').innerHTML=[{l:'Sequencia',v:'🔥 '+u.streak+' dias'},{l:'XP Total',v:'🌟 '+u.totalXP.toLocaleString()},{l:'Media semanal',v:'💪 '+Math.round(getSum('habits')/7*10)/10},{l:'Media mensal',v:'💪 '+Math.round(getSum('habits')/30*10)/10}].map(s=>'<div class="stats-summary-card"><div class="label">'+s.l+'</div><div class="value">'+s.v+'</div></div>').join('');
    // Destroy old charts
    Object.values(this.chartInstances).forEach(c=>{try{c.destroy();}catch(e){}});
    this.chartInstances={};
    const charts=[{id:'ch-habits',t:'💪 Habitos',f:'habits',c:'#667eea'},{id:'ch-tasks',t:'📋 Tarefas',f:'tasks',c:'#22c55e'},{id:'ch-xp',t:'🌟 XP',f:'xp',c:'#f59e0b'},{id:'ch-gold',t:'🪙 Ouro',f:'gold',c:'#eab308'},{id:'ch-study',t:'⏰ Estudo',f:'study',c:'#8b5cf6'},{id:'ch-water',t:'💧 Agua',f:'water',c:'#3b82f6'}];
    document.getElementById('charts-grid').innerHTML=charts.map(c=>'<div class="chart-card"><h3>'+c.t+'</h3><canvas id="'+c.id+'"></canvas></div>').join('');
    const isDark=document.documentElement.getAttribute('data-theme')==='dark';
    const gc=isDark?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.05)';
    const tc=isDark?'#8888a0':'#666680';
    charts.forEach(c=>{const ctx=document.getElementById(c.id);if(!ctx)return;try{this.chartInstances[c.id]=new Chart(ctx,{type:'line',data:{labels:getLabels(),datasets:[{data:getData(c.f),borderColor:c.c,backgroundColor:c.c+'20',fill:true,tension:0.4,pointRadius:days>30?0:3,borderWidth:2}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{grid:{color:gc},ticks:{color:tc,font:{size:10},maxTicksLimit:days>30?6:days}},y:{grid:{color:gc},ticks:{color:tc,font:{size:10}},beginAtZero:true}}}});}catch(e){console.error('Chart error:',e);}});
  },

  /* ====== MISSIONS ====== */
  renderMissions(type) {
    const ms=(Storage.load('missions')||[]).filter(m=>m.type===type);
    const c=document.getElementById('missions-list');
    if(!ms.length){c.innerHTML='<div class="empty-state"><div class="empty-state-icon">🚀</div><h3>Sem missoes</h3></div>';return;}
    c.innerHTML=ms.map(m=>'<div class="mission-card '+(m.done?'completed':'')+'"><div class="mission-icon">'+m.icon+'</div><div class="mission-info"><div class="mission-name">'+m.name+'</div><div class="mission-progress"><div class="mission-progress-bar"><div class="progress-bar"><div class="progress-bar-fill '+(m.done?'green':'')+'" style="width:'+Math.min(m.current/m.target*100,100)+'%"></div></div></div><div class="mission-progress-text">'+m.current+'/'+m.target+'</div></div></div><div class="mission-reward">'+(m.done?'✔️ Completa':'🌟 '+m.reward.xp+' | 🪙 '+m.reward.gold)+'</div></div>').join('');
  },

  /* ====== GOALS ====== */
  renderGoals(type) {
    const gs=(Storage.load('goals')||[]).filter(g=>g.type===type);
    const c=document.getElementById('goals-list');
    if(!gs.length){c.innerHTML='<div class="empty-state"><div class="empty-state-icon">🎯</div><h3>Sem metas</h3><button class="btn btn-primary" onclick="App.showGoalModal()">+ Criar Meta</button></div>';return;}
    c.innerHTML=gs.map(g=>{
      const pct=g.target>0?Math.round(g.current/g.target*100):0;
      const days=Math.max(0,Math.ceil((new Date(g.deadline)-new Date())/86400000));
      return '<div class="goal-card"><div class="goal-header"><div class="goal-name">'+g.name+'</div><div class="goal-deadline">'+Utils.formatDate(g.deadline)+'</div></div><div class="goal-progress-row"><div class="goal-progress-bar"><div class="progress-bar"><div class="progress-bar-fill '+(pct>=100?'green':pct>=50?'':'yellow')+'" style="width:'+Math.min(pct,100)+'%"></div></div></div><div class="goal-percent">'+pct+'%</div></div><div class="goal-footer"><span>'+g.current+'/'+g.target+'</span><span>'+days+' dias restantes</span></div><div class="goal-actions"><button class="btn btn-sm btn-success" onclick="App.updGoal(\''+g.id+'\')">+1</button><button class="btn btn-sm btn-danger" onclick="App.delGoal(\''+g.id+'\')">Excluir</button></div></div>';
    }).join('');
  },
  showGoalModal() {
    this.showModal('Nova Meta',
      '<div class="form-group"><label>Nome</label><input class="input" id="m-gname" placeholder="Ex: Ler 10 livros" maxlength="40"></div>'+
      '<div class="form-row"><div class="form-group"><label>Tipo</label><select class="select" id="m-gtype"><option value="daily">Diaria</option><option value="weekly">Semanal</option><option value="monthly">Mensal</option><option value="yearly">Anual</option></select></div><div class="form-group"><label>Meta</label><input type="number" class="input" id="m-gtarget" value="10" min="1"></div></div>'+
      '<div class="form-group"><label>Prazo</label><input type="date" class="input" id="m-gdeadline" value="'+Utils.today()+'"></div>',
      [{l:'Cancelar',c:'btn-secondary',f:'App.closeModal()'},{l:'Criar',c:'btn-primary',f:'App.saveGoal()'}]
    );
  },
  saveGoal(){
    const n=document.getElementById('m-gname').value.trim();if(!n){Utils.toast('Digite um nome','warning');return;}
    const gs=Storage.load('goals');gs.push({id:Utils.id(),name:n,type:document.getElementById('m-gtype').value,target:parseInt(document.getElementById('m-gtarget').value)||10,current:0,deadline:document.getElementById('m-gdeadline').value});
    Storage.save('goals',gs);this.closeModal();this.renderGoals(document.querySelector('#goals-tabs .tab.active').dataset.goal);Utils.toast('Meta criada!','success');
  },
  updGoal(id){const gs=Storage.load('goals');const g=gs.find(x=>x.id===id);if(!g)return;g.current=Math.min(g.current+1,g.target);Storage.save('goals',gs);this.renderGoals(document.querySelector('#goals-tabs .tab.active').dataset.goal);if(g.current>=g.target){Utils.toast('Meta concluida! 🎉','success');this.awardXP(50);this.awardGold(25);}},
  delGoal(id){Storage.save('goals',Storage.load('goals').filter(g=>g.id!==id));this.renderGoals(document.querySelector('#goals-tabs .tab.active').dataset.goal);},

  /* ====== POMODORO ====== */
  renderPomodoro(){const s=Storage.load('settings')||{pomodoroFocus:25};const p=Storage.load('pomodoro')||{sessions:0,today:Utils.today()};if(p.today!==Utils.today()){p.sessions=0;p.today=Utils.today();Storage.save('pomodoro',p);}document.getElementById('pomo-focus').value=s.pomodoroFocus;document.getElementById('pomo-short').value=s.pomodoroShort;document.getElementById('pomo-long').value=s.pomodoroLong;document.getElementById('sessions-count').textContent=p.sessions;this.pomoSec=s.pomodoroFocus*60;this.pomoUpdate();},
  pomoUpdate(){const m=Math.floor(this.pomoSec/60);const s=this.pomoSec%60;document.getElementById('timer-time').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');const tot=this.pomoMode==='focus'?(Storage.load('settings')||{pomodoroFocus:25}).pomodoroFocus*60:this.pomoMode==='short'?(Storage.load('settings')||{pomodoroShort:5}).pomodoroShort*60:(Storage.load('settings')||{pomodoroLong:15}).pomodoroLong*60;document.getElementById('timer-progress').style.strokeDashoffset=565.48-(((tot-this.pomoSec)/tot)*565.48);document.getElementById('timer-label').textContent=this.pomoMode==='focus'?'Foco':this.pomoMode==='short'?'Pausa curta':'Pausa longa';},
  pomoStart(){if(this.pomoRunning)return;this.pomoRunning=true;document.getElementById('pomodoro-start').disabled=true;document.getElementById('pomodoro-pause').disabled=false;this.pomoTimer=setInterval(()=>{this.pomoSec--;this.pomoUpdate();if(this.pomoSec<=0)this.pomoComplete();},1000);},
  pomoPause(){clearInterval(this.pomoTimer);this.pomoRunning=false;document.getElementById('pomodoro-start').disabled=false;document.getElementById('pomodoro-pause').disabled=true;},
  pomoReset(){clearInterval(this.pomoTimer);this.pomoRunning=false;this.pomoSec=(Storage.load('settings')||{pomodoroFocus:25}).pomodoroFocus*60;this.pomoMode='focus';this.pomoUpdate();document.getElementById('pomodoro-start').disabled=false;document.getElementById('pomodoro-pause').disabled=true;},
  pomoComplete(){
    clearInterval(this.pomoTimer);this.pomoRunning=false;
    try{const a=new(window.AudioContext||window.webkitAudioContext)();const o=a.createOscillator();const g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=800;g.gain.value=0.3;o.start();setTimeout(()=>{o.stop();a.close();},300);}catch(e){}
    if(this.pomoMode==='focus'){
      this.awardXP(20);this.awardGold(10);Storage.recordDaily('study',25);
      const p=Storage.load('pomodoro');p.sessions++;Storage.save('pomodoro',p);document.getElementById('sessions-count').textContent=p.sessions;
      const u=Storage.load('user');u.studyMinutes+=25;Storage.save('user',u);
      Utils.toast('Sessao completa! +20 XP +10 🪙','success');
      const s=Storage.load('settings');this.pomoMode=p.sessions%4===0?'long':'short';this.pomoSec=(this.pomoMode==='long'?s.pomodoroLong:s.pomodoroShort)*60;
    }else{Utils.toast('Pausa completa! Hora de focar!','info');this.pomoMode='focus';this.pomoSec=(Storage.load('settings')||{pomodoroFocus:25}).pomodoroFocus*60;}
    this.pomoUpdate();document.getElementById('pomodoro-start').disabled=false;document.getElementById('pomodoro-pause').disabled=true;
  },

  /* ====== JOURNAL ====== */
  renderJournal() {
    const entries=(Storage.load('journal')||[]).sort((a,b)=>new Date(b.date)-new Date(a.date));
    const c=document.getElementById('journal-list');
    if(!entries.length){c.innerHTML='<div class="empty-state"><div class="empty-state-icon">📝</div><h3>Nenhuma entrada</h3><p>Comece a registrar seus dias!</p></div>';return;}
    c.innerHTML=entries.map(e=>'<div class="journal-card"><div class="journal-header"><div class="journal-date">'+Utils.formatDate(e.date)+'</div><div class="journal-mood">'+(e.mood||'')+'</div></div><div class="journal-text">'+e.text+'</div>'+(e.gratitude?'<div class="journal-gratitude">💙 Gratidao: '+e.gratitude+'</div>':'')+(e.reflection?'<div class="journal-text" style="margin-top:6px;font-style:italic;color:var(--text-secondary)">💭 '+e.reflection+'</div>':'')+'<div class="journal-actions"><button class="btn btn-sm btn-danger" onclick="App.delJournal(\''+e.id+'\')">Excluir</button></div></div>').join('');
  },
  showJournalModal() {
    const moods=Utils.moods();
    this.showModal('Nova Entrada',
      '<div class="form-group"><label>Como voce se sente?</label><div class="mood-options" id="m-jmood">'+moods.map(m=>'<div class="mood-option" data-v="'+m.e+'" title="'+m.l+'">'+m.e+'</div>').join('')+'</div></div>'+
      '<div class="form-group"><label>Como foi seu dia?</label><textarea class="textarea" id="m-jtext" rows="3" placeholder="Descreva seu dia..."></textarea></div>'+
      '<div class="form-group"><label>Gratidao</label><input class="input" id="m-jgrat" placeholder="Pelo que voce e grato?" maxlength="100"></div>'+
      '<div class="form-group"><label>Reflexao</label><textarea class="textarea" id="m-jrefl" rows="2" placeholder="Algum pensamento..."></textarea></div>',
      [{l:'Cancelar',c:'btn-secondary',f:'App.closeModal()'},{l:'Salvar',c:'btn-primary',f:'App.saveJournal()'}]
    );
    document.querySelectorAll('#m-jmood .mood-option').forEach(el=>el.onclick=()=>{document.querySelectorAll('#m-jmood .mood-option').forEach(e=>e.classList.remove('selected'));el.classList.add('selected');});
  },
  saveJournal(){
    const text=document.getElementById('m-jtext').value.trim();if(!text){Utils.toast('Escreva sobre seu dia','warning');return;}
    const mood=(document.querySelector('#m-jmood .mood-option.selected')||{}).dataset?.v||'';
    const js=Storage.load('journal');js.push({id:Utils.id(),date:new Date().toISOString(),mood,text,gratitude:document.getElementById('m-jgrat').value.trim(),reflection:document.getElementById('m-jrefl').value.trim()});
    Storage.save('journal',js);this.closeModal();this.renderJournal();Utils.toast('Entrada salva!','success');
  },
  delJournal(id){Storage.save('journal',Storage.load('journal').filter(e=>e.id!==id));this.renderJournal();},

  /* ====== PROFILE ====== */
  renderProfile() {
    const u=Storage.load('user');const ach=Storage.load('achievements')||[];
    document.getElementById('profile-header').innerHTML='<div class="profile-avatar">'+u.avatar+'</div><div class="profile-name">'+u.name+'</div><div class="profile-level">Nivel '+u.level+' - '+u.title+' | '+Utils.classInfo(u.class).e+' '+Utils.classInfo(u.class).n+'</div>';
    document.getElementById('profile-stats').innerHTML=[{i:'📅',v:u.daysUsed,l:'Dias usando'},{i:'🌟',v:u.totalXP.toLocaleString(),l:'XP Total'},{i:'🪙',v:u.totalGold.toLocaleString(),l:'Ouro Total'},{i:'⏰',v:Math.round(u.studyMinutes/60*10)/10+'h',l:'Estudado'},{i:'🏋️',v:u.workoutsCompleted,l:'Treinos'},{i:'☑️',v:u.tasksCompleted,l:'Tarefas'},{i:'💪',v:u.habitsCompleted,l:'Habitos'},{i:'🔥',v:u.streak,l:'Sequencia'},{i:'🚀',v:u.missionsCompleted,l:'Missoes'}].map(s=>'<div class="profile-stat"><div class="stat-icon">'+s.i+'</div><div class="stat-value">'+s.v+'</div><div class="stat-label">'+s.l+'</div></div>').join('');
    document.getElementById('profile-achievements').innerHTML='<h3>📈 Conquistas Recentes</h3><div style="display:flex;gap:6px;flex-wrap:wrap">'+ach.slice(-10).reverse().map(a=>'<span class="badge badge-primary">'+a.icon+' '+a.name+'</span>').join('')+'</div>';
  },

  /* ====== SETTINGS ====== */
  renderSettings() {
    const s=Storage.load('settings')||{theme:'dark'};
    const u=Storage.load('user');
    document.getElementById('settings-list').innerHTML=[
      '<div class="setting-group"><h3>✨ Aparencia</h3><div class="setting-item"><div><div class="setting-label">Modo Escuro</div><div class="setting-desc">Alternar tema claro/escuro</div></div><div class="toggle '+(s.theme==='dark'?'active':'')+'" onclick="App.toggleTheme()"></div></div></div>',
      '<div class="setting-group"><h3>📝 Perfil</h3><div class="setting-item"><div><div class="setting-label">Nome</div><div class="setting-desc">'+u.name+'</div></div><button class="btn btn-secondary" onclick="App.editName()">Editar</button></div><div class="setting-item"><div><div class="setting-label">Avatar e Classe</div><div class="setting-desc">'+u.avatar+' '+Utils.classInfo(u.class).n+'</div></div><button class="btn btn-secondary" onclick="App.editProfile()">Editar</button></div></div>',
      '<div class="setting-group"><h3>💾 Dados</h3><div class="setting-item"><div><div class="setting-label">Backup</div><div class="setting-desc">Exportar seus dados</div></div><button class="btn btn-secondary" onclick="Storage.backup()">Exportar</button></div><div class="setting-item"><div><div class="setting-label">Resetar</div><div class="setting-desc" style="color:#ef4444">Apagar todos os dados</div></div><button class="btn btn-danger" onclick="App.confirmReset()">Resetar</button></div></div>'
    ].join('');
  },
  editName(){
    const u=Storage.load('user');
    this.showModal('Alterar Nome','<div class="form-group"><label>Seu nome</label><input class="input" id="m-sname" value="'+u.name+'" maxlength="20"></div>',
      [{l:'Cancelar',c:'btn-secondary',f:'App.closeModal()'},{l:'Salvar',c:'btn-primary',f:'App.saveName()'}]);
  },
  saveName(){const n=document.getElementById('m-sname').value.trim();if(!n){Utils.toast('Digite um nome','warning');return;}const u=Storage.load('user');u.name=n;Storage.save('user',u);this.closeModal();this.renderSettings();this.renderDashboard();Utils.toast('Nome atualizado!','success');},
  editProfile(){
    const u=Storage.load('user');const avs=Utils.avatars();const cls=['estudioso','guerreiro','monge','atleta','programador','leitor'];
    var clsOpts=cls.map(function(c){var ci=Utils.classInfo(c);return '<option value="'+c+'"'+(c===u.class?' selected':'')+'>'+ci.e+' '+ci.n+'</option>';}).join('');
    this.showModal('Editar Perfil',
      '<div class="form-group"><label>Avatar</label><div class="avatar-options" id="m-sav">'+avs.map(a=>'<div class="avatar-option'+(a===u.avatar?' selected':'')+'" data-v="'+a+'">'+a+'</div>').join('')+'</div></div>'+
      '<div class="form-group"><label>Classe</label><select class="select" id="m-scls">'+clsOpts+'</select></div>',
      [{l:'Cancelar',c:'btn-secondary',f:'App.closeModal()'},{l:'Salvar',c:'btn-primary',f:'App.saveProfile()'}]);
    document.querySelectorAll('#m-sav .avatar-option').forEach(el=>el.onclick=()=>{document.querySelectorAll('#m-sav .avatar-option').forEach(e=>e.classList.remove('selected'));el.classList.add('selected');});
  },
  saveProfile(){const av=(document.querySelector('#m-sav .avatar-option.selected')||{}).dataset?.v;const cls=document.getElementById('m-scls').value;const u=Storage.load('user');if(av)u.avatar=av;u.class=cls;Storage.save('user',u);this.closeModal();this.renderSettings();this.renderDashboard();Utils.toast('Perfil atualizado!','success');},
  confirmReset(){this.showModal('Resetar Dados','<p style="color:#ef4444;font-weight:600">⚠️ Esta acao e irreversivel!</p><p>Digite RESETAR para confirmar:</p><input class="input" id="m-rst" placeholder="RESETAR">',[{l:'Cancelar',c:'btn-secondary',f:'App.closeModal()'},{l:'Resetar',c:'btn-danger',f:'App.doReset()'}]);},
  doReset(){if(document.getElementById('m-rst').value!=='RESETAR'){Utils.toast('Digite RESETAR','warning');return;}Storage.reset();location.reload();},

  /* ====== MODAL ====== */
  showModal(title,body,buttons) {
    document.getElementById('modal-title').textContent=title;
    document.getElementById('modal-body').innerHTML=body;
    document.getElementById('modal-footer').innerHTML=buttons.map(b=>'<button class="btn '+b.c+'" onclick="'+b.f+'">'+b.l+'</button>').join('');
    document.getElementById('modal-overlay').classList.remove('hidden');
  },
  closeModal() { document.getElementById('modal-overlay').classList.add('hidden'); }
};

document.addEventListener('DOMContentLoaded', ()=>App.init());
