/* Motor común. Cada historia se añade a Salas desde salas/*.js y usa las funciones de aquí. */
const $=i=>document.getElementById(i), Salas=[], TOTAL=1200;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const box=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}Z`;
const hot=(id,label,g,halo)=>`<g class="hot" data-hot="${id}" tabindex="0" role="button" aria-label="${label}">${g}<path class="halo" d="${halo}"/></g>`;

/* Fotos: img/<nombre>.webp. FOTOS guarda dónde va cada recorte en el plano de 1200 x 700. */
const FOTOS={
 'p-base':[-100,0,1400,700],
 'p-nota':[395.2,336.1,89.5,53.7],
 'p-retrato':[787.9,65.6,185.9,328.1],
 'p-caja':[794.9,63.6,209.8,227.7],
 'p-vitrina':[534.4,171,258.5,258.5],
 'p-nevera':[974.9,124.3,270.5,497.2],
 't-base':[-100,0,1400,700],
 't-postal':[183.4,463.4,92.5,63.6],
 't-maletin':[536.4,320.2,171,135.2],
 't-freno':[836.6,220.7,206.8,147.2],
 't-puerta':[1025.6,91.5,173,495.2],
 't-palanca':[885,277.9,100.2,121.7],
 'f-base':[-100,0,1400,700],
 'f-nota':[846.6,381.8,49.7,41.8],
 'f-alacena':[204.3,155.1,248.6,188.9],
 'f-cofre':[216.2,348,228.7,151.1],
 'f-cajon':[514.5,425.6,206.8,63.6],
 'f-alfombra':[367.3,544.9,517,155.1],
 'f-rollo':[-22.4,499.1,340.1,137.2],
 'f-tabla':[367.3,541.9,676.1,158.1],
 'f-manivela':[1033.5,432.5,151.1,136.2],
 'f-luz':[-100,0,1400,700]};
const foto=k=>{const[x,y,w,h]=FOTOS[k];return `<image href="img/${k}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`};
/* En pantallas muy anchas la foto se funde con el color de la sala por los lados. */
const marco=c=>`<defs><linearGradient id="mizq"><stop stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient><linearGradient id="mder"><stop stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><g pointer-events="none"><path d="M-101-1h70v702h-70Z" fill="url(#mizq)"/><path d="M1231-1h70v702h-70Z" fill="url(#mder)"/><path d="M-3000-1h2900v702h-2900ZM1300-1h2900v702h-2900Z" fill="${c}"/></g>`;
const cartel=k=>`<svg viewBox="0 0 1200 800" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><image href="img/portada-${k}.webp" width="1200" height="800" preserveAspectRatio="xMaxYMid slice"/></svg>`;
const enMemoria={};
const precarga=l=>l.forEach(k=>{if(!enMemoria[k]){const i=enMemoria[k]=new Image();i.src=`img/${k}.webp`}});
const PORTADAS=['pasteleria','tren','faro','final'].map(k=>'portada-'+k);

/* ---------- servidor ---------- */
async function rpc(f,args){
 const r=await fetch(CONFIG.url+'/rest/v1/rpc/escape_'+f,{method:'POST',headers:{apikey:CONFIG.clave,'Content-Type':'application/json'},body:JSON.stringify(args)});
 const d=await r.json().catch(()=>null);if(!r.ok){const e=new Error(d?.message||'red');e.servidor=r.status<500;throw e}return d}
async function insiste(f,args,aviso){for(let i=0;;i++)try{return await rpc(f,args)}catch(e){if(e.servidor)throw e;aviso?.();await new Promise(r=>setTimeout(r,Math.min(8000,1000*2**i)))}}

/* ---------- sonido ---------- */
let sonido=true, ac, master, viento;
function audio(){if(!sonido)return;if(!ac)try{ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=ac.createBufferSource(),f=ac.createBiquadFilter(),l=ac.createOscillator(),lg=ac.createGain();viento=ac.createGain();n.buffer=b;n.loop=true;f.type='lowpass';f.frequency.value=420;l.frequency.value=.13;lg.gain.value=220;l.connect(lg).connect(f.frequency);n.connect(f).connect(viento).connect(master);n.start();l.start()}catch(e){ac=null}
 if(viento)viento.gain.value=R?.viento??.02}
