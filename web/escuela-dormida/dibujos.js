/* Todos los dibujos. Las fotos (img/) se colocan en un plano de 1650 x 700; las pistas exactas van dibujadas encima. */
const veces=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const box=(a,b,c,d)=>`M${a} ${b}H${c}V${d}H${a}Z`;
const hot=(id,label,halo)=>`<g class="hot" data-hot="${id}" tabindex="0" role="button" aria-label="${label}"><path class="halo" d="${halo}"/></g>`;
const en=(x,y,k,g,r=0)=>`<g transform="translate(${x} ${y}) scale(${k})${r?` rotate(${r})`:''}">${g}</g>`;
const azar=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const src=n=>`img/${n}.webp`;
const img=(n,x,y,w,h=w)=>`<image href="${src(n)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
const foto=k=>img(k,...FOTOS[k]);
const LUNA='<path d="M10-24A25 25 0 1 0 24 10 20 20 0 1 1 10-24Z" fill="#e8f0ff"/>';
const PEON=img('peon',-36,-38,72),CABALLO=img('caballo',-39,-41,78);
const SIGNO={
 estrella:'<path d="M22 3l5.6 12.6L41 17l-10 9.300 2.800 13.700L22 33l-11.800 7L13 26.300 3 17l13.400-1.400Z" fill="#e2ad4b"/>',
 luna:'<path d="M27 4A18 18 0 1 0 40 29 15 15 0 0 1 27 4Z" fill="#8fb0dd"/>',
 sol:`<g fill="#e07a34">${veces(8,i=>`<path d="M22 0l4 9h-8Z" transform="rotate(${i*45} 22 22)"/>`)}<circle cx="22" cy="22" r="11"/></g>`,
 cometa:'<path d="M4 40Q10 22 24 14l6 7Q20 32 4 40Z" fill="#7fc4c0"/><circle cx="30" cy="14" r="9.500" fill="#d9fffb" stroke="#4d9d99" stroke-width="2.500"/>',
 hoja:'<path d="M6 38Q2 10 38 5 42 38 14 34Z" fill="#3f9d68"/><path d="M6 40Q16 22 30 14" stroke="#1d5c3b" stroke-width="3" fill="none"/>',
 gota:'<path d="M22 3Q38 22 36 30a14 13 0 0 1-28 0Q7 22 22 3Z" fill="#3f78c9"/><path d="M15 30q1 6 7 7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
 claror:'<path d="M22 4Q36 18 34 28a12 12 0 0 1-24 0Q10 20 17 15q0 6 4 7Q26 14 22 4Z" fill="#e8862f"/>',
 desvela:'<path d="M2 22Q22 0 42 22 22 44 2 22Z" fill="#fff" stroke="#2b1226" stroke-width="3"/><circle cx="22" cy="22" r="8" fill="#2f7d5b"/><circle cx="22" cy="22" r="3.500" fill="#2b1226"/>',
 ingravida:'<path d="M6 40Q6 12 38 4 40 26 14 32Z" fill="#8fb0dd"/><path d="M4 42Q14 24 30 13M14 30l1-9M20 24l1-9M20 27l9 0" stroke="#2b1226" stroke-width="2.500" fill="none"/>'};
const signo=(k,n='')=>`<svg viewBox="0 0 44 44" role="img" aria-label="${n||k}">${SIGNO[k]}</svg>`;
const OBJ={varita:'Varita',llaveP:'Llave de bronce',llaveI:'Llave verde',llaveO:'Llave estrellada',caballo:'Caballo de ajedrez',pocion:'Poción de brote'};
const icono=n=>`<img src="${src(n)}" alt="">`;
const selloSvg=k=>`<svg viewBox="0 0 44 44" role="img" aria-label="${k}">${img('sello-'+k,0,0,44)}</svg>`;
const GENTE=[['Aldara','La varita la tiene Celia.'],['Bruno','Yo no tengo ninguna varita.'],['Celia','La tiene Dimas, seguro.'],['Dimas','Celia está mintiendo.']];
/* gato grabado en el dorso de los sellos */
const GATO='<path d="M-12 30Q-20 6-9-8l-3-15 9 7h6l9-7-3 15Q20 6 12 30Z" fill="#17101c"/><path d="M12 28q18 2 16-14" stroke="#17101c" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#f4d23c"><ellipse cx="-4.5" cy="-9" rx="2.9" ry="3.2"/><ellipse cx="4.5" cy="-9" rx="2.9" ry="3.2"/></g><path d="M-4.5-12v6M4.5-12v6" stroke="#17101c" stroke-width="1.3"/>';
const flor=o=>o?img('flor1',-47,-47,94):img('flor0',-46,-46,92);
/* planetario: el disco es foto y los planetas giran encima; o = posición (0 a 7) de cada planeta */
const RADIO=[56,95,136],planetas=o=>o.map((p,i)=>{const a=p*Math.PI/4,r=[14,17,20][i];return img('planeta'+i,+(RADIO[i]*Math.sin(a)-r).toFixed(1),+(-RADIO[i]*Math.cos(a)-r).toFixed(1),r*2)}).join('');
const orbitas=o=>`<clipPath id="cd"><circle r="181"/></clipPath><g clip-path="url(#cd)">${img('disco',-182,-182,364)}</g>${planetas(o)}`;
/* el hechizo escondido en el cielo: cinco estrellas de menor a mayor */
const PASO=k=>[k%3*60,(k/3|0)*60];
function cielo(){const r=azar(77);const con=(x,y,p,z)=>`<g transform="translate(${x} ${y})">${p.map((q,i)=>i?`<path d="M${p[i-1]}L${q}" stroke="#8fa0d8" stroke-width="1.200" opacity=".5"/>`:'').join('')}${p.map((q,i)=>`<circle cx="${q[0]}" cy="${q[1]}" r="${z[i]}" fill="#fff"/>`).join('')}</g>`;
 return `<g fill="#fff" opacity=".5">${veces(150,()=>`<circle cx="${(r()*1300-450).toFixed(0)}" cy="${(r()*900-300).toFixed(0)}" r="${(.6+r()).toFixed(1)}"/>`)}</g>${con(120,70,[[0,40],[60,10],[120,50],[180,0]],[4,4,4,4])}${con(-330,-160,[[0,0],[40,60],[110,50],[90,-20],[0,0]],[5,3,5,3,5])}${con(-300,360,[[0,0],[70,20],[130,-20]],[3,6,3])}${con(560,-170,[[0,0],[30,70],[90,90],[150,60]],[4,3,4,3])}
 <g transform="translate(560 350)"><g transform="translate(42 -72) scale(.950)" fill="none" stroke="#8fa0d8" stroke-width="4" opacity=".8"><circle cx="13" cy="14" r="7"/><path d="m18 19 16 16m-5-5 5-5m-10 0 4-4"/></g>${veces(9,k=>HECHIZO.desvela.includes(k)?'':`<circle cx="${PASO(k)[0]}" cy="${PASO(k)[1]}" r="2" fill="#6f7ab0"/>`)}${HECHIZO.desvela.map((k,i)=>`<circle cx="${PASO(k)[0]}" cy="${PASO(k)[1]}" r="${[3,5.500,8.500,12,16][i]}" fill="#bfe3ff"/>`).join('')}</g>`}
const runa=(h,t='#8a3b2a')=>`<svg viewBox="-24 -24 168 168" role="img" aria-label="Trazo sobre nueve puntos">${veces(9,k=>`<circle cx="${PASO(k)[0]}" cy="${PASO(k)[1]}" r="5" fill="#2b1226" opacity=".45"/>`)}<polyline points="${HECHIZO[h].map(k=>PASO(k).join()).join(' ')}" fill="none" stroke="${t}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${PASO(HECHIZO[h][0])[0]}" cy="${PASO(HECHIZO[h][0])[1]}" r="12" fill="${t}"/></svg>`;
function balanzas(suelta){const C=[['sol sol','luna luna luna'],['sol','luna hoja hoja'],['gota hoja','luna luna'],['sol hoja','7']];
 const lado=(l,x)=>l==='7'?`<path d="M${x-17} 66l5-28h24l5 28Z" fill="#4b3e52"/><text x="${x}" y="61" font-size="20" font-weight="700" text-anchor="middle" fill="#fff" font-family="Alegreya Sans,sans-serif">7</text>`:l.split(' ').map((k,i,a)=>en(x-a.length*13+i*26,41,.57,SIGNO[k])).join('');
 const g=C.map((c,i)=>`<g transform="translate(${i%2*240} ${(i/2|0)*148})"><path d="M120 26v104M84 134h72M56 30h128" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round"/><path d="M58 30L18 68M58 30l38 38M182 30l-38 38M182 30l40 38" stroke="#7a4a2a" stroke-width="1.5"/><path d="M14 68h84q-10 18-42 18T14 68ZM142 68h84q-10 18-42 18t-42-18Z" fill="#b9812c"/>${lado(c[0],56)}${lado(c[1],184)}</g>`).join('');
 return suelta?g:`<svg class="pic" viewBox="0 0 480 300" role="img" aria-label="Cuatro balanzas en equilibrio. Dos soles igualan a tres lunas. Un sol iguala a una luna y dos hojas. Una gota y una hoja igualan a dos lunas. Un sol y una hoja igualan a una pesa de siete.">${g}</svg>`}


