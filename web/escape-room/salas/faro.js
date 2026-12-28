{
const HORA='435', PALABRA='BRISA', SEC=['blanco','rojo','azul','rojo','verde'];
const LUZ={rojo:['#f0503f','<path d="M22 5 40 38H4Z"/>'],verde:['#43c178','<path d="M6 6h32v32H6Z"/>'],blanco:['#ffffff','<circle cx="22" cy="22" r="17"/>'],azul:['#58a9f2','<path d="M22 2 42 22 22 42 2 22Z"/>']};
const OBJ={
 nota:['Nota','<path d="M9 6h24v31H9Z" fill="#fff6de"/><path d="M13 14h16M13 20h16M13 26h10" stroke="#8a7a58" stroke-width="2"/>'],
 llave:['Llave pequeña','<g fill="none" stroke="#e7bd62" stroke-width="4"><circle cx="13" cy="14" r="7"/><path d="m18 19 16 16m-5-5 5-5m-10 0 4-4"/></g>'],
 destornillador:['Destornillador','<path d="m6 11 5-5 13 13-5 5Z" fill="#e5493a"/><path d="m21 22 14 14" stroke="#dfe8e6" stroke-width="4"/>'],
 libro:['Libro de señales','<path d="M7 6h28v31H7Z" fill="#2866a8"/><path d="M7 6h5v31H7Z" fill="#174474"/><path d="M17 13h12v9H17Z" fill="#fff"/><path d="M23 13h6v9h-6Z" fill="#e5493a"/>'],
 fusible:['Fusible','<path d="M10 14h22v14H10Z" fill="#dff1ec"/><path d="M4 12h9v18H4ZM29 12h9v18h-9Z" fill="#d6a748"/><path d="M13 21q8-7 16 0" stroke="#12292b" fill="none" stroke-width="2"/>'],
 manivela:['Manivela','<path d="M8 32h20V12h8" stroke="#c5d0ce" stroke-width="6" fill="none"/><path d="M4 26h8v12H4Z" fill="#e5493a"/>']};
const PISTAS={
 cajon:['El cajón espera una hora. ¿Quién te la puede decir en esta sala? Mira también en el abrigo.','El reloj está parado a las 4:35. El candado del cajón se abre con 435.'],
 alacena:['Lo que salió del cajón abre otra cosa. Elige el objeto abajo y luego toca un mueble.','Elige la llave pequeña y toca la alacena, a la derecha de la puerta.'],
 cofre:['Las cinco banderas del techo no son un adorno, y ahora tienes un libro para leerlas.','Las banderas dicen BRISA. Es la palabra que abre el cofre.'],
 tabla:['Algo cruje bajo tus pies. ¿Has mirado debajo de la alfombra?','Aparta la alfombra, elige el destornillador y toca la tabla suelta.'],
 maquina:['A la máquina le faltan dos piezas y ya las tienes.','Elige el fusible y toca la máquina. Haz lo mismo con la manivela.'],
 senal:['El cuaderno habla de un saludo. Observa el barco por la ventana.','La secuencia es: blanco, rojo, azul, rojo, verde.'],
 puerta:['La lámpara está encendida. Ya puedes irte.','Toca la puerta.']};
function flag(l){const W='#fff',B='#1d57a5',R='#e03a2c',Y='#ffd23c',K='#1a1a1a',r=(c,x=0,y=0,w=60,h=44)=>`<path fill="${c}" d="M${x} ${y}h${w}v${h}h${-w}Z"/>`;
 return {A:r(W,0,0,30)+`<path fill="${B}" d="M30 0h30L46 22 60 44H30Z"/>`,B:`<path fill="${R}" d="M0 0h60L46 22 60 44H0Z"/>`,D:r(Y)+r(B,0,11,60,22),H:r(W)+r(R,30,0,30),I:r(Y)+`<circle cx="30" cy="22" r="11" fill="${K}"/>`,L:r(Y)+r(K,30,0,30,22)+r(K,0,22,30,22),O:r(R)+`<path fill="${Y}" d="M0 0v44h60Z"/>`,P:r(B)+r(W,18,12,24,20),R:r(R)+r(Y,24,0,12)+r(Y,0,16,60,12),S:r(W)+r(B,18,12,24,20),T:r(R,0,0,20)+r(W,20,0,20)+r(B,40,0,20),X:r(W)+r(B,24,0,12)+r(B,0,16,60,12)}[l]}
const flagSvg=(l,n)=>`<svg viewBox="0 0 60 44" role="img" aria-label="${n}">${flag(l)}</svg>`;
const libroHtml=()=>`<div class="book">${[...'ABDHILOPRSTX'].map(l=>`<div>${flagSvg(l,'Bandera de la '+l)}${l}</div>`).join('')}</div>`;
const reloj=()=>`<circle r="56" fill="#7b3f27"/><circle r="47" fill="#fbf0d6"/>${Array.from({length:12},(_,i)=>`<path d="M0-44v${i%3?6:11}" stroke="#12292b" stroke-width="${i%3?2:4}" transform="rotate(${i*30})"/>`).join('')}<path d="M0 6v-30" stroke="#12292b" stroke-width="6" stroke-linecap="round" transform="rotate(137.5)"/><path d="M0 8v-46" stroke="#12292b" stroke-width="3.5" stroke-linecap="round" transform="rotate(210)"/><circle r="4" fill="#e5493a"/>`;
/* Farol del barco: tic() le cambia el color. */
const farol=(id,x,y,r)=>`<g id="${id}" fill="none" pointer-events="none"><circle cx="${x}" cy="${y}" r="${r*3}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r*1.8}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}"/></g>`;
function sala(){
 const on=S.luz,lista=on||S.fus&&S.man;
 return `<svg viewBox="0 0 1200 700" role="group" aria-label="Sala del farero"><defs><radialGradient id="glow"><stop stop-color="#ffd98a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>
 ${on?foto('f-luz'):foto('f-base')+(S.nota?foto('f-nota'):'')+(S.alacena?foto('f-alacena'):'')+(S.cofre?foto('f-cofre'):'')+(S.cajon?foto('f-cajon'):'')+(S.alfombra?foto('f-alfombra')+foto('f-rollo'):'')+(S.tabla?foto('f-tabla'):'')}${S.man?foto('f-manivela'):''}
 ${S.fus?'<g transform="translate(974 440) scale(.95)" stroke="#2b1810" stroke-width="1"><path d="M6 6h30v20H6Z" fill="#cfe5dc" opacity=".85"/><path d="M9 9h24v4H9Z" fill="#fff" opacity=".7" stroke="none"/><path d="M0 3h12v26H0ZM30 3h12v26H30Z" fill="#c9983c"/><path d="M12 17q9-7 18 0" fill="none" stroke="#5a3a12" stroke-width="2"/></g>':''}
 <g pointer-events="none">${Object.values(LUZ).map((v,i)=>`<circle cx="${1071+(i%2)*45}" cy="${327+(i>1)*39}" r="9.5" fill="${v[0]}" opacity="${lista?.95:.6}"/>${lista?`<circle cx="${1071+(i%2)*45}" cy="${327+(i>1)*39}" r="17" fill="${v[0]}" opacity=".25"/>`:''}`).join('')}<circle class="flame" cx="493" cy="342" r="95" fill="url(#glow)"/></g>
 ${marco('#081a1c')}
 ${hot('puerta','Puerta de salida','','M22 510V245a86 96 0 0 1 172 0v265Z')}
 ${hot('alacena','Alacena','',S.alacena?box(212,170,232,168):box(218,170,170,168))}
 ${hot('cofre','Cofre','',S.cofre?box(212,362,218,222):box(212,430,212,154))}
 ${hot('ventana','Ventana',farol('sigS',622,227,5),'M472 232a137 137 0 1 0 274 0a137 137 0 1 0-274 0Z')}
 ${hot('banderas','Cinco banderas colgadas','',box(394,8,416,78))}${hot('cajon','Cajón del escritorio','',box(526,430,174,56))}${hot('cuaderno','Cuaderno del farero','',box(554,376,154,42))}${hot('reloj','Reloj de pared','','M788 189a53 53 0 1 0 106 0a53 53 0 1 0-106 0Z')}${hot('abrigo','Impermeable amarillo','',box(788,254,116,234))}${hot('maquina','Máquina de la lámpara','','M936 250q0-30 106-30t106 30v300l32 46H920l16-46Z')}
 ${S.alfombra?hot('tabla',S.tabla?'Hueco en el suelo':'Tabla suelta','',S.tabla?box(508,584,178,72):box(404,570,340,98)):''}
 ${hot('alfombra','Alfombra','',S.alfombra?'M-8 516L250 540l34 20v64l-60 4L-8 580Z':'M405 633a219 46 0 1 0 438 0a219 46 0 1 0-438 0Z')}
 </svg>`}

let ult='';
Salas.push({titulo:'El faro apagado',
 intro:'Eres Marina y has crecido en este faro. La tormenta ha cortado la luz, la puerta se ha cerrado y un barco navega a ciegas hacia las rocas. Enciende la lámpara y sal.',
 inicio:'La puerta se ha cerrado de golpe. Toca lo que te llame la atención.',
 victoria:'El faro vuelve a brillar y el Aurora esquiva las rocas.',derrota:'El Aurora ha tenido que virar mar adentro. Tu luz no llegó a tiempo.',
 colores:{deep:'#0f3336',slot:'#1b4a4d',wall:'#1f5557',cream:'#f6e7c8',paper:'#f6e7c8',red:'#d93d2e',ink:'#12292b',ink2:'#28565a',tit:'"Stardos Stencil"'},viento:.05,
 nuevo:()=>({nota:0,cajon:0,alacena:0,cofre:0,alfombra:0,tabla:0,fus:0,man:0,luz:0}),
 objetos:OBJ,pistas:PISTAS,sala,fotos:['f-base','f-nota','f-alacena','f-cofre','f-cajon','f-alfombra','f-rollo','f-tabla','f-manivela','f-luz','barco'],portada:on=>cartel(on?'final':'faro'),usables:['puerta','cofre','cajon','alfombra','alacena','tabla','maquina'],
 paso(){if(S.luz)return'puerta';if(!S.cajon)return'cajon';if(!S.alacena)return'alacena';if(!S.cofre)return'cofre';if(!S.tabla)return'tabla';return S.fus&&S.man?'senal':'maquina'},
 candados:{
  cajon:{titulo:'Cajón del escritorio',texto:'Un candado de tres cifras. Alguien ha grabado en el latón: «Para Marina».',ruedas:Array(3).fill('0123456789'),sol:HORA,
   abre(){S.cajon=1;coge('llave','destornillador');di('¡Clac! En el cajón hay una llave pequeña y un destornillador. Elige un objeto abajo y luego toca dónde quieres usarlo.')}},
  cofre:{titulo:'Cofre',texto:'El cierre tiene cinco ruedas con letras.',ruedas:['TBPLSD','LAROTH','AOILPS','LTRSDA','OLSIAR'],sol:PALABRA,
   abre(){S.cofre=1;coge('fusible');di('El cofre se abre. Dentro hay un fusible envuelto en un paño.')}}},
 paneles:{maquina:{titulo:'Panel de la máquina',texto:'Cuatro botones de colores y cinco pilotos. La máquina espera una secuencia de cinco.',teclas:LUZ,sol:SEC,mal:'Los pilotos se apagan. No era esa secuencia.',
   abre(){S.luz=1;di('La máquina arranca y la gran lámpara se enciende. ¡El piloto de la puerta está en verde!')}}},
 vistas:{
 nota:['Nota del bolsillo',()=>`<p>«Marina, si alguna vez te quedas aquí a solas, lo que necesitas está en el cajón del escritorio.</p><p>El candado se abre con la hora en que naciste. Aquel día paré el reloj y nunca he querido volver a darle cuerda.»</p>`],
 cuaderno:['Cuaderno del farero',()=>`<p><b>3 de noviembre.</b> He guardado el fusible de repuesto en el cofre. La palabra la tengo colgada del techo, a la vista de todos, pero solo la lee quien conoce las señales.</p><p><b>9 de noviembre.</b> La manivela vuelve a estar en su escondite. Cruje al pisarla, y encima he puesto algo para que nadie tropiece.</p><p><b>14 de noviembre.</b> Con fusible y manivela, la máquina pide su secuencia. Nunca la apunto. El Aurora me saluda con ella todas las noches, empezando siempre después de la pausa larga.</p>`],
 reloj:['Reloj de pared',()=>`<svg class="pic" viewBox="-70 -62 140 124" role="img" aria-label="Reloj parado: la aguja corta entre las 4 y las 5, la larga en el 7">${reloj()}</svg><p>Está parado. Tiene polvo sobre las agujas: nadie las ha movido en años.</p>`],
 banderas:['Banderas',()=>`<p>Cinco banderas marineras colgadas en fila. ${S.inv.includes('libro')?'Con el libro delante puedes leerlas de izquierda a derecha.':'Seguro que significan algo, pero no sabes leerlas.'}</p><div class="flags">${[...PALABRA].map((l,i)=>flagSvg(l,'Bandera '+(i+1))).join('')}</div>${S.inv.includes('libro')?libroHtml():''}`],
 libro:['Libro de señales',()=>`<p>Cada bandera es una letra. Faltan algunas páginas.</p>${libroHtml()}`],
 ventana:['Ventana',()=>`<svg class="pic" viewBox="200 0 848 832" role="img" aria-label="Un barco en la tormenta hace señales de colores"><image href="img/barco.webp" width="1248" height="832"/>${farol('sigX',627,200,17)}</svg><p style="display:flex;align-items:center;gap:12px"><svg width="52" height="52" viewBox="0 0 44 44" style="flex:none;background:#12292b;border-radius:6px"><g id="sig"></g></svg>El Aurora, un carguero, espera frente a las rocas. Su farol se enciende y se apaga con distintos colores.</p>`],
},
 toca:{
 puerta(){if(S.luz)return gana();mal();di('Cerrada. El piloto rojo indica que la cerradura eléctrica no tiene corriente: hay que encender la lámpara del faro.')},
 alacena(){if(S.alacena)return di('Tarros vacíos y una lata de café. Ya no queda nada útil.');if(sel==='llave'){quita('llave');S.alacena=1;coge('libro');bien();return di('La llave gira. Dentro encuentras un libro de señales marítimas. Tócalo abajo para leerlo.')}clic();di('La alacena está cerrada. La cerradura es muy pequeña.')},
 cofre(){S.cofre?di('El cofre está vacío.'):abre('cofre')},
 ventana(){abre('ventana')},banderas(){abre('banderas')},cuaderno(){abre('cuaderno')},reloj(){abre('reloj')},
 cajon(){S.cajon?di('El cajón ya está vacío.'):abre('cajon')},
 abrigo(){if(S.nota)return di('Un impermeable todavía húmedo. Los bolsillos están vacíos.');S.nota=1;coge('nota');di('En el bolsillo del impermeable había una nota.');abre('nota')},
 alfombra(){if(S.alfombra)return di('La alfombra está enrollada a un lado.');S.alfombra=1;clic();di('Apartas la alfombra. Debajo hay una tabla sujeta con dos tornillos.')},
 tabla(){if(S.tabla)return di('El hueco está vacío.');if(sel==='destornillador'){quita('destornillador');S.tabla=1;coge('manivela');bien();return di('Sueltas los tornillos y levantas la tabla. Aquí estaba la manivela.')}clic();di('Los tornillos están bien apretados. Con las manos no podrás.')},
 maquina(){if(S.luz)return di('La máquina gira con un zumbido constante. La lámpara está encendida.');
  if(sel==='fusible'){quita('fusible');S.fus=1;bien();di(S.man?'El fusible encaja y el panel se ilumina.':'El fusible encaja. Todavía falta algo en el agujero de la derecha.')}
  else if(sel==='manivela'){quita('manivela');S.man=1;bien();di(S.fus?'La manivela encaja y el panel se ilumina.':'La manivela encaja, pero el panel sigue sin corriente. Falta el fusible.')}
  else if(!(S.fus&&S.man)){mal();return di(!S.fus&&!S.man?'La máquina de la lámpara. Falta un fusible y también una manivela.':S.fus?'Falta la manivela.':'Falta el fusible.')}
  if(S.fus&&S.man)abre('maquina')}},
 /* farol del barco: 5 destellos y pausa larga */
 tic(){const T=1300,p=performance.now()%(T*5+2800),i=Math.floor(p/T),c=i<5&&p%T<900?SEC[i]:'',k=c+!!$('sig')+(vista||'');
  for(const id of['sigS','sigX'])$(id)?.setAttribute('fill',c?LUZ[c][0]:'none');
  if(k!==ult&&$('sig'))$('sig').innerHTML=c?`<g fill="${LUZ[c][0]}">${LUZ[c][1]}</g>`:'';ult=k}
});
}