function tono(fs,d=.12,t='triangle'){if(!ac||!sonido)return;fs.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+i*d;o.type=t;o.frequency.value=f;g.gain.setValueAtTime(.12,a);g.gain.exponentialRampToValueAtTime(.001,a+d*1.8);o.connect(g).connect(master);o.start(a);o.stop(a+d*2)})}
const clic=()=>tono([300],.05,'square'), bien=()=>tono([392,523,659,784]), mal=()=>tono([170,130],.14,'sawtooth');

/* ---------- estado ---------- */
const token=new URLSearchParams(location.search).get('j')||'';
let E=null, n=0, R=null, S=null, sel=null, vista=null, seq=[], fb='', jugando=false, desde=0, msgVisto=0, ocupado=false;
const clave=()=>`escape:${token}:${n}:${partida()?.id}`;
const partida=()=>E?.salas.find(s=>s.n===n);
const guarda=()=>{try{localStorage.setItem(clave(),JSON.stringify(S))}catch(e){}};
const di=t=>{S.msg=t;$('msg').textContent=t};
const coge=(...o)=>S.inv.push(...o), quita=o=>{S.inv=S.inv.filter(x=>x!==o);if(sel===o)sel=null};
const gastado=()=>(partida()?.gastado||0)+(Date.now()-desde)/1000;
function recibe(e){E=e;desde=Date.now();
 if(e.mensaje_n>msgVisto){msgVisto=e.mensaje_n;let v=0;try{v=+localStorage.getItem('escape:msg:'+token)||0}catch(x){}if(e.mensaje_n!==v){$('anft').textContent=e.mensaje;$('anf').hidden=false;if(jugando)tono([660,880],.15)}}}

/* ---------- sala ---------- */
function estilo(r){for(const[k,v]of Object.entries(r.colores))document.documentElement.style.setProperty('--'+k,v)}
let dibujo='';
function pinta(){
 const f=document.activeElement?.dataset?.hot,x=$('room').scrollLeft;
 const h=R.sala();if(h!==dibujo||!$('room').firstChild){$('room').innerHTML=dibujo=h;$('room').scrollLeft=x}if(f)$('room').querySelector(`[data-hot=${f}]`)?.focus({preventScroll:true});
 $('inv').innerHTML=S.inv.length?S.inv.map(o=>`<button data-obj="${o}" aria-pressed="${sel===o}"><svg viewBox="0 0 42 42">${R.objetos[o][1]}</svg>${R.objetos[o][0]}</button>`).join(''):'<i>Aún no llevas nada encima.</i>';
 $('msg').textContent=S.msg;hora();guarda()}
function hora(){const q=Math.max(0,TOTAL-gastado());$('time').textContent=mmss(q);$('time').classList.toggle('low',q<180);return q}
function flechas(){const r=$('room'),m=r.scrollWidth-r.clientWidth;$('izq').hidden=m<10||r.scrollLeft<8;$('der').hidden=m<10||r.scrollLeft>m-8}