/* ---------- salas ---------- */
const lienzo=(n,c,d)=>`<svg viewBox="0 0 1200 700" role="group" aria-label="${n}"><defs><radialGradient id="luzv"><stop stop-color="#ffc56b" stop-opacity=".42"/><stop offset="1" stop-color="#ffc56b" stop-opacity="0"/></radialGradient><linearGradient id="mi"><stop stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient><linearGradient id="md"><stop stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><path d="${box(-3000,-1,4400,701)}" fill="${c}"/><g transform="translate(-216.67 0) scale(.9899 1)">${d}<g pointer-events="none"><path d="${box(-1,-1,90,701)}" fill="url(#mi)"/><path d="${box(1560,-1,1651,701)}" fill="url(#md)"/></g></g></svg>`;
const luz=(...p)=>p.map(([x,y,r=95],i)=>`<circle class="brilla" style="animation-delay:-${i*.7}s" cx="${x}" cy="${y}" r="${r}" fill="url(#luzv)"/>`).join('');
/* los gatos salen en las fotos; estas son sus zonas. Su número es la clave del reloj: no quitar ni tapar ninguno */
const GATOS={hall:[[516,516,606,566],[1130,470,1174,534],[1282,205,1314,239]],bib:[[316,138,388,172],[596,488,638,535],[1058,256,1088,300],[1240,296,1322,335],[1195,610,1306,672]],
 poc:[[378,211,442,254]],inv:[[638,338,686,397],[554,565,607,633],[994,615,1082,668],[1351,358,1428,394]],obs:[[766,566,822,636],[1260,584,1352,633]],torre:[]};
