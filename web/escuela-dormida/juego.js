/* Motor: estado, salas, hechizos, grimorio, pistas y final. */
const $=i=>document.getElementById(i),KEY='escuela-dormida-1',TOTAL=4500;
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const nuevo=()=>({sala:'hall',gasto:0,libre:0,jugando:0,pistas:0,vistas:{},inv:[],notas:[],f:{},ab:{bib:1},w:structuredClone(INI),msg:'Toda la escuela duerme menos tú. Toca lo que te llame la atención.'});
let S=nuevo(),sel=null,vista=null,elige=null,fb='',mira=[0,0],traza=[],vivo=false,sonido=true,ac,master;
const NOMBRES={hall:'Vestíbulo',bib:'Biblioteca',poc:'Pociones',inv:'Invernadero',obs:'Observatorio',torre:'Torre del reloj'};
const DONDE={estrella:'Biblioteca',luna:'Invernadero',sol:'Observatorio',cometa:'Vestíbulo'},SELLO={estrella:'Sello de la Estrella',luna:'Sello de la Luna',sol:'Sello del Sol',cometa:'Sello del Cometa'};
/* grimorio: cada nota se guarda sola al verla */
const dorso=k=>[SELLO[k],()=>`<div class="row" style="margin:0"><img src="${src('sello-'+k)}" alt="" width="116" height="116"><svg viewBox="-55 -55 110 110" style="width:110px;margin:0"><circle r="52" fill="#f7e9cf" stroke="#2b1226" stroke-width="3"/><g transform="translate(0 -12)">${GATO}</g><text y="33" text-anchor="middle" font-size="12.5" font-weight="700" font-family="Alegreya Sans,sans-serif" fill="#2b1226">${DONDE[k]}</text></svg></div><p>Por delante, su signo. Por detrás, un gato y el nombre de una sala.</p>`];
const N={
 claror:['Claror, el hechizo de la luz',()=>runa('claror')+'<p>«Traza la línea sin levantar la varita, empezando por el punto gordo. Luego apunta a lo que quieras encender.»</p>'],
 ingravida:['Ingrávida, el hechizo que levanta pesos',()=>runa('ingravida')+'<p>El dibujo estaba en el centro de la flor gigante.</p>'],
 desvela:['Una constelación con una llave',()=>`<svg viewBox="-24 -24 168 168"><path d="M-24-24h168v168H-24Z" fill="#0b0a24"/>${veces(9,k=>HECHIZO.desvela.includes(k)?'':`<circle cx="${PASO(k)[0]}" cy="${PASO(k)[1]}" r="2" fill="#6f7ab0"/>`)}${HECHIZO.desvela.map((k,i)=>`<circle cx="${PASO(k)[0]}" cy="${PASO(k)[1]}" r="${[3,5.5,8.5,12,16][i]}" fill="#bfe3ff"/>`).join('')}</svg><p>Cinco estrellas azules, cada una más grande que otra. En el margen del mapa: «Desvela lo oculto quien va de la menor a la mayor».</p>`],
 balanzas:['Lámina de las balanzas',()=>balanzas()+'<p>Cuatro balanzas en equilibrio.</p>'],
 mosaico:['Mosaico del invernadero',()=>`<svg viewBox="-184 -184 368 368">${orbitas(SOL.orbita)}</svg><p>Tres planetas, cada uno en un punto de su órbita.</p>`],
 estrella:dorso('estrella'),luna:dorso('luna'),sol:dorso('sol'),cometa:dorso('cometa'),
 pendulo:['El péndulo',()=>`<div class="row" style="flex-direction:column;align-items:center">${SOL.ritual.map(h=>`<span style="width:56px">${signo(h,h)}</span>`).join('')}</div><p>Una pluma, un ojo y una llama, de arriba abajo.</p>`]};