const ruedas=(k,c)=>{const v=S.w[k]||=c.ruedas.map(()=>0);return `${c.cab||''}<div class="wheels">${v.map((q,i)=>`<div>${c.iconos?`<svg class="ico" viewBox="0 0 44 44">${c.iconos[i]}</svg>`:''}<button data-w="${i},1" aria-label="Rueda ${i+1}, siguiente">▲</button><b aria-live="polite">${c.ruedas[i][q]}</b><button data-w="${i},-1" aria-label="Rueda ${i+1}, anterior">▼</button></div>`).join('')}</div><div class="row"><button data-act="probar">Abrir</button></div><p class="fb" role="status">${fb}</p>`};
const panel=c=>`<div class="leds" role="img" aria-label="${seq.length} de ${c.sol.length}">${c.sol.map((_,i)=>`<i class="${i<seq.length?'on':''}"></i>`).join('')}</div><div class="keys">${Object.entries(c.teclas).map(([k,v])=>`<button data-tecla="${k}"><svg viewBox="0 0 44 44" fill="${v[0]}">${v[1]}</svg>${k}</button>`).join('')}</div><p class="fb" role="status">${fb}</p>`;
function contenido(){
 if(vista==='pista'){const k=R.paso(),v=S.vistas[k]||0;return `<h2 id="dt">Pista</h2>${R.pistas[k].slice(0,v).map(t=>`<p>${t}</p>`).join('')}<div class="row">${v<2?`<button data-act="pista" ${ocupado?'disabled':''}>${v?'Ver la solución':'Ver una pista'} (−1 min)</button>`:''}<button class="alt" data-act="cerrar">Seguir jugando</button></div><p class="fb" role="status">${fb}</p>`}
 if(vista==='fin')return `<h2 id="dt">Se acabó el tiempo</h2><p>${R.derrota}</p><div class="row"><button data-act="sigue">Continuar</button></div>`;
 const c=R.candados?.[vista]||R.paneles?.[vista],v=R.vistas[vista];
 return `<h2 id="dt">${c?c.titulo:v[0]}</h2>${c?`<p>${c.texto}</p>`+(c.teclas?panel(c):ruedas(vista,c)):v[1]()}`}