const gatos=s=>GATOS[s].map(g=>hot('gato','Gato negro',box(...g))).join('');
const LIBROX=i=>673+i*42.6;
const DIBUJO={
hall(){const f=S.f,ab=S.ab;return lienzo('Vestíbulo de la escuela','#0d0a09',`${foto('hall')}${ab.poc?foto('sin-poc'):''}${ab.inv?foto('sin-inv'):''}${ab.obs?foto('sin-obs'):''}${f.espejo?foto('espejo'):''}
 ${ab.torre?['estrella','luna','sol','cometa'].map((k,i)=>img('sello-'+k,[766,827][i%2],[222,291][i>1?1:0],57,58)).join(''):''}${luz([512,308],[1135,308])}
 ${hot('puertaB','Puerta de la biblioteca','M264 519V320Q270 238 345 236 420 238 426 320V519Z')}${hot('puertaP','Puerta del aula de pociones','M611 519V400Q616 328 671 326 726 328 731 400V519Z')}${hot('torre','Gran puerta de la torre','M744 519V190Q752 112 825 110 898 112 906 190V519Z')}
 ${hot('puertaI','Puerta del invernadero','M940 527V400Q945 322 1000 318 1062 322 1066 400V527Z')}${hot('puertaO','Escalera del observatorio','M1225 519V320Q1232 240 1305 238 1380 240 1386 320V519Z')}
 ${hot('retratos','Cuatro retratos',box(277,84,434,175)+box(587,84,741,175))}${hot('espejo','Espejo antiguo','M935 196a60 107 0 1 0 120 0a60 107 0 1 0-120 0Z')}${hot('ventana','Ventana','M1192 228V110Q1200 8 1276 4 1354 8 1362 110V228Z')}${hot('banco','Banco',box(415,556,620,620))}${gatos('hall')}`)},
bib(){const l=S.f.luz,f=S.f;return lienzo('Biblioteca','#0a0706',`${foto(l?'bib':'bib-oscura')}${l?S.w.libros.map((c,i)=>img('libro-'+c,LIBROX(i),320,37.5,100)).join('')+(f.caballo?foto('b-roto'):S.w.cab?foto('b-caballo'):'')+luz([796,40],[841,60],[886,68],[930,60],[974,40]):''}${luz([443,398])}
 ${hot('libros','Estante de los seis libros',box(634,299,1130,436))}${hot('ajedrez','Mesa de ajedrez',box(724,482,1006,556)+box(800,556,935,650))}${hot('lampara','Gran lámpara','M785 30L885 0 985 30V100Q885 135 785 100Z')}${hot('atril','Atril con un libro abierto','M426 388H606V468H545L575 645H455L485 468H426Z')}${gatos('bib')}`)},
poc(){const f=S.f;return lienzo('Aula de pociones','#060b0c',`${foto('poc')}${f.armario?foto('p-armario'):''}${f.tubos?foto('p-caldero')+foto('p-tubos'):''}<g transform="translate(613 138) scale(.315 .385)" opacity=".85">${balanzas(1)}</g>${luz([1027,276],[823,610,170])}
 ${hot('balanzas','Lámina con balanzas',box(593,120,785,271))}${hot('armario','Armario de ingredientes',box(1097,115,1366,560))}${hot('caldero','Caldero','M676 415Q820 380 974 415V480Q950 560 940 650H710Q700 560 676 480Z')}${hot('tubos','Tubos de esencias',box(290,400,603,628))}${gatos('poc')}`)},
inv(){const f=S.f;return lienzo('Invernadero','#0a1216',`${foto('inv')}${f.brote?foto('i-flor')+`<g transform="translate(417 312) scale(.42)">${runa('ingravida').replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`:''}${f.flores?foto('i-flores'):''}${f.maceta?foto('i-maceta'):''}
 ${hot('brote',f.brote?'Flor gigante':'Brote dormido',f.brote?box(356,254,520,636):box(378,474,488,636))}${hot('flores','Macizo de nueve flores',box(690,378,1028,610))}${hot('mosaico','Mosaico del suelo','M710 660a155 42 0 1 0 310 0a155 42 0 1 0-310 0Z')}${hot('maceta',f.maceta?'Trampilla abierta':'Maceta de piedra',f.maceta?'M1090 236H1340V480H1395V646H1096V560L1130 480Z':'M1086 372H1318V500L1280 638H1130L1090 500Z')}${gatos('inv')}`)},
obs(){return lienzo('Observatorio','#080a14',`${foto('obs')}<g transform="translate(552 320)">${planetas(S.w.orbita)}</g>${luz([1328,418])}
 ${hot('orbita','Planetario de latón','M371 320a181 181 0 1 1 215 178V560L662 600V636H440V600L516 560V498A181 181 0 0 1 371 320Z')}${hot('telescopio','Telescopio','M862 552L1020 385 1145 294 1198 358 1080 450 1052 490 1120 645H935L985 500 905 574Z')}${hot('cartas','Mesa con mapas',box(1198,405,1412,494)+box(1212,494,1395,630))}${gatos('obs')}`)},
torre(){const f=S.f,n=S.w.ritual||0;return lienzo('Torre del reloj','#0c0706',`${foto('torre')}${f.reloj?foto('t-pendulo')+SOL.ritual.map((h,i)=>(i<n?`<circle cx="825" cy="${464+i*35}" r="18" fill="#fff6dc"/>`:'')+`<g transform="translate(811.500 ${451+i*35}) scale(.61)">${SIGNO[h]}</g>`).join(''):''}${luz([552,528],[590,556],[1059,556],[1097,528])}
 ${hot('reloj','Gran reloj','M644 590V195L700 130A145 145 0 0 1 950 130L1006 195V590H1028V630H623V590Z')}`)}};
const portada=on=>`<svg viewBox="0 0 1200 800" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">${img(on?'portada-dia':'portada-noche',0,0,1200,800)}</svg>`;
/* se descargan al empezar y se quedan en memoria para que las salas cambien sin parpadeo */
const TODAS=[...Object.keys(FOTOS),'disco','flor0','flor1','peon','portada-dia','portada-noche',...['ocre','marfil','verde','rojo','azul','negro'].map(c=>'libro-'+c),...[0,1,2].map(i=>'planeta'+i),...[0,1,2,3].map(i=>'retrato'+i),...['estrella','luna','sol','cometa'].map(k=>'sello-'+k),...Object.keys(OBJ)],memoria=[];
const precarga=()=>TODAS.forEach(n=>{const i=new Image();i.src=src(n);memoria.push(i)});
