/* Utils */
const Utils = {
  id() { return Date.now().toString(36) + Math.random().toString(36).substr(2,9); },
  today() { return new Date().toISOString().split('T')[0]; },
  greeting() { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; },
  formatDate(d) { return new Date(d).toLocaleDateString('pt-BR'); },
  fmtDate(d) { const dt = new Date(d); return dt.getDate()+'/'+(dt.getMonth()+1); },
  dayName(d) { return ['Dom','Seg','Ter','Qua','Qui','Sex','Sab'][d]; },
  monthName(m) { return ['Janeiro','Fevereiro','Marco','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'][m]; },
  levelFromXP(xp) { let l=1,n=100; while(xp>=n){xp-=n;l++;n=Math.floor(n*1.5);} return {level:l,currentXP:xp,neededXP:n}; },
  getTitle(l) { if(l>=50)return'Lenda';if(l>=40)return'Mestre';if(l>=30)return'Veterano';if(l>=20)return'Experiente';if(l>=15)return'Aventureiro';if(l>=10)return'Explorador';if(l>=5)return'Aprendiz';return'Iniciante'; },
  classInfo(c) { const m={estudioso:{n:'Estudioso',e:'📚',c:'#3b82f6'},guerreiro:{n:'Guerreiro',e:'⚔️',c:'#ef4444'},monge:{n:'Monge',e:'🧘',c:'#8b5cf6'},atleta:{n:'Atleta',e:'🏃',c:'#22c55e'},programador:{n:'Programador',e:'💻',c:'#06b6d4'},leitor:{n:'Leitor',e:'📖',c:'#f59e0b'}}; return m[c]||m.estudioso; },
  avatars() { return ['🧑‍💻','🧑‍🎯','🧑‍🔬','🧑‍🎨','🧑‍🚀','🧑‍⚖️','🧑‍🍳','🧑‍⚕️','👩‍🚀','👩‍🎨','👨‍🎤','👩‍🔬']; },
  habitColors() { return ['#667eea','#764ba2','#22c55e','#ef4444','#f59e0b','#06b6d4','#ec4899','#8b5cf6','#14b8a6','#f97316']; },
  habitIcons() { return ['💪','📚','🏃','💧','🛌','🧘','💾','✅','⭐','🎯','📈','🧠','🎵','🎨','🍵','📋','⏰','📱','💻','☕']; },
  moods() { return [{e:'😄',l:'Feliz',v:5},{e:'🙂',l:'Bom',v:4},{e:'😐',l:'Neutro',v:3},{e:'😢',l:'Triste',v:2},{e:'😞',l:'Muito triste',v:1}]; },
  toast(msg, type='info', dur=3000) {
    const c=document.getElementById('toast-container');
    const t=document.createElement('div');
    t.className='toast toast-'+type;
    t.textContent=msg;
    c.appendChild(t);
    setTimeout(()=>{t.style.opacity='0';setTimeout(()=>t.remove(),300);},dur);
  },
  confetti() {
    const cv=document.getElementById('confetti-canvas');
    const cx=cv.getContext('2d');
    cv.width=window.innerWidth; cv.height=window.innerHeight;
    const ps=[]; const cols=['#667eea','#764ba2','#22c55e','#f59e0b','#ef4444','#ec4899'];
    for(let i=0;i<80;i++) ps.push({x:Math.random()*cv.width,y:Math.random()*cv.height-cv.height,w:Math.random()*8+4,h:Math.random()*4+2,c:cols[Math.floor(Math.random()*cols.length)],s:Math.random()*3+2,d:(Math.random()-0.5)*2});
    let f=0;
    (function anim(){cx.clearRect(0,0,cv.width,cv.height);ps.forEach(p=>{p.y+=p.s;p.x+=p.d;cx.fillStyle=p.c;cx.fillRect(p.x,p.y,p.w,p.h);});f++;if(f<150)requestAnimationFrame(anim);else cx.clearRect(0,0,cv.width,cv.height);})();
  },
  showLevelUp(level) {
    const o=document.createElement('div');
    o.className='level-up-overlay';
    o.innerHTML='<div class="level-up-card"><h2>🌟 Level Up!</h2><div class="new-level">Nv. '+level+'</div><p>Continue evoluindo!</p></div>';
    document.body.appendChild(o);
    this.confetti();
    o.onclick=()=>o.remove();
    setTimeout(()=>o.remove(),4000);
  },
  showXPPopup(x,y,amt,type) {
    const p=document.createElement('div');
    p.className='xp-popup'+(type==='gold'?' coin-popup':'');
    p.textContent=(type==='gold'?'+'+amt+' 🪙':'+'+amt+' XP');
    p.style.left=x+'px'; p.style.top=y+'px';
    document.body.appendChild(p);
    setTimeout(()=>p.remove(),1500);
  },
  calcStreak(dates) {
    if(!dates||!dates.length)return 0;
    const s=[...new Set(dates)].sort().reverse();
    const t=this.today(); let st=0; let c=new Date(t);
    if(s[0]!==t){c.setDate(c.getDate()-1);}
    for(const d of s){if(d===c.toISOString().split('T')[0]){st++;c.setDate(c.getDate()-1);}else break;}
    return st;
  },
  debounce(fn,d=300){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),d);};}
};
