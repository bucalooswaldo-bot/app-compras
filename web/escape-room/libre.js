/* Partida libre: las mismas tres historias, sin competición. Se carga después de motor.js y sustituye
   las llamadas al servidor y las pantallas entre historias. Todo se guarda solo en este navegador. */
const LIBRE='escape:libre';
let partidas={};
try{partidas=JSON.parse(localStorage.getItem(LIBRE))||{}}catch(e){}
const anota=()=>{try{localStorage.setItem(LIBRE,JSON.stringify(partidas))}catch(e){}};
const tiempo=p=>Math.min(TOTAL,((p.resuelta||Date.now())-p.empezada)/1000+p.pistas*60);
const acaba=p=>!!p.resuelta||tiempo(p)>=TOTAL-.5;

async function rpc(f,{p_sala:s}={}){
 const p=partidas[s];
 if(f==='empezar'&&!p)partidas[s]={empezada:Date.now(),pistas:0};
 if(f==='resolver'&&p&&!acaba(p))p.resuelta=Date.now();
 if(f==='pista'&&p&&!acaba(p))p.pistas++;
 anota();
 return {nombre:'libre',mensaje_n:0,cerrada:false,acabado:false,ranking:null,
  salas:Object.entries(partidas).map(([k,q])=>({n:+k,id:q.empezada,gastado:tiempo(q),pistas:q.pistas,resuelta:!!q.resuelta,fin:acaba(q)}))}}

function menu(){
 n=0;R=null;estilo(Salas[0]);precarga([...PORTADAS,...Salas[0].fotos]);
 const fila=(r,i)=>{const p=E.salas.find(s=>s.n===i+1),t=!p?'Sin empezar':!p.fin?'A medias, el reloj sigue corriendo':p.resuelta?'Resuelta en '+mmss(p.gastado):'Sin resolver';
  return `<li><b>${r.titulo}</b><span>${t}</span><button data-act="h${i+1}" aria-label="${!p?'Jugar':p.fin?'Repetir':'Seguir'}: ${r.titulo}">${!p?'Jugar':p.fin?'Repetir':'Seguir'}</button></li>`};
 cubre(Salas[0].portada(0),`<h1>Tres historias, un escape</h1><p>Sales de tres sitios cerrados resolviendo acertijos. Elige una historia: tienes 20 minutos para cada una y el orden da igual.</p><ul class="menu">${Salas.map(fila).join('')}</ul><p>Si te atascas, cada pista suma un minuto.</p>`)}
function presenta(k){
 n=k;R=Salas[k-1];estilo(R);precarga([...R.fotos,...PORTADAS]);const viva=partida();
 cubre(R.portada(0),`<h1>${R.titulo}</h1><p>${R.intro}</p><p>${viva?'El reloj sigue corriendo.':'Al empezar corre el reloj: 20 minutos.'}</p><div class="row"><button class="go" data-act="jugar">${viva?'Continuar':'Empezar la historia'}</button><button class="alt" data-act="menu">Ver las tres</button></div>`)}
function avanza(){
 const p=n&&partida();if(!p?.fin)return menu();
 const quedan=Salas.some((_,i)=>!E.salas.find(s=>s.n===i+1)?.resuelta);
 cubre(R.portada(p.resuelta?1:0),`<h1>${p.resuelta?'¡Has escapado!':'Se acabó el tiempo'}</h1><p>${p.resuelta?`${R.victoria} Has tardado ${mmss(p.gastado)}${p.pistas?`, con ${p.pistas} ${p.pistas===1?'pista':'pistas'}`:''}.`:R.derrota}</p>${quedan?'':'<p><b>Has resuelto las tres historias.</b></p>'}<div class="row"><button class="go" data-act="menu">${quedan?'Elegir otra historia':'Volver al inicio'}</button><button class="alt" data-act="repite">Repetir esta</button></div>`)}

async function abreHistoria(k){
 if(E.salas.find(s=>s.n===k)?.fin){try{localStorage.removeItem(`escape:${token}:${k}:${partidas[k].empezada}`)}catch(e){}delete partidas[k]}
 recibe(await rpc('estado'));presenta(k)}
Object.assign(ACT,{h1:()=>abreHistoria(1),h2:()=>abreHistoria(2),h3:()=>abreHistoria(3),repite:()=>abreHistoria(n),async menu(){recibe(await rpc('estado'));menu()}});
rpc('estado').then(e=>{recibe(e);menu()});