const nota=k=>{if(!S.notas.includes(k))S.notas.push(k)};
const VISTA={
 grimorio:{t:'Grimorio',html:()=>S.notas.length?`<p>Todo lo importante que has visto, para que no tengas que apuntar nada.</p>${S.notas.slice().reverse().map(k=>`<div class="nota"><h3>${N[k][0]}</h3>${N[k][1]()}</div>`).join('')}`:'<p>Está en blanco. Cada pista que encuentres se escribirá sola aquí, así que no necesitas papel.</p>'},
 varita:{t:'Dibuja un hechizo',html:()=>`<p>Une los puntos sin levantar el dedo, o tócalos uno a uno.</p><svg id="runa" viewBox="-32 -32 184 184"><path d="M-32-32h184v184H-32Z" fill="#2b1226"/><polyline id="tz" fill="none" stroke="#ffd27a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${veces(9,k=>`<g data-n="${k}" role="button" tabindex="0" aria-label="Punto ${k+1}"><circle cx="${PASO(k)[0]}" cy="${PASO(k)[1]}" r="21" fill="#fff" opacity="0"/><circle class="pt" cx="${PASO(k)[0]}" cy="${PASO(k)[1]}" r="8" fill="#f7e9cf"/></g>`)}</svg><div class="row"><button class="alt" data-p="borra">Borrar</button></div>`,act(){traza=[]}},
 pista:{t:'Pista',html(){const k=paso(),n=S.vistas[k]||0;return `${PISTAS[k].slice(0,n).map(t=>`<p>${typeof t==="function"?t():t}</p>`).join('')||'<p>Primero te doy un empujón. Si no basta, puedes ver la solución.</p>'}<div class="row">${n<2?`<button data-p="1">${n?'Ver la solución':'Ver una pista'}${S.libre?'':' (−1 min)'}</button>`:''}<button class="alt" data-act="cerrar">Seguir jugando</button></div>`},act(){const k=paso();S.vistas[k]=(S.vistas[k]||0)+1;S.pistas++;S.gasto+=60}},
 fin:{t:'Está amaneciendo',html:()=>'<p>La primera luz entra por las ventanas y el sueño se hace más profundo. Aún puedes romperlo, pero ya sin reloj.</p><div class="row"><button data-act="libre">Seguir sin reloj</button><button class="alt" data-act="nueva">Empezar de nuevo</button></div>'}};
/* pistas: la primera prueba posible y sin resolver, con preferencia por la sala en la que estás */
const PISTAS={
 retratos:['Prueba a suponer que la tiene cada uno y cuenta cuántas frases serían verdad. Solo puede haber una.','La varita está detrás de Bruno. Toca los retratos del vestíbulo y elígelo.'],
 luz:['En la biblioteca hay un atril con un hechizo dibujado. Cópialo con la varita.','Lee el atril, toca la varita y traza: abajo izquierda, centro izquierda, arriba izquierda, centro, arriba derecha. Después toca la gran lámpara.'],
 libros:['Empieza por el trío negro, rojo y marfil. Solo cabe en el hueco entre el verde y el azul.','De izquierda a derecha: verde, negro, rojo, marfil, azul y ocre.'],
 puertaP:['La llave que salió del estante lleva un matraz grabado.','Elige la llave de bronce y toca la puerta verde oscuro del vestíbulo.'],
 armario:['La lámina de las balanzas dice cuánto pesa cada signo. La última balanza tiene una pesa de 7.','Luna 4, gota 7, hoja 1 y sol 6. El armario se abre con 4716.'],
 tubos:['Los tubos vacíos son tu espacio para maniobrar. Intenta vaciar uno entero antes de llenar los dos libres.',()=>'' ],
 puertaI:['La llave verde abre una puerta por la que asoman hojas.','Elige la llave verde y toca la puerta de cristal del vestíbulo.'],
 brote:['Hay un brote que necesita un empujón, y tú sabes de pociones.','Elige la poción de brote y toca el brote pequeño del invernadero.'],
 maceta:['La maceta de piedra pesa demasiado para tus brazos. Para un hechizo, no.','Traza Ingrávida: abajo centro, centro, arriba centro, centro derecha, abajo derecha. Después toca la maceta de piedra.'],
 flores:['El orden en que las tocas no importa, y tocar dos veces la misma no sirve de nada.',()=>'' ],
 caballo:['Hay piezas a las que solo se llega desde una casilla. Déjalas para el final.',()=>'' ],
 puertaO:['Bajo la maceta había una llave con una estrella.','Elige la llave estrellada y toca la puerta azul del vestíbulo.'],
 cielo:['El telescopio puede moverse. Busca una constelación azul con una llave encima.','Está abajo a la derecha. Sus cinco estrellas crecen, y ese es el orden del trazo.'],
 orbita:['En otra sala, pintado en el suelo, están los planetas como deberían quedar.',()=>'' ],
 espejo:['El espejo del vestíbulo esconde algo. Hay un hechizo para eso, y está en el cielo.','Traza Desvela: centro izquierda, arriba centro, centro derecha, abajo centro, centro. Después toca el espejo.'],
 rayo:['Trabaja también desde el final: ¿por qué casilla tiene que llegar el rayo a la salida?',()=>'' ],
 torre:['Ya tienes los cuatro sellos y hay una puerta con cuatro huecos.','Toca la gran puerta roja del vestíbulo.'],
 reloj:['Los que no duermen tienen los ojos amarillos. El dorso de cada sello dice en qué sala contarlos.','Hay 5 gatos en la biblioteca, 4 en el invernadero, 2 en el observatorio y 3 en el vestíbulo: 5423.'],
 ritual:['La pluma, el ojo y la llama son tres hechizos que ya conoces. Lánzalos en ese orden.','Lanza sobre el reloj Ingrávida, luego Desvela y por último Claror. El grimorio guarda los trazos.']};
