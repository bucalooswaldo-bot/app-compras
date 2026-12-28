{
/* Códigos: cambia aquí la nevera (croissant=6, magdalena=4, cereza=1), la tarta y la palabra de la puerta */
const NEVERA='461', TARTA=['chocolate','nata','fresa','nata','pistacho'], PALABRA='HORNO';
const TECLAS={fresa:['#f58ba0','<path d="M22 39C8 28 4 20 7 13q6-8 15 1 9-9 15-1 3 7-15 26Z"/>'],chocolate:['#8a5136','<path d="M6 6h32v32H6Z"/>'],nata:['#fff6e2','<circle cx="22" cy="22" r="17"/>'],pistacho:['#a5cf6a','<path d="M22 2 42 22 22 42 2 22Z"/>']};
const croissant='<path d="M4 30Q4 8 22 7q18 1 18 23l-8-3q-2-7-10-7t-10 7Z" fill="#dc8d3a"/><path d="M14 10l3 12M30 10l-3 12M8 19l6 6M36 19l-6 6" stroke="#a85f1f" stroke-width="2.5" fill="none"/>';
const magdalena='<path d="M9 22h26l-5 18H14Z" fill="#c9476a"/><path d="M15 23l3 16M22 23v16M29 23l-3 16" stroke="#8e2745" stroke-width="2"/><path d="M5 23q-1-9 8-9 3-9 13-7 5 1 6 7 8 1 7 9Z" fill="#fff0d4"/>';
const cereza='<path d="M16 28Q18 12 32 6M30 30Q31 14 32 6" stroke="#4d7d38" stroke-width="3" fill="none"/><circle cx="14" cy="31" r="8.5" fill="#d6263f"/><circle cx="31" cy="33" r="8.5" fill="#d6263f"/><path d="M10 28q2-3 5-2M27 30q2-3 5-2" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>';
const OBJ={
 nota:['Nota de la abuela','<path d="M9 6h24v31H9Z" fill="#fffaf0"/><path d="M13 14h16M13 20h16M13 26h10" stroke="#b23a5c" stroke-width="2"/>'],
 llave:['Llave dorada','<g fill="none" stroke="#f2bd45" stroke-width="4"><circle cx="13" cy="14" r="7"/><path d="m18 19 16 16m-5-5 5-5m-10 0 4-4"/></g>'],
 receta:['Receta','<path d="M7 5h28v33H7Z" fill="#fff6e2"/><path d="M7 5h28v8H7Z" fill="#d23b66"/><path d="M12 19h18M12 25h18M12 31h12" stroke="#4a2030" stroke-width="2"/>']};
const PISTAS={
 nevera:['La pizarra es una suma de dulces. Empieza por la primera línea, que solo tiene croissants.','Croissant 6, magdalena 4 y cereza 1. En la nevera el orden es magdalena, croissant, cereza: 461.'],
 vitrina:['En la nevera había algo que abre otra cosa. Busca una cerradura.','Elige la llave dorada y toca la vitrina del mostrador.'],
 caja:['La abuela cuenta en su nota cómo se monta una tarta. ¿Y qué esconde su retrato?','Aparta el retrato y pulsa en la caja fuerte: chocolate, nata, fresa, nata, pistacho.'],
 puerta:['La nota de la abuela también explica cómo leer una receta. Fíjate en lo primero de cada línea.','Las iniciales de los ingredientes forman HORNO. Esa es la palabra de la puerta.']};
const mini=(d,x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${d}</g>`;
const C=c=>TECLAS[c][0];
function pizarra(k){const T=(x,y,t)=>`<text x="${x}" y="${y}" fill="#fff" font-family="Chango,Rockwell,serif" font-size="26">${t}</text>`;
 return `<g transform="scale(${k})"><path d="${box(0,0,250,180)}" fill="#7c4a2d"/><path d="${box(9,9,232,162)}" fill="#2d4b45"/>${mini(croissant,26,20,.9)}${T(74,48,'+')}${mini(croissant,100,20,.9)}${T(150,48,'= 12')}${mini(croissant,26,70,.9)}${T(74,98,'+')}${mini(magdalena,100,70,.9)}${T(150,98,'= 10')}${mini(magdalena,26,120,.9)}${T(76,148,'−')}${mini(cereza,100,120,.9)}${T(150,148,'= 3')}</g>`}
const CAPA=[616,548,484,414,346]; /* altura de cada capa en la foto, de abajo arriba */
function tarta(){return `<image href="img/tarta.webp" width="930" height="780"/>${TARTA.map((c,i)=>`<path d="M630 ${CAPA[i]}h150" stroke="#4a2030" stroke-width="3"/><circle cx="812" cy="${CAPA[i]}" r="31" fill="#fffaf0"/><g transform="translate(790 ${CAPA[i]-22})" fill="${C(c)}" stroke="#4a2030" stroke-width="2">${TECLAS[c][1]}</g>`).join('')}`}
function sala(){
 return `<svg viewBox="0 0 1200 700" role="group" aria-label="Obrador de la pastelería">
 ${foto('p-base')}${S.nota?foto('p-nota'):''}${S.retrato?foto('p-retrato'):''}${S.vitrina?foto('p-vitrina'):''}${S.nevera?foto('p-nevera'):''}${S.caja?foto('p-caja'):''}${marco('#4a1e2e')}
 ${hot('puerta','Puerta de la calle',`<path d="${box(88,340,88,26)}" fill="#f7ecd8"/><path d="${box(90,342,84,22)}" fill="none" stroke="#7c2743" stroke-width="1.5"/><text x="132" y="358" text-anchor="middle" font-family="Cabin,sans-serif" font-weight="700" font-size="15" fill="#4a2030">Cerrado</text>`,box(45,148,175,401))}
 ${hot('pizarra','Pizarra','',box(249,90,251,181))}${hot('ventana','Ventana','',box(535,56,210,184))}
 ${S.retrato?hot('caja','Caja fuerte','',S.caja?box(812,76,188,174):box(804,72,160,204)):''}
 ${hot('retrato','Retrato de la abuela','',S.retrato?box(816,286,136,98):box(802,70,172,178))}
 ${S.nota?'':hot('nota','Papel sobre el mostrador','',box(396,346,78,44))}
 ${hot('vitrina','Vitrina','','M562 390v-22h12v-60q6-58 66-64 4-12 20-12t20 12q60 6 66 64v60h12v22Z')}${hot('horno','Horno','',box(808,380,169,192))}
 ${hot('nevera','Nevera','',S.nevera?'M1012 146h170v180h56v284h-20l-28-36h-160l-28 14V330h10Z':'M1008 176q0-30 30-30h110q30 0 30 30v394H1008Z')}
 </svg>`}
Salas.push({titulo:'La receta robada',
 intro:'La pastelería abre en un rato y alguien ha encerrado a su aprendiz dentro, que eres tú, para llevarse la receta de la abuela. Encuéntrala antes y sal a la calle.',
 inicio:'Estás en el obrador y la puerta no se abre. Toca lo que te llame la atención.',
 victoria:'La receta está a salvo y la pastelería abre a su hora.',derrota:'El ladrón ha vuelto por la receta antes de que la encontraras.',
 colores:{deep:'#6b1f39',slot:'#8f3553',wall:'#f7b3bf',cream:'#fff1e2',paper:'#fff1e2',red:'#c22d57',brass:'#f2bd45',ink:'#4a2030',ink2:'#7c2743',tit:'Chango'},viento:.006,
 nuevo:()=>({nota:0,nevera:0,vitrina:0,retrato:0,caja:0}),
 objetos:OBJ,pistas:PISTAS,sala,fotos:['p-base','p-nota','p-retrato','p-vitrina','p-nevera','p-caja','tarta'],portada:()=>cartel('pasteleria'),usables:['puerta','nevera','vitrina','caja','horno','retrato'],
 paso(){return !S.nevera?'nevera':!S.vitrina?'vitrina':!S.caja?'caja':'puerta'},
 candados:{
  nevera:{titulo:'Nevera',texto:'La abuela cerraba la nevera con candado. Sobre cada rueda hay un dulce dibujado.',iconos:[magdalena,croissant,cereza],ruedas:Array(3).fill('0123456789'),sol:NEVERA,
   abre(){S.nevera=1;coge('llave');di('La nevera se abre. Entre la mantequilla hay una llave dorada. Elígela abajo y luego toca dónde quieres usarla.')}},
  puerta:{titulo:'Puerta de la calle',texto:'Una cerradura de cinco letras. En el marco pone: «Quien sabe leer una receta sabe salir de aquí».',ruedas:['MHCPTL','EAOIUR','NLSRDT','TRLSNC','AEISOU'],sol:PALABRA,abre(){gana()}}},
 paneles:{caja:{titulo:'Caja fuerte',texto:'Cuatro botones de sabores y cinco luces. En la tapa pone: «Como mi tarta».',teclas:TECLAS,sol:TARTA,mal:'Las luces se apagan. No era ese orden.',
   abre(){S.caja=1;coge('receta');di('La caja fuerte se abre. ¡Aquí está la receta de la abuela! Tócala abajo para leerla.')}}},
 vistas:{
  nota:['Nota de la abuela',()=>`<div class="hoja"><p>«Dos consejos para quien herede mi obrador.</p><p>Uno: una tarta se monta siempre de abajo arriba, nunca al revés.</p><p>Dos: en mis recetas lo importante va al principio. Al principio de cada línea, quiero decir.»</p></div>`],
  pizarra:['Pizarra',()=>`<svg class="pic" viewBox="0 0 250 180" role="img" aria-label="Croissant más croissant, 12. Croissant más magdalena, 10. Magdalena menos cereza, 3.">${pizarra(1)}</svg><p>Cada dulce vale siempre lo mismo.</p>`],
  vitrina:['Vitrina',()=>`<svg class="pic" viewBox="0 0 930 780" role="img" aria-label="Tarta de cinco capas. De abajo arriba: ${TARTA.join(', ')}">${tarta()}</svg><p>La tarta de la casa, con sus cinco capas a la vista: ${Object.keys(TECLAS).join(', ').replace(/, (\w+)$/,' y $1')}. Alguna se repite.</p>`],
  receta:['Tarta de la casa',()=>`<div class="hoja"><ul><li><span>Huevos</span><b>4</b></li><li><span>Orejones</span><b>100 g</b></li><li><span>Ralladura de limón</span><b>1 cucharada</b></li><li><span>Nata</span><b>250 ml</b></li><li><span>Obleas</span><b>12</b></li></ul></div><p>La letra es de la abuela.</p>`]},
 toca:{
  puerta(){abre('puerta')},pizarra(){abre('pizarra')},
  ventana(){di('Está amaneciendo. La ventana es demasiado pequeña y por ahí no se sale.')},
  nota(){if(S.nota)return;S.nota=1;coge('nota');di('Guardas la nota de la abuela. Puedes releerla abajo.');abre('nota')},
  nevera(){S.nevera?di('Mantequilla, leche y fruta. Nada más que te sirva.'):abre('nevera')},
  vitrina(){if(S.vitrina)return abre('vitrina');if(sel==='llave'){quita('llave');S.vitrina=1;bien();di('La llave gira y levantas la tapa. Debajo está la tarta de la casa.');return abre('vitrina')}di('La vitrina tiene una tapa que no deja ver lo que hay dentro. La cerradura es dorada.')},
  retrato(){if(S.retrato)return di('La abuela te mira con paciencia desde encima del horno.');S.retrato=1;di('Apartas el retrato. ¡Detrás hay una caja fuerte!')},
  caja(){S.caja?di('La caja fuerte está vacía.'):abre('caja')},
  horno(){di('Dos croissants dorándose. Huelen de maravilla, pero no te ayudan a salir.')}}
});
}