function abre(v){vista=v;fb='';seq=[];$('body').innerHTML=contenido();if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
function redibuja(){const a=document.activeElement?.dataset||{},q=a.w?`[data-w="${a.w}"]`:a.tecla?`[data-tecla=${a.tecla}]`:a.act?`[data-act=${a.act}]`:'';$('body').innerHTML=contenido();if(q)$('body').querySelector(q)?.focus()}
const cierra=()=>$('dlg').close();
function toca(id){if(!jugando)return;const antes=sel;clic();R.toca[id]();if(!jugando)return;if(antes&&sel===antes&&R.usables.includes(id)&&!$('dlg').open)di(S.msg+' '+R.objetos[antes][0]+' no sirve aquí.');pinta()}
async function gana(){jugando=false;bien();if($('dlg').open)cierra();di('Guardando tu tiempo…');
 try{recibe(await insiste('resolver',{p_token:token,p_sala:n},()=>$('msg').textContent='Sin conexión. Reintentando guardar tu tiempo…'));avanza()}catch(e){fallo()}}

/* ---------- pantallas ---------- */
function cubre(arte,html){jugando=false;if($('dlg').open)cierra();$('app').inert=true;const c=$('cover');c.hidden=false;c.innerHTML=arte+`<div class="txt"><img class="sello" src="img/sello.webp" alt="Waldo's Dream Escape Room" width="104" height="104">${html}</div>`;c.scrollTop=0}
const pasos=()=>`<ol class="pasos">${Salas.map((r,i)=>{const p=E.salas.find(s=>s.n===i+1);return `<li class="${p?.fin?'hecha':i+1===n?'ahora':''}">${r.titulo}<br><b>${p?.fin?(p.resuelta?mmss(p.gastado):'Sin resolver'):i+1===n?'Ahora':'Después'}</b></li>`}).join('')}</ol>`;
function fallo(){cubre(Salas[2].portada(0),`<h1>No hay conexión</h1><p>No he podido hablar con la competición. Comprueba tu internet y vuelve a intentarlo; tu partida está guardada.</p><div class="row"><button class="go" data-act="recarga">Reintentar</button></div>`)}
function avanza(){
 if(!E)return cubre(Salas[2].portada(0),`<h1>Falta tu enlace</h1><p>Este juego se abre con un enlace personal. Pide el tuyo a quien organiza la competición y ábrelo completo.</p>`);
 if(!E.nombre){n=0;estilo(Salas[0]);precarga([...PORTADAS,...Salas[0].fotos]);return cubre(Salas[0].portada(0),`<h1>Tres historias, un solo ganador</h1><p>Sales de tres sitios cerrados resolviendo acertijos. Tienes 20 minutos para cada historia y juegas en solitario. Gana quien resuelva más historias en menos tiempo.</p><p>Cada pista suma un minuto. El reloj solo corre dentro de una historia, así que puedes descansar entre una y otra.</p><form id="fn"><label for="nombre">Tu nombre</label><input id="nombre" maxlength="24" autocomplete="off" value="${esc(E.invitado)}"><p class="err" id="err" role="alert"></p><div class="row"><button class="go">Entrar</button></div></form>`)}
 if(E.acabado)return final();
 const viva=E.salas.find(s=>!s.fin),ant=E.salas.filter(s=>s.fin).at(-1);n=viva?viva.n:(ant?.n||0)+1;R=Salas[n-1];estilo(R);precarga([...R.fotos,...PORTADAS,...(Salas[n]?.fotos||[])]);
 const pr=ant&&!viva?`<p><b>${ant.resuelta?`${Salas[ant.n-1].victoria} Has tardado ${mmss(ant.gastado)}.`:`«${Salas[ant.n-1].titulo}» se queda sin resolver y cuenta 20 minutos.`}</b></p>`:'';
 cubre(R.portada(0),`${pr}<h1>${R.titulo}</h1><p>${R.intro}</p>${pasos()}<p>${viva?'El reloj sigue corriendo.':'Al empezar corre el reloj: 20 minutos.'}</p><div class="row"><button class="go" data-act="jugar">${viva?'Continuar':'Empezar la historia'}</button></div>`)}
function final(){
 const r=E.ranking,yo=r?.find(x=>x.nombre===E.nombre);n=0;estilo(Salas[2]);
 cubre(Salas[2].portada(1),r?`<h1>${yo?.puesto===1?'¡Has ganado!':'Clasificación final'}</h1>${tabla(r,E.nombre)}`
 :`<h1>Has terminado, ${esc(E.nombre)}</h1>${pasos()}<p>${E.acabados} de ${E.total} jugadores han acabado. La clasificación saldrá aquí sola cuando termine la última persona. Puedes cerrar y volver a tu enlace más tarde.</p>`)}
const tabla=(r,yo)=>r.length?`<ol class="rank">${r.map(x=>`<li><strong>${x.puesto}</strong><b>${esc(x.nombre)}${x.nombre===yo?' (tú)':''}<small>${x.salas===3?'3 historias resueltas':x.salas+' de 3 historias'}${x.pistas?`, ${x.pistas} ${x.pistas===1?'pista':'pistas'}`:''}</small></b><time>${mmss(x.tiempo)}</time></li>`).join('')}</ol>`:'<p>Nadie llegó a jugar.</p>';
async function juega(){
 if(ocupado)return;ocupado=true;audio();
 try{if(!partida())recibe(await insiste('empezar',{p_token:token,p_sala:n}))}catch(e){ocupado=false;return fallo()}
 ocupado=false;const p=partida();if(!p||p.fin||E.cerrada)return avanza();
 S={inv:[],w:{},vistas:{},msg:R.inicio,...R.nuevo()};try{Object.assign(S,JSON.parse(localStorage.getItem(clave())))}catch(e){}
 sel=null;$('tit').textContent=R.titulo;jugando=true;$('cover').hidden=true;$('app').inert=false;pinta();const r=$('room');r.scrollLeft=(r.scrollWidth-r.clientWidth)/2;flechas()}
async function refresca(){try{const antes=JSON.stringify([E?.cerrada,E?.acabado,E?.acabados,E?.ranking]);recibe(await rpc('estado',{p_token:token}));
 if(jugando&&(E.cerrada||!partida()))return avanza();
 if(!jugando&&!$('cover').hidden&&E.nombre&&JSON.stringify([E.cerrada,E.acabado,E.acabados,E.ranking])!==antes)avanza()}catch(e){}}

/* ---------- acciones ---------- */
const ACT={cerrar:cierra,jugar:juega,recarga:()=>location.reload(),
 async sigue(){cierra();jugando=false;try{recibe(await insiste('estado',{p_token:token}));avanza()}catch(e){fallo()}},
 async pista(){if(ocupado)return;ocupado=true;const k=R.paso();redibuja();
  try{recibe(await rpc('pista',{p_token:token,p_sala:n}));S.vistas[k]=(S.vistas[k]||0)+1;fb='';guarda()}catch(e){fb='Sin conexión. No se ha gastado la pista.'}
  ocupado=false;hora();if(vista==='pista')redibuja()},
 probar(){const k=vista,c=R.candados[k],v=S.w[k].map((q,i)=>c.ruedas[i][q]).join('');
  if(v!==c.sol){mal();fb='No se abre.';return redibuja()}
  bien();cierra();c.abre();if(jugando)pinta()}};
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-hot],[data-obj],[data-w],[data-tecla],[data-act]');if(!t)return;const d=t.dataset;
 if(d.hot)toca(d.hot);
 else if(d.obj){if(!jugando)return;clic();if(R.vistas[d.obj])abre(d.obj);else{sel=sel===d.obj?null:d.obj;if(sel)di(R.objetos[sel][0]+' en la mano. Toca dónde quieres usarlo.');pinta();$('inv').querySelector(`[data-obj=${d.obj}]`)?.focus()}}
 else if(d.w){const[i,k]=d.w.split(',').map(Number),a=S.w[vista],m=R.candados[vista].ruedas[i].length;a[i]=(a[i]+k+m)%m;fb='';clic();redibuja();guarda()}
 else if(d.tecla){const c=R.paneles[vista],i=Object.keys(c.teclas).indexOf(d.tecla);fb='';seq.push(d.tecla);tono([[330,392,523,262][i]],.2);
  if(seq.length===c.sol.length){if(seq.join()===c.sol.join()){bien();cierra();c.abre();if(jugando)pinta();return}mal();seq=[];fb=c.mal}redibuja()}
 else ACT[d.act]()});