/* soluciones que se calculan desde el estado actual */
PISTAS.flores[1]=()=>{let q=[[S.w.flores,[]]],v=new Set();for(const[o,p]of q){if(o.every(Boolean))return'Desde como están ahora, toca estas flores, contando de izquierda a derecha y de arriba abajo: '+p.map(x=>x+1).join(', ')+'.';for(let i=0;i<9;i++){const m=[...o];for(const j of[i,i%3?i-1:-1,i%3<2?i+1:-1,i-3,i+3])if(j>=0&&j<9)m[j]^=1;const k=m.join();if(!v.has(k)){v.add(k);q.push([m,[...p,i]])}}}};
PISTAS.orbita[1]=()=>{let q=[[S.w.orbita,[0,0,0]]],v=new Set();for(const[o,p]of q){if(o.join()===SOL.orbita.join())return`Desde como está ahora: primera palanca ${p[0]} veces, segunda ${p[1]} y tercera ${p[2]}.`;[[1,1,0],[0,1,1],[1,0,2]].forEach((g,i)=>{const m=o.map((x,j)=>(x+g[j])%8),k=m.join();if(!v.has(k)){v.add(k);const n=[...p];n[i]++;q.push([m,n])}})}};
PISTAS.caballo[1]=()=>'Empieza de nuevo y captura en este orden (columna y fila): '+SOL.caballo.map(p=>`${p%5+1}-${(p/5|0)+1}`).join(', ')+'.';
PISTAS.rayo[1]=()=>{const m=RAYO.M.map((_,i)=>i).filter(i=>S.w.rayo[i]!=(SOL.rayo>>i&1));return'Gira estos espejos (fila y columna): '+m.map(i=>`${(RAYO.M[i]/6|0)+1}-${RAYO.M[i]%6+1}`).join(', ')+'.'};
PISTAS.tubos[1]=()=>{const sol=resuelveTubos(INI.tubos);return'Empieza de nuevo y vierte así (de un tubo a otro, contando desde la izquierda): '+sol.map(p=>`${p[0]+1} a ${p[1]+1}`).join(', ')+'.'};
function resuelveTubos(t0){const k=t=>[...t].sort().join('|'),v=new Set(),st=[[t0,[]]];for(const[t,p]of st){if(t.every(x=>!x||x===x[0].repeat(4)))return p;
 for(let a=0;a<7;a++)for(let b=0;b<7;b++){const c=t[a].at(-1);if(a===b||!c||t[b].length>3||t[b]&&t[b].at(-1)!==c)continue;const m=[...t];while(m[a].at(-1)===c&&m[b].length<4){m[a]=m[a].slice(0,-1);m[b]+=c}const q=k(m);if(!v.has(q)){v.add(q);st.push([m,[...p,[a,b]]])}}}return[]}
