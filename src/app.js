const $=id=>document.getElementById(id),icon=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons(),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let p=JSON.parse(localStorage.study||'null')||{name:'Guest',coins:10,mins:[25,5,15],tasks:[],log:[],items:[''],theme:0,id:crypto.randomUUID()},room=location.hash.slice(1),t=p.timer||{m:0,left:p.mins[0]*60},people=[],offset=0,rev=0,busy=false,timeout
function save(){if(!room)p.timer=t;localStorage.study=JSON.stringify(p)}
function notice(s){toast.textContent=s;clearTimeout(timeout);timeout=setTimeout(()=>toast.textContent='',3000)}
function show(title,body){box.innerHTML='<button class=circle onclick="box.close()" title="Close">'+icon('x')+'</button><h2>'+title+'</h2>'+body;icons();box.showModal()}
box.onclick=e=>{if(e.target===box&&e.clientX<box.getBoundingClientRect().left)box.close()}
function btn(label,fn){return '<button onclick="'+fn+'">'+label+'</button>'}
function form(title,hint,value,fn){show(title,'<form><input maxlength=64 required autofocus placeholder="'+hint+'" value="'+esc(value)+'"><button class=primary>Save</button></form>');box.querySelector('form').onsubmit=e=>{e.preventDefault();let v=e.target[0].value.trim();if(v){box.close();fn(v);save();render()}}}
function editName(){form('Display name','Your name',p.name,v=>p.name=v)}
function editGoal(){form('Session goal','What will you work on?',p.goal||'',v=>p.goal=v)}
function tasks(){show('My tasks',btn('+ Add task',"form('New task','Task','',v=>{p.tasks.push(v);tasks()})")+p.tasks.map((v,i)=>btn(icon('circle')+esc(v),'p.tasks.splice('+i+',1);save();tasks()')).join('')+'<p>Click a task to mark it complete and remove it.</p>')}
function stats(){let today=new Date().toDateString();show('Progress','<p>Focus today</p><h2>'+p.log.filter(a=>a.day===today).reduce((a,b)=>a+b.min,0)+' minutes</h2><p>'+p.log.length+' completed sessions on this device</p>'+p.log.slice(-6).reverse().map(a=>'<p>'+a.day+' · '+a.min+' min<br>'+esc(a.goal)+'</p>').join(''))}
function shop(){show('Room decorations','<p>'+p.coins+' coins · Earn one coin per completed focus minute.</p>'+['','🪴','🐈','🍄','🌻','🔭'].map((v,i)=>btn((v||'Clear decoration')+(p.items.includes(v)?'':' · '+i*10+' coins'),'buy('+i+')')).join(''))}
function buy(i){let v=['','🪴','🐈','🍄','🌻','🔭'][i];if(!p.items.includes(v)){if(p.coins<i*10)return shop();p.coins-=i*10;p.items.push(v)}p.decor=v;save();render();box.close()}
let scenes=['Twilight Lake','Amber Valley','Moonlit Pines','Rosewater']
function themes(){show('Choose scenery',scenes.map((v,i)=>btn(v,'p.theme='+i+';save();render();box.close()')).join(''))}
function settings(){show('Timer settings','<form>'+['Focus','Short break','Long break'].map((s,i)=>s+' (minutes)<input type=number min=1 max=120 required value='+p.mins[i]+'>').join('')+'<button class=primary>Save and reset timer</button></form>');box.querySelector('form').onsubmit=e=>{e.preventDefault();p.mins=[0,1,2].map(i=>+e.target[i].value);mode(t.m);box.close()}}
function render(){
 document.querySelectorAll('.modes button').forEach((b,i)=>b.classList.toggle('active',i===t.m))
 $('start').innerHTML=t.end?icon('pause')+'Pause':icon('play')+(t.id?'Resume':'Start')
 $('goal').innerHTML=icon(p.goal?'target':'plus')+esc(p.goal||'Add a session goal')
 $('coins').innerHTML=icon('coins')+p.coins
 $('profile').textContent=p.name[0].toUpperCase()
 $('place').innerHTML=icon('image')+'<span>'+scenes[p.theme]+'</span>'+icon('chevron-down')
 scene.style.filter=['none','hue-rotate(65deg)','hue-rotate(-58deg) brightness(.75)','hue-rotate(35deg)'][p.theme]
 decor.textContent=p.decor||''
 document.querySelector('nav button:nth-child(2)').innerHTML=icon('users')+(room?'My room · '+people.length:'Study rooms')
 icons();tick()
}
function change(state){t=state;save();render();if(room)sync(t)}
function mode(m){change({m,left:p.mins[m]*60})}
function remaining(){return t.end?Math.max(0,Math.ceil((t.end-Date.now()-offset)/1000)):t.left}
function toggle(){if(t.end)change({...t,left:remaining(),end:0});else change({...t,id:t.id||crypto.randomUUID(),min:t.min||t.left/60,end:Date.now()+offset+t.left*1000})}
function tick(){let r=remaining();clock.textContent=[Math.floor(r/60),r%60].map(x=>String(x).padStart(2,'0')).join(':')
 if(t.end&&!r){if(!t.m&&!p.log.some(a=>a.id===t.id)){p.coins+=t.min;p.log.push({id:t.id,min:t.min,goal:p.goal||'Focus',day:new Date().toDateString()});notice('Focus complete! +'+t.min+' coins')}else notice('Session finished');mode(t.m?0:1)}}
let ctx
function sounds(){show('Ambient sounds',['Off','Soft rain','Deep wind','White noise'].map((v,i)=>btn(v,'sound('+i+')')).join(''))}
function sound(i){ctx?.close();ctx=null;audioLabel.textContent=['Sounds','Soft rain','Deep wind','White noise'][i];box.close();if(!i)return;ctx=new AudioContext();let b=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate),a=b.getChannelData(0),s=ctx.createBufferSource(),f=ctx.createBiquadFilter();for(let j=0;j<a.length;j++)a[j]=(Math.random()-.5)*.13;s.buffer=b;s.loop=true;f.frequency.value=[0,1800,360,14000][i];s.connect(f).connect(ctx.destination);s.start()}
function rooms(){if(!room)return show('Study rooms','<p>Create a room and share its link with study partners who have site access. Everyone can control the timer and see each other’s names and goals.</p>'+btn('Create room','join(crypto.randomUUID())'))
 show('Shared room',btn('Copy invite link',"navigator.clipboard.writeText(location.href).then(()=>this.textContent='Copied').catch(()=>prompt('Invite link',location.href))")+'<p>Everyone here can control the timer.</p><div id=members></div>'+btn('Leave room',"join('')"));membersList()}
function membersList(){if($('members'))$('members').innerHTML=people.map(a=>'<p>'+esc(a.name)+' · '+esc(a.goal||'No goal yet')+'</p>').join('')}
function join(id){location.hash=id;location.reload()}
let queued
async function sync(state){
 if(!room)return;if(busy){if(state)queued=state;return}busy=true
 try{let res=await fetch('/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({room,id:p.id,name:p.name,goal:p.goal||'',state,rev})});if(!res.ok)throw Error();let data=await res.json();offset=data.now-Date.now();people=data.people;rev=data.rev;if(!queued)t=data.timer;render();membersList()}catch{notice('Room offline · retrying')}finally{busy=false;if(queued){let a=queued;queued=null;sync(a)}}}
save();render();setInterval(tick,250);if(room){sync();setInterval(()=>sync(),3500);rooms()}
