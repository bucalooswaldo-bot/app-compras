/* Fin de la competición, en el panel del anfitrión: imagen de la clasificación y un texto para cada persona.
   Todo se hace en el navegador con los datos que ya tiene el panel; no se envía nada a ningún sitio.
   El vídeo va como enlace en el texto y, al compartir desde el móvil, como archivo adjunto. */
const Premios=(()=>{
const NOM=['La receta robada','El último tren','El faro apagado'];
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const dura=s=>{const m=Math.floor(s/60),r=s%60,a=m===1?'1 minuto':m+' minutos',b=r===1?'1 segundo':r+' segundos';return !m?b:!r?a:`${a} y ${b}`};
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a.at(-1);
const VIDEO=new URL('./video/?v=3',location.href).href;
let firma='',url=null,blob=null,video=null,textos=[];

/* ---------- textos ---------- */
const FINALES=['Y ahora, tu invitación: cuento contigo para mi próximo escape room, una noche en el antiguo Egipto y jugando en equipo. Mira el vídeo y ve preparando la linterna 🏺 En cuanto tenga la fecha te aviso.',
 'Y esto no acaba aquí: te invito a «No digas su nombre», el escape room que estoy preparando. Esta vez nos juntamos todos y se juega en equipo. Dale al vídeo 👀 La fecha te la digo pronto.',
 'Descansa, que te va a hacer falta: tienes sitio reservado en el siguiente. Doce salas, una sola noche y el antiguo Egipto. Está todo en el vídeo 🔦 Te aviso con la fecha.',
 'Esto era solo el calentamiento. Lo gordo viene ahora y te invito a jugarlo: Egipto, de noche y en equipo. Mira el vídeo y dime si te atreves a entrar 😈 Pronto te digo la fecha.'];
function detalles(x,j,D){ /* lo mejor de cada partida, de más a menos especial */
 const hechas=j.salas.filter(s=>s.resuelta),d=[];
 const otras=n=>D.jugadores.filter(o=>o!==j).map(o=>o.salas.find(s=>s.n===n&&s.resuelta)?.gastado).filter(t=>t!=null);
 const rec=hechas.filter(s=>otras(s.n).length&&otras(s.n).every(t=>s.gastado<t));
 if(rec.length===3)d.push('Has hecho el mejor tiempo en las tres historias.');
 else if(rec.length)d.push(`Tuyo es el mejor tiempo de «${NOM[rec[0].n-1]}»${rec[1]?` y de «${NOM[rec[1].n-1]}»`:''}: ${lista(rec.map(s=>mmss(s.gastado)))}.`);
 const falta=j.salas.filter(s=>!s.resuelta);
 if(hechas.length&&falta.length)d.push(`Resolviste ${lista(hechas.map(s=>`«${NOM[s.n-1]}» en ${mmss(s.gastado)}`))}, y solo se te resistió ${lista(falta.map(s=>`«${NOM[s.n-1]}»`))}. Me debes la revancha.`);
 if(hechas.length===3){const[a,b,c]=[1,2,3].map(n=>hechas.find(s=>s.n===n).gastado);
  if(a>b&&b>c)d.push(`Fuiste de menos a más: de ${mmss(a)} en la primera a ${mmss(c)} en la última.`);
  if(!+x.pistas)d.push('Y todo sin pedir ni una sola pista.');
  const m=[...hechas].sort((p,q)=>p.gastado-q.gastado)[0];d.push(`Tu mejor momento fue «${NOM[m.n-1]}», resuelta en ${mmss(m.gastado)}.`)}
 if(+x.pistas)d.push(`Pediste ${+x.pistas===1?'una pista':x.pistas+' pistas'}, y saber pedir ayuda también es jugar bien.`);
 return d}
function escribe(D){
 const R=D.ranking,N=R.length,usadas={};
 const tipo=t=>t.replace(/«.*?»|[\d:]+/g,'');
 const personas=R.map((x,i)=>{const j=D.jugadores.find(o=>o.nombre===x.nombre),p=+x.puesto,empate=R.some(o=>o!==x&&o.puesto===x.puesto),antes=[...R].reverse().find(o=>+o.puesto<p);
  const total=+x.salas===3?`las tres historias en ${mmss(x.tiempo)}`:+x.salas?`${+x.salas===1?'una historia':'dos historias'} de tres`:'';
  const cerca=antes&&+antes.salas===+x.salas?`, a ${dura(x.tiempo-antes.tiempo)} de ${antes.nombre}`:'';
  const cab=p===1?`🥇 ¡${x.nombre}, has ganado${empate?' con empate':''}! ${total?total[0].toUpperCase()+total.slice(1)+' y el':'El'} primer puesto para ti.`
   :p===2?`🥈 ¡${x.nombre}, segundo puesto! ${total?total[0].toUpperCase()+total.slice(1):'Has llegado hasta el final'}${cerca}.`
   :p===3?`🥉 ¡${x.nombre}, al podio! Tercer puesto${total?`, con ${total}`:''}${cerca}.`
   :i===N-1?`🔐 ${x.nombre}, puesto ${p} de ${N}${total?`, con ${total}`:''}. Alguien tenía que cerrar la puerta al salir 😄`
   :`🗝️ ${x.nombre}, puesto ${p} de ${N}${total?`, con ${total}`:''}${cerca}.`;
  const d=j?detalles(x,j,D):[];d.sort((a,b)=>(usadas[tipo(a)]||0)-(usadas[tipo(b)]||0));const uno=d[0]||'';usadas[tipo(uno)]=(usadas[tipo(uno)]||0)+1;
  return[x.nombre,[cab,uno,FINALES[i%FINALES.length],'🎬 '+VIDEO].filter(Boolean).join('\n\n')]});
 return personas}

/* ---------- imagen ---------- */
const carga=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
async function dibuja(R){
 const [foto,sello]=await Promise.all([carga('img/portada-final.webp'),carga('img/sello.webp'),document.fonts.load('700 90px "Stardos Stencil"'),document.fonts.load('700 40px Cabin'),document.fonts.load('400 28px Cabin')]);
 const W=1080,fila=R.length>8?92:108,y0=585,H=Math.max(1350,y0+R.length*fila+90),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 g.fillStyle='#0f3336';g.fillRect(0,0,W,H);
 const h=790,w=h*foto.width/foto.height;g.drawImage(foto,W-w,0,w,h);
 let f=g.createLinearGradient(0,0,760,0);f.addColorStop(0,'#0a2326cc');f.addColorStop(1,'#0a232600');g.fillStyle=f;g.fillRect(0,0,W,h);
 f=g.createLinearGradient(0,330,0,h);f.addColorStop(0,'#0f333600');f.addColorStop(.75,'#0f3336f2');f.addColorStop(1,'#0f3336');g.fillStyle=f;g.fillRect(0,330,W,h-329);
 g.textBaseline='alphabetic';g.fillStyle='#ffd98a';g.font='700 34px Cabin,sans-serif';g.drawImage(sello,60,36,130,130);g.fillText('Tres historias, un escape',212,113);
 g.fillStyle='#fff6e0';g.font='700 104px "Stardos Stencil",serif';g.fillText('Clasificación',60,262);g.fillText('final',60,366);
 const corta=(t,m)=>{if(g.measureText(t).width<=m)return t;while(t&&g.measureText(t+'…').width>m)t=t.slice(0,-1);return t+'…'};
 R.forEach((x,i)=>{const y=y0+i*fila,a=fila-12,m=y+a/2,p=+x.puesto,oro=p===1;
  g.fillStyle=oro?'#e3b04a':'#ffffff1f';g.beginPath();g.roundRect(56,y,W-112,a,14);g.fill();
  if(p===2||p===3){g.fillStyle=p===2?'#cfd8dc':'#c98a5a';g.beginPath();g.roundRect(56,y,12,a,[14,0,0,14]);g.fill()}
  const t=oro?'#12292b':'#fff6e0';g.fillStyle=t;g.font='700 58px "Stardos Stencil",serif';g.textAlign='center';g.fillText(p,122,m+20);
  g.textAlign='right';g.font='700 46px Cabin,sans-serif';g.fillText(mmss(x.tiempo),W-88,m+16);const lt=g.measureText(mmss(x.tiempo)).width;
  g.textAlign='left';g.font='700 40px Cabin,sans-serif';g.fillText(corta(x.nombre,W-88-lt-30-182),182,m+1);
  g.globalAlpha=.85;g.font='400 26px Cabin,sans-serif';const q=+x.pistas;g.fillText(`${+x.salas} de 3 historias, ${q?q+(q===1?' pista':' pistas'):'sin pistas'}`,182,m+33);g.globalAlpha=1});
 g.fillStyle='#fff6e0';g.globalAlpha=.8;g.font='400 26px Cabin,sans-serif';g.textAlign='center';g.fillText('Cada pista suma un minuto. Una historia sin resolver cuenta 20.',W/2,H-34);
 return new Promise(r=>c.toBlob(r,'image/png'))}

/* ---------- panel ---------- */
const caja=document.getElementById('premios');
function pinta(D){
 const falta=D.jugadores.filter(j=>!j.acabado).map(j=>j.nombre||j.invitado||'alguien'),hay=!!D.ranking?.length,f=JSON.stringify([hay&&D.ranking,falta]);
 if(f===firma)return;firma=f;if(url)URL.revokeObjectURL(url);url=blob=null;
 if(!hay){caja.innerHTML=`<p>${D.jugadores.length?`Podrás crear la imagen y los textos cuando ${falta.length===1?'acabe '+esc(falta[0]):'acaben '+esc(lista(falta))}, o antes si cierras la competición.`:'Todavía no hay jugadores.'}</p>`;return}
 textos=escribe(D);
 caja.innerHTML=`<p>Crea la imagen y mándasela a cada persona con su texto, que puedes retocar aquí. El vídeo va incluido en el mensaje.</p><div id="pi"><button data-pr="crea">Crear la imagen</button></div>
 ${textos.map(([n,t],i)=>`<div class="jug"><label for="tx${i}">${esc(n)}</label><textarea id="tx${i}" rows="${t.split('\n').length+2}">${esc(t)}</textarea><div><button data-pr="copia" data-i="${i}">Copiar texto</button><button class="alt" data-pr="wa" data-i="${i}">Abrir en WhatsApp</button><button class="alt" data-pr="comparte" data-i="${i}" hidden>Compartir imagen, vídeo y texto</button></div></div>`).join('')}`;
 caja.dataset.r=JSON.stringify(D.ranking);caja.querySelectorAll('textarea').forEach(t=>t.style.height=t.scrollHeight+6+'px')}
const avisa=(b,t)=>{const a=b.dataset.t||=b.textContent;b.textContent=t;setTimeout(()=>b.textContent=a,1800)};
const archivo=()=>new File([blob],'clasificacion.png',{type:'image/png'});
const HAZ={
 async crea(b){b.disabled=true;b.textContent='Creando…';const antes=firma;
  try{const n=await dibuja(JSON.parse(caja.dataset.r));if(antes!==firma)return;blob=n;url=URL.createObjectURL(blob);
   document.getElementById('pi').innerHTML=`<img src="${url}" alt="Clasificación final" style="display:block;width:min(100%,420px);border-radius:10px;margin-bottom:12px"><div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:20px">${window.ClipboardItem?'<button data-pr="copiaimg">Copiar imagen</button>':''}<a class="btn" download="clasificacion.png" href="${url}">Descargar imagen</a><a class="btn" download="no-digas-su-nombre.mp4" href="video/promo.mp4?v=2">Descargar vídeo</a></div>`;
   if(navigator.canShare){video||=new File([await(await fetch('video/promo.mp4?v=2')).blob()],'no-digas-su-nombre.mp4',{type:'video/mp4'});if(navigator.canShare({files:[archivo(),video]}))caja.querySelectorAll('[data-pr=comparte]').forEach(x=>x.hidden=false)}}
  catch(e){b.disabled=false;b.textContent='No se ha podido crear. Prueba otra vez'}},
 async copiaimg(b){try{await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);avisa(b,'Copiada')}catch(e){avisa(b,'No se pudo copiar')}},
 /* Algunos móviles pierden el texto al compartir archivos: queda también copiado para pegarlo. */
 async comparte(b){const text=document.getElementById('tx'+b.dataset.i).value.replace('🎬 '+VIDEO,'').trim();navigator.clipboard?.writeText(text).catch(()=>{});try{await navigator.share({files:[archivo(),video],text})}catch(e){}},
 async copia(b){try{await navigator.clipboard.writeText(document.getElementById('tx'+b.dataset.i).value);avisa(b,'Copiado')}catch(e){avisa(b,'No se pudo copiar')}},
 wa(b){open('https://wa.me/?text='+encodeURIComponent(document.getElementById('tx'+b.dataset.i).value),'_blank','noopener')}};
caja.addEventListener('click',e=>{const b=e.target.closest('[data-pr]');if(b){e.stopPropagation();HAZ[b.dataset.pr](b)}});
return{pinta}})();