function paso(){const f=S.f,a=S.ab,T=[
 ['retratos','hall',!f.varita],['luz','bib',f.varita&&!f.luz],['libros','bib',f.luz&&!f.libros],['puertaP','hall',f.libros&&!a.poc],
 ['armario','poc',a.poc&&!f.armario],['tubos','poc',a.poc&&!f.tubos],['puertaI','hall',f.armario&&!a.inv],['caballo','bib',f.armario&&!f.caballo],
 ['brote','inv',a.inv&&f.tubos&&!f.brote],['flores','inv',a.inv&&!f.flores],['maceta','inv',f.brote&&!f.maceta],['puertaO','hall',f.maceta&&!a.obs],
 ['cielo','obs',a.obs&&!S.notas.includes('desvela')],['orbita','obs',a.obs&&!f.orbita],['espejo','hall',S.notas.includes('desvela')&&!f.espejo],['rayo','hall',f.espejo&&!f.rayo],
 ['torre','hall',f.caballo&&f.flores&&f.orbita&&f.rayo&&!a.torre],['reloj','torre',a.torre&&!f.reloj],['ritual','torre',f.reloj&&!f.fin]].filter(x=>x[2]);
 return(T.find(x=>x[1]===S.sala)||T[0]||['ritual'])[0]}

/* ---------- sonido ---------- */
function audio(){if(ac||!sonido)return;try{ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=b;n.loop=true;f.type='lowpass';f.frequency.value=300;g.gain.value=.03;n.connect(f).connect(g).connect(master);n.start()}catch(e){ac=null}}
function tono(fs,d=.12,t='triangle'){if(!ac||!sonido)return;fs.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+i*d;o.type=t;o.frequency.value=f;g.gain.setValueAtTime(.11,a);g.gain.exponentialRampToValueAtTime(.001,a+d*2.4);o.connect(g).connect(master);o.start(a);o.stop(a+d*2.6)})}
const clic=()=>tono([330],.05),bien=()=>tono([392,494,587,784,988],.11),mal=()=>tono([170,130],.14,'sawtooth');

/* ---------- pantalla ---------- */
const guarda=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const di=t=>{S.msg=t;$('msg').textContent=t};
const falla=t=>{fb=t;mal()};
let cerrarAl=false;
function exito(t){bien();di(t);cerrarAl=true}
function sello(k,t,f){S.f[f]=1;nota(k);exito(t+' Mira su dorso en el grimorio.')}
function pinta(){const f=document.activeElement?.dataset?.hot,r=$('room'),x=r.scrollLeft,h=DIBUJO[S.sala]();
 if(r.dataset.h!==h.length+S.sala||r._h!==h){r.innerHTML=h;r._h=h;r.scrollLeft=x}if(f)r.querySelector(`[data-hot=${f}]`)?.focus({preventScroll:true});
 $('tit').textContent=NOMBRES[S.sala];
 $('nav').innerHTML=Object.keys(NOMBRES).filter(k=>k==='hall'||S.ab[k]).map(k=>`<button data-sala="${k}" ${k===S.sala?'aria-current="page"':''}>${NOMBRES[k]}</button>`).join('');
 {const n=$('nav'),a=n.querySelector('[aria-current]');if(a)n.scrollLeft=a.offsetLeft-n.offsetLeft-(n.clientWidth-a.offsetWidth)/2}
 const v=S.f.varita?`<button data-varita aria-pressed="${!!HECHIZO[sel]}">${icono('varita')}${HECHIZO[sel]?NOMBRE[sel]+' preparado':'Varita'}</button>`:'';
 $('inv').innerHTML=v+S.inv.map(o=>`<button data-obj="${o}" aria-pressed="${sel===o}">${icono(o)}${OBJ[o]}</button>`).join('')+['estrella','luna','sol','cometa'].filter(k=>S.notas.includes(k)).map(k=>`<button data-sello="${k}" aria-label="${SELLO[k]}" style="padding:6px">${icono('sello-'+k)}</button>`).join('')||'<i>Aún no llevas nada encima.</i>';
 $('msg').textContent=S.msg;hora();guarda();flechas()}
