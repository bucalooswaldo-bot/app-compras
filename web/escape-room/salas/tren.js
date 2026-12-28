{
/* Códigos: el orden de las ciudades abre el maletín; la hora de llegada abre la caja del freno */
const ORDEN=['Roma','París','Lisboa','Viena'], PESO={'París':2,Viena:4,Roma:7,Lisboa:9}, FRENO='2350';
const MALETA={Roma:['#d9583b','#a8391f'],Viena:['#3f8f6b','#28684b'],'París':['#3d7fb0','#275c85'],Lisboa:['#e3b04a','#b17f1e']};
const MALETIN=ORDEN.map(c=>PESO[c]).join('');
const OBJ={
 billete:['Postal','<path d="M4 10h34v24H4Z" fill="#fff3da"/><path d="M26 14h8v8h-8Z" fill="#d9583b"/><path d="M8 17h13M8 22h13M8 27h22" stroke="#5a3d57" stroke-width="2"/>'],
 cuaderno:['Libreta del revisor','<path d="M8 5h26v33H8Z" fill="#2c3f6b"/><path d="M8 5h6v33H8Z" fill="#1c2a4a"/><path d="M18 12h12v8H18Z" fill="#f4d9a8"/>'],
 palanca:['Palanca roja','<path d="M19 14h6v24h-6Z" fill="#c3ccd4"/><circle cx="22" cy="11" r="8" fill="#e0452f"/>']};
const PISTAS={
 maletin:['La postal pide que hagas algo con la lámpara. Después, mira las etiquetas de las maletas.','A oscuras se lee: Roma, París, Lisboa, Viena. Sus pesos son 7, 2, 9 y 4, así que el maletín se abre con 7294.'],
 freno:['La libreta del revisor dice qué hora abre la caja. Tendrás que calcularla con el cartel de horarios.','21:40 más 45 min, más 10 de parada, más 1 h 15 min son las 23:50. El código es 2350.'],
 palanca:['A la caja del freno le falta una pieza que ya llevas encima.','Elige la palanca roja y toca la caja del freno.'],
 puerta:['El tren está parado. Ya puedes bajar.','Toca la puerta.']};
/* Los postes pasan por detrás del cristal hasta que se tira del freno. */
const postes=()=>`<defs><clipPath id="tvent"><path d="M472 137H596V340H458ZM607 137H724L748 340H607Z"/></clipPath><filter id="tmov" x="-5%" width="110%"><feGaussianBlur stdDeviation="5 0"/></filter></defs><g clip-path="url(#tvent)" pointer-events="none"><g class="via" style="animation-duration:1.5s" fill="#2a1522" opacity=".72" filter="url(#tmov)">${[0,1,2,3].map(i=>`<path d="${box(i*400+440,120,9,230)}"/><path d="${box(i*400+416,150,57,7)}"/><path d="M${i*400+560} 350l34-92 16 40 22-58 40 110Z"/>`).join('')}</g></g>`;
function sala(){const o=S.oscuro;
 return `<svg viewBox="0 0 1200 700" role="group" aria-label="Compartimento del tren">
 ${foto('t-base')}${S.parado?'':postes()}${S.postal?foto('t-postal'):''}${S.maletin?foto('t-maletin'):''}${S.freno?foto('t-freno'):''}${S.parado?foto('t-puerta')+foto('t-palanca'):''}${marco('#1a0a08')}
 ${o?`<defs><radialGradient id="tosc" gradientUnits="userSpaceOnUse" cx="605" cy="240" r="420"><stop stop-color="#0d0718" stop-opacity=".66"/><stop offset="1" stop-color="#0d0718" stop-opacity=".88"/></radialGradient><filter id="tbri" x="-10%" y="-80%" width="120%" height="260%"><feGaussianBlur stdDeviation="6"/></filter></defs><path pointer-events="none" d="${box(-3000,-1,7200,702)}" fill="url(#tosc)"/><path pointer-events="none" d="M561 54Q564 8 607 6q43 2 48 48Z" fill="#0d0718" opacity=".8"/><g pointer-events="none" font-family="Limelight,Rockwell,serif" font-size="30" fill="#a8ffd0" text-anchor="middle">${['filter="url(#tbri)"',''].map(f=>`<text x="607" y="84" ${f}>${ORDEN.join('  ·  ')}</text>`).join('')}</g>`:''}
 ${hot('ventana','Ventanilla','',box(402,96,406,304))}
 ${hot('m_Roma','Maleta roja','',box(76,98,130,94))}${hot('m_Viena','Maleta verde','',box(220,102,156,90))}${hot('m_París','Maleta azul','',box(818,106,90,86))}${hot('m_Lisboa','Maleta amarilla','',box(909,98,102,94))}
 ${hot('cartel','Cartel de horarios','',box(101,234,149,146))}${hot('gorra','Chaqueta del revisor','',box(260,212,114,180))}${hot('asiento','Asiento izquierdo','',box(30,394,360,216))}${hot('asiento2','Asiento derecho','',box(802,394,232,216))}
 ${hot('maletin','Maletín','',S.maletin?box(546,340,146,112):box(550,376,122,78))}
 ${hot('freno','Caja del freno','',S.freno?box(840,230,196,150):box(842,230,136,150))}
 ${hot('puerta','Puerta del compartimento','',box(1032,110,158,474))}${hot('lampara','Lámpara del techo','',box(552,-10,112,72))}
 </svg>`}
const etiqueta=c=>`<svg class="pic" viewBox="0 0 260 130" role="img" aria-label="Etiqueta: ${c}, ${PESO[c]} kilos"><path d="${box(0,0,260,130)}" fill="${MALETA[c][0]}"/><path d="${box(0,0,16,130)}" fill="${MALETA[c][1]}"/><path d="M56 24h150v82H56L34 65Z" fill="#fff3da"/><circle cx="56" cy="65" r="6" fill="${MALETA[c][1]}"/><text x="136" y="60" text-anchor="middle" font-family="Limelight,Rockwell,serif" font-size="28" fill="#3a1c38">${c}</text><text x="136" y="90" text-anchor="middle" font-family="Cabin,sans-serif" font-weight="700" font-size="22" fill="#3a1c38">${PESO[c]} kg</text></svg>`;
const mal_=c=>['Maleta de '+c,()=>etiqueta(c)+'<p>Está cerrada con llave, pero la etiqueta se lee bien.</p>'];
Salas.push({titulo:'El último tren',
 intro:'Te has dormido en un tren que ya no lleva maquinista y que corre hacia un puente cortado. La puerta del compartimento no se abre en marcha. Para el tren y baja.',
 inicio:'El tren no afloja y no hay nadie más en el vagón. Toca lo que te llame la atención.',
 victoria:'El tren se detiene a unos metros del puente y bajas al andén.',derrota:'Alguien en la estación ha desviado el tren a tiempo. Estás a salvo, pero no ha sido gracias a ti.',
 colores:{deep:'#3a1c38',slot:'#5d3459',wall:'#8c4a2f',cream:'#fff3da',paper:'#fff3da',red:'#c43a26',brass:'#e3b04a',ink:'#3a1c38',ink2:'#6d2f4d',tit:'Limelight'},viento:.07,
 nuevo:()=>({postal:0,oscuro:0,maletin:0,freno:0,parado:0}),
 objetos:OBJ,pistas:PISTAS,sala,fotos:['t-base','t-postal','t-maletin','t-freno','t-puerta','t-palanca'],portada:()=>cartel('tren'),usables:['puerta','freno','maletin','cartel','ventana','asiento2'],
 paso(){return !S.maletin?'maletin':!S.freno?'freno':!S.parado?'palanca':'puerta'},
 candados:{
  maletin:{titulo:'Maletín',texto:'Cuatro ruedas con números. Encima, cuatro maletas grabadas en fila y la palabra «peso».',ruedas:Array(4).fill('0123456789'),sol:MALETIN,
   abre(){S.maletin=1;coge('palanca','cuaderno');di('El maletín se abre. Dentro hay una palanca roja y la libreta del revisor. Toca la libreta para leerla.')}},
  freno:{titulo:'Caja del freno',texto:'La caja está cerrada con cuatro ruedas. Una pegatina dice: «Solo personal del tren».',ruedas:Array(4).fill('0123456789'),sol:FRENO,
   abre(){S.freno=1;di('La caja se abre. Dentro está el mecanismo del freno, pero le falta la palanca.')}}},
 vistas:{
  billete:['Postal',()=>`<div class="hoja"><p>«Mi ruta por Europa la escribí con pintura que solo brilla a oscuras.</p><p>Si apagas la lámpara, sabrás en qué orden viajé. Mis maletas viajan conmigo, y cada una pesa lo que pesa.»</p></div>`],
  cuaderno:['Libreta del revisor',()=>`<div class="hoja"><p><b>Turno de noche.</b> Cambio cada día el código de la caja del freno.</p><p>Hoy es la hora de llegada a Puerto Viejo, con sus cuatro cifras. Salimos con puntualidad.</p></div>`],
  cartel:['Horarios',()=>`<div class="hoja"><ul><li><span>Salida de Estación Norte</span><b>21:40</b></li><li><span>Trayecto hasta Río Seco</span><b>45 min</b></li><li><span>Parada en Río Seco</span><b>10 min</b></li><li><span>Trayecto hasta Puerto Viejo</span><b>1 h 15 min</b></li><li><span>Llegada a Puerto Viejo</span><b>borrada</b></li></ul></div><p>Alguien ha frotado la última línea hasta que no se lee.</p>`],
  m_Roma:mal_('Roma'),m_Viena:mal_('Viena'),'m_París':mal_('París'),m_Lisboa:mal_('Lisboa')},
 toca:{
  puerta(){if(S.parado)return gana();mal();di('Bloqueada. El piloto rojo avisa: la puerta no se abre con el tren en marcha.')},
  ventana(){di(S.parado?'El paisaje se ha quedado quieto. El puente cortado está justo delante.':'Los postes pasan a toda velocidad. La ventanilla no se abre.')},
  lampara(){S.oscuro=S.oscuro?0:1;di(S.oscuro?'Apagas la lámpara. Encima de la ventanilla brillan unas letras verdes.':'Enciendes la lámpara. Las letras desaparecen.')},
  asiento(){if(S.postal)return di('Terciopelo gastado. No queda nada encima.');S.postal=1;coge('billete');di('En el asiento había una postal. Puedes releerla abajo.');abre('billete')},
  asiento2(){di('Miras entre los cojines. Solo hay migas.')},
  gorra(){di('La chaqueta del revisor. Los bolsillos están vacíos: debió de guardar sus cosas en el maletín.')},
  cartel(){abre('cartel')},maletin(){S.maletin?di('El maletín está vacío.'):abre('maletin')},
  m_Roma(){abre('m_Roma')},m_Viena(){abre('m_Viena')},'m_París'(){abre('m_París')},m_Lisboa(){abre('m_Lisboa')},
  freno(){if(S.parado)return di('El freno está echado.');if(!S.freno)return abre('freno');if(sel==='palanca'){quita('palanca');S.parado=1;bien();return di('Encajas la palanca y tiras con fuerza. ¡El tren se detiene y el piloto de la puerta cambia a verde!')}di('Falta la palanca del freno.')}}
});
}