document.addEventListener('submit',async e=>{if(e.target.id!=='fn')return;e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;audio();
 try{recibe(await rpc('entrar',{p_token:token,p_nombre:$('nombre').value}));avanza()}
 catch(x){$('err').textContent=x.message==='nombre_repetido'?'Ese nombre ya lo usa otra persona. Añade algo para distinguirte.':x.message==='nombre_invalido'?'Escribe tu nombre para entrar.':'No hay conexión. Prueba otra vez.';b.disabled=false}});
document.addEventListener('keydown',e=>{const h=e.target.closest?.('[data-hot]');if(h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toca(h.dataset.hot)}});
$('x').onclick=()=>vista==='fin'?ACT.sigue():cierra();
$('dlg').addEventListener('cancel',e=>{if(vista==='fin'){e.preventDefault();ACT.sigue()}});
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg')&&vista!=='fin')cierra()});
$('dlg').addEventListener('close',()=>{if(!$('dlg').open)vista=null});
$('pista').onclick=()=>abre('pista');
$('son').onclick=()=>{sonido=!sonido;$('son').setAttribute('aria-pressed',sonido);$('son').textContent=sonido?'Sonido':'Silencio';if(sonido)audio();if(master)master.gain.value=sonido?1:0};
$('anfx').onclick=()=>{$('anf').hidden=true;try{localStorage.setItem('escape:msg:'+token,msgVisto)}catch(e){}};
const desl=k=>$('room').scrollBy({left:k*$('room').clientWidth*.7,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
$('izq').onclick=()=>desl(-1);$('der').onclick=()=>desl(1);
$('room').addEventListener('scroll',flechas);addEventListener('resize',flechas);

setInterval(()=>{if(jugando&&hora()<=0&&vista!=='fin')abre('fin');if(jugando)R.tic?.()},100);
setInterval(()=>{if(!document.hidden&&token&&E&&!ocupado&&vista!=='fin'&&(jugando||E.nombre&&!E.ranking))refresca()},7000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&E&&vista!=='fin')refresca()});
function arranca(){if(token)insiste('estado',{p_token:token},()=>{if(!E)fallo()}).then(e=>{if(e)recibe(e);avanza()}).catch(fallo);else avanza()}