function hora(){const q=Math.max(0,TOTAL-S.gasto);$('time').textContent=S.libre?'Sin reloj':mmss(q);$('time').classList.toggle('low',!S.libre&&q<300)}
function flechas(){const r=$('room'),m=r.scrollWidth-r.clientWidth;$('izq').hidden=m<10||r.scrollLeft<8;$('der').hidden=m<10||r.scrollLeft>m-8}
function va(k){S.sala=k;sel=null;clic();di({hall:'El vestíbulo está en silencio.',bib:S.f.luz?'Huele a cera y a papel viejo.':'Está muy oscuro. Solo se distingue un atril junto a la ventana.',poc:'El caldero burbujea aunque no haya nadie cuidándolo.',inv:'El aire es tibio y las plantas respiran despacio.',obs:'La cúpula está abierta y el cielo parece muy cerca.',torre:S.f.reloj?'El péndulo espera.':'El reloj de la escuela está parado. Si vuelve a andar, todos despertarán.'}[k]);pinta();centra()}
const centra=()=>{const r=$('room');r.scrollLeft=(r.scrollWidth-r.clientWidth)/2;flechas()};
const def=v=>P[v]||VISTA[v]||{t:N[v][0],html:N[v][1]};
const cuerpo=()=>{const d=def(vista);let h=d.html();if(N[vista]&&!P[vista]&&!VISTA[vista])h=`<div class="nota" style="border:0;padding:0">${h}</div>`;$('body').innerHTML=`<h2 id="dt">${d.t}</h2>${h}<p class="fb" role="status">${fb}</p>`};
function abre(v){vista=v;fb='';elige=null;traza=[];cuerpo();if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
const cierra=()=>$('dlg').close();
function usa(v){const d=def(vista);fb='';const a=document.activeElement?.dataset?.p,y=$('dlg').scrollTop;clic();d.act?.(v);guarda();
 if(cerrarAl){cerrarAl=false;cierra();pinta();return}
 if(vista==='cielo')return;cuerpo();$('dlg').scrollTop=y;hora();if(a!=null)$('body').querySelector(`[data-p="${a}"]`)?.focus({preventScroll:true})}
function mueveCielo(a,b){mira=[Math.max(-560,Math.min(420,mira[0]+a)),Math.max(-420,Math.min(260,mira[1]+b))];$('cg')?.setAttribute('transform',`translate(${mira.join(' ')})`);
 if(!S.notas.includes('desvela')&&Math.abs(mira[0]+420)<85&&Math.abs(mira[1]+260)<75){nota('desvela');bien();$('body').querySelector('.fb').textContent='¡Una llave entre las estrellas! Lo guardas en el grimorio.';di('La constelación de la llave está en el grimorio.');pinta()}}

/* ---------- qué hace cada cosa ---------- */
const quita=o=>{S.inv=S.inv.filter(x=>x!==o);if(sel===o)sel=null};
const llave=(o,k,no)=>{if(S.ab[k])return va(k);if(sel===o){quita(o);S.ab[k]=1;bien();return va(k)}mal();di(no)};
const TOCA={
 gato(){tono([520,640,480],.09,'sine');di('El gato te mira sin parpadear. No parece tener ningún sueño.')},
 puertaB(){va('bib')},puertaP(){llave('llaveP','poc','Cerrada. Sobre la cerradura hay un matraz grabado.')},puertaI(){llave('llaveI','inv','Cerrada. Al otro lado del cristal se mueven unas hojas.')},puertaO(){llave('llaveO','obs','Cerrada. El ojo de la cerradura tiene forma de estrella.')},
 torre(){if(S.ab.torre)return va('torre');const n=['caballo','flores','orbita','rayo'].filter(k=>S.f[k]).length;if(n===4){S.ab.torre=1;bien();va('torre');return di('Los cuatro sellos encajan y la puerta gira sin ruido. Arriba está el gran reloj.')}mal();di(n?`La puerta tiene cuatro huecos redondos y llevas ${n} ${n===1?'sello':'sellos'}.`:'La puerta tiene cuatro huecos redondos: estrella, luna, sol y cometa.')},
 retratos(){S.f.varita?di('Bruno ronca con el marco un poco torcido.'):abre('retratos')},
 espejo(){if(S.f.rayo)return di('El espejo ha vuelto a ser un espejo.');if(S.f.espejo)return abre('rayo');if(sel==='desvela'){sel=null;S.f.espejo=1;bien();di('El reflejo se deshace. Dentro del espejo hay un laberinto de cristal.');return abre('rayo')}di('Tu reflejo tarda un poco en imitarte. Este espejo esconde algo.')},
 ventana(){di('La luna está muy alta. Queda un rato para que amanezca.')},banco(){di('Alguien se ha dejado los libros en el suelo al quedarse dormido.')},
 atril(){nota('claror');abre('claror')},
 lampara(){if(S.f.luz)return di('Las velas arden sin gastarse.');if(sel==='claror'){sel=null;S.f.luz=1;bien();return di('Las velas prenden una a una y la biblioteca entera sale de la oscuridad.')}di('Una lámpara enorme, con las velas apagadas. Está demasiado alta para llegar.')},
 libros(){if(!S.f.luz)return di('Hay un estante, pero está tan oscuro que no distingues los lomos.');S.f.libros?di('Los seis libros duermen en su sitio.'):abre('libros')},
 ajedrez(){if(!S.f.luz)return di('Tocas algo de madera en la oscuridad. Necesitas luz.');if(S.f.caballo)return di('El tablero está partido en dos y vacío.');if(S.w.cab)return abre('caballo');if(sel==='caballo'){quita('caballo');S.w.cab=1;bien();return abre('caballo')}di('Una partida a medias. En el lado de las blancas falta el caballo.')},
 balanzas(){nota('balanzas');abre('balanzas')},armario(){S.f.armario?di('Solo quedan frascos sin etiqueta. Mejor no tocarlos.'):abre('armario')},
 tubos(){S.f.tubos?di('Las cinco esencias están separadas.'):abre('tubos')},caldero(){di(S.f.tubos?'La poción de brote brilla en el fondo.':'El caldo es de un marrón sospechoso. Le faltan esencias puras.')},
 brote(){if(S.f.brote)return abre('ingravida');if(sel==='pocion'){quita('pocion');S.f.brote=1;nota('ingravida');bien();di('El brote crece hasta el techo y se abre. En su centro hay un trazo dibujado.');pinta();return abre('ingravida')}di('Un brote diminuto en un tiesto enorme. Quiere crecer y no puede.')},
 flores(){S.f.flores?di('Las nueve flores siguen abiertas.'):abre('flores')},mosaico(){nota('mosaico');abre('mosaico')},
 maceta(){if(S.f.maceta)return di('Debajo de la maceta ya no queda nada.');if(sel==='ingravida'){sel=null;S.f.maceta=1;S.inv.push('llaveO');bien();return di('La maceta flota como una pluma. Debajo había una trampilla y, dentro, una llave estrellada.')}di('La empujas con todas tus fuerzas y no se mueve. Suena hueco debajo.')},
 orbita(){S.f.orbita?di('Los planetas giran solos, muy despacio.'):abre('orbita')},telescopio(){abre('cielo')},cartas(){di('En el margen de un mapa: «Desvela lo oculto quien une las estrellas de la menor a la mayor».')},
 reloj(){if(!S.f.reloj)return abre('reloj');const h=HECHIZO[sel]?sel:null;if(!h)return abre('pendulo');const n=S.w.ritual||0;sel=null;
  if(h!==SOL.ritual[n]){S.w.ritual=0;mal();return di('Los dibujos del péndulo se apagan. No era ese orden.')}S.w.ritual=n+1;bien();if(n<2)return di(['La pluma se enciende y el péndulo se vuelve ligero.','El ojo se abre y la esfera se ilumina.'][n]);S.f.fin=1;pinta();vivo=false;setTimeout(final,900)}};
function toca(id){if(!vivo)return;const a=sel;clic();TOCA[id]();if(!vivo)return;if(a&&sel===a&&!$('dlg').open&&id!=='gato')di(S.msg+' '+(HECHIZO[a]?NOMBRE[a]:OBJ[a])+' no sirve aquí.');pinta()}

/* ---------- dibujar hechizos ---------- */
function punto(k){if(!$('runa')||traza.at(-1)===k)return;traza.push(k);tono([392+k*45],.07,'sine');dibujaTraza();
 const h=Object.keys(HECHIZO).find(h=>HECHIZO[h].join()===traza.join());if(h){sel=h;bien();di(NOMBRE[h]+' tiembla en la punta de la varita. Toca dónde quieres lanzarlo.');cierra();pinta()}else if(traza.length>8)apaga()}
function dibujaTraza(p=''){$('tz').setAttribute('points',traza.map(q=>PASO(q).join()).join(' ')+p);document.querySelectorAll('#runa .pt').forEach((c,i)=>c.setAttribute('fill',traza.includes(i)?'#ffd27a':'#f7e9cf'))}
function apaga(){traza=[];mal();dibujaTraza();$('body').querySelector('.fb').textContent='Unas chispas y nada más. Ese trazo no es un hechizo.'}
let tira=null;
document.addEventListener('pointerdown',e=>{if(e.target.closest('#runa')){e.preventDefault();const n=e.target.closest('[data-n]');tira={t:'runa',n:traza.length};$('body').querySelector('.fb').textContent='';if(n)punto(+n.dataset.n)}else if(e.target.closest('#cielo'))tira={t:'cielo',x:e.clientX,y:e.clientY}});
document.addEventListener('pointermove',e=>{if(!tira)return;if(tira.t==='runa'){if(!$('runa')||!traza.length)return;const n=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-n]');if(n)punto(+n.dataset.n);if(!$('dlg').open||!$('runa'))return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('runa').getScreenCTM().inverse());if(tira)dibujaTraza(` ${p.x},${p.y}`)}else{const k=400/$('cielo').clientWidth;mueveCielo((e.clientX-tira.x)*k,(e.clientY-tira.y)*k);tira.x=e.clientX;tira.y=e.clientY}});
const suelta=()=>{if(tira?.t==='runa'&&$('dlg').open&&$('tz')){dibujaTraza();if(traza.length-tira.n>1)apaga()}tira=null};
document.addEventListener('pointerup',suelta);document.addEventListener('pointercancel',suelta);

/* ---------- portada y final ---------- */
function cubre(on,h){vivo=false;if($('dlg').open)cierra();$('app').inert=true;const c=$('cover');c.hidden=false;c.className=on?'dia':'';c.innerHTML=portada(on)+`<div>${h}</div>`}
function inicio(){precarga();cubre(0,`<h1>La escuela dormida</h1><p>Es la última noche del curso y un hechizo ha dormido a toda la escuela de magia. El gran reloj de la torre se ha parado y solo tú sigues en pie.</p><p>Reúne los cuatro sellos, sube a la torre y despierta a todos antes de que amanezca. Tienes 75 minutos. Lo que descubras se apunta solo en tu grimorio, y cada pista cuesta un minuto.</p><div class="row"><button class="go" data-act="jugar">${S.jugando?'Continuar la noche':'Empezar'}</button>${S.jugando?'<button class="alt" data-act="nueva">Empezar de nuevo</button>':''}</div>`)}
function final(){cubre(1,`<h1>La escuela despierta</h1><p>El reloj da la hora y se encienden las ventanas una a una. En los pasillos se oyen bostezos, puertas y alguien que pregunta quién ha movido su varita. Los gatos, por fin, se echan a dormir.</p><p><b>${S.libre?'Lo has conseguido, ya con el sol fuera':'Lo has conseguido en '+mmss(S.gasto)}${S.pistas?`, con ${S.pistas} ${S.pistas===1?'pista':'pistas'}`:' y sin una sola pista'}.</b></p><div class="row"><button class="go" data-act="nueva">Jugar otra vez</button></div>`)}
const ACT={cerrar:cierra,jugar(){audio();S.jugando=1;vivo=true;$('cover').hidden=true;$('app').inert=false;pinta();centra()},
 nueva(){S=nuevo();sel=null;mira=[0,0];ACT.jugar()},libre(){S.libre=1;cierra();pinta()}};
document.addEventListener('click',e=>{const t=e.target.closest('[data-hot],[data-obj],[data-sello],[data-varita],[data-sala],[data-p],[data-act]');if(!t||t.disabled)return;const d=t.dataset;
 if(d.act)ACT[d.act]();else if(d.p!=null)usa(d.p);else if(d.hot)toca(d.hot);else if(d.sala)va(d.sala);else if(d.sello)abre(d.sello);
 else if('varita'in d){if(HECHIZO[sel]){sel=null;di('Guardas el hechizo.');pinta()}else{sel=null;pinta();abre('varita')}}
 else if(d.obj){sel=sel===d.obj?null:d.obj;clic();if(sel)di(OBJ[sel]+' en la mano. Toca dónde quieres usarla.'.replace('usarla',sel==='caballo'?'usarlo':'usarla'));pinta();$('inv').querySelector(`[data-obj=${d.obj}]`)?.focus()}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const t=e.target.closest?.('g[data-hot],g[data-p],g[data-n]');if(!t)return;e.preventDefault();if(t.dataset.n!=null)punto(+t.dataset.n);else if(t.dataset.hot)toca(t.dataset.hot);else usa(t.dataset.p)});
$('x').onclick=()=>vista==='fin'?ACT.libre():cierra();
$('dlg').addEventListener('cancel',e=>{if(vista==='fin'){e.preventDefault();ACT.libre()}});
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg')&&vista!=='fin')cierra()});
$('grim').onclick=()=>abre('grimorio');$('pista').onclick=()=>abre('pista');
$('son').onclick=()=>{sonido=!sonido;$('son').setAttribute('aria-pressed',sonido);$('son').textContent=sonido?'Sonido':'Silencio';if(sonido)audio();if(master)master.gain.value=sonido?1:0};
const desl=k=>$('room').scrollBy({left:k*$('room').clientWidth*.7,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
$('izq').onclick=()=>desl(-1);$('der').onclick=()=>desl(1);$('room').addEventListener('scroll',flechas);addEventListener('resize',flechas);
/* el reloj solo corre con el juego a la vista */
setInterval(()=>{if(!vivo||document.hidden)return;S.gasto++;hora();if(S.gasto%5===0)guarda();if(!S.libre&&S.gasto>=TOTAL&&vista!=='fin'||!S.libre&&S.gasto>=TOTAL&&!$('dlg').open)abre('fin')},1000);
function arranca(d){try{const g=d?.S||JSON.parse(localStorage.getItem(KEY));if(g&&g.f&&!g.f.fin)S={...nuevo(),...g}}catch(e){}inicio()}
window.claude?.hot?.snapshot?.(()=>({S}));
if(window.claude?.hot?.ready)window.claude.hot.ready(arranca);else arranca(window.claude?.hot?.data);
