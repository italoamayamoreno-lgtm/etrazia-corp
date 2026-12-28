// Dibuja el arte de una publicacion con la linea grafica de Etrazia (igual que la Oficina Etrazia).
// Uso: node arte.js datos.json salida.png   (datos.json = campo "arte" del borrador)
// Requiere: npm i @napi-rs/canvas @fontsource/inter @fontsource/montserrat
const fs=require('fs'),path=require('path');
const req=m=>require(require.resolve(m,{paths:[process.cwd(),__dirname]}));
const {createCanvas,loadImage,GlobalFonts}=req('@napi-rs/canvas');
const reg=(f,w,s,n)=>GlobalFonts.registerFromPath(path.join(path.dirname(require.resolve('@fontsource/'+f+'/package.json',{paths:[process.cwd(),__dirname]})),'files',`${f}-latin-${w}-${s}.woff2`),n);
reg('montserrat',800,'normal','M8');reg('montserrat',700,'normal','M7');reg('inter',500,'normal','I5');reg('inter',400,'italic','Ii');
const F=(w,s,it)=>`${s}px ${it?'Ii':w===800?'M8':w===700?'M7':'I5'}`;
function dibujarArte(g,a,F,logo){
  const W=1080,N='#0B1120',A='#D97706',C='#B87333',D='#1E293B',B='#CBD5E1';
  const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const T=(t,x,y,f,col,al,sp)=>{g.font=f;g.fillStyle=col;g.textAlign=al||'center';if(sp&&'letterSpacing' in g)g.letterSpacing=sp+'px';g.fillText(t,x,y);if(sp&&'letterSpacing' in g)g.letterSpacing='0px'};
  const partir=(t,w,f)=>{g.font=f;const r=[];let l='';String(t||'').split(/\s+/).filter(Boolean).forEach(p=>{const n=l?l+' '+p:p;if(l&&g.measureText(n).width>w){r.push(l);l=p}else l=n});if(l)r.push(l);return r};
  const ajustar=(t,w,max,tam,min,w8,it)=>{let s=tam,r;for(;;s-=2){r=partir(t,w,F(w8,s,it));g.font=F(w8,s,it);if((r.length<=max&&r.every(l=>g.measureText(l).width<=w))||s<=min)break}if(r.length>max||r.some(l=>g.measureText(l).width>w))throw new Error('Texto demasiado largo para la imagen: '+String(t).slice(0,60));return{r,s,f:F(w8,s,it)}};
  const bloque=(o,x,y,col,al,int)=>{o.r.forEach((l,i)=>T(l,x,y+i*o.s*(int||1.3),o.f,col,al));return y+(o.r.length-1)*o.s*(int||1.3)};
  const puntos=(Array.isArray(a.puntos)?a.puntos:[]).map(p=>typeof p==='string'?{titulo:'',texto:p}:{titulo:p.titulo||'',texto:p.texto||''});
  const formato=a.formato||(a.cifra?'cifra':puntos.length===4&&puntos.every(p=>p.titulo)?'tarjetas':puntos.length?'lista':'frase');
  R(0,0,W,1350,'#FFFFFF');
  const t1=ajustar(a.titular,940,3,58,42,800),t2=a.destacado?ajustar(a.destacado,940,2,58,42,800):null,sub=a.subtitulo?ajustar(a.subtitulo,780,2,28,22,400,true):null;
  const y1=292,fin1=y1+(t1.r.length-1)*t1.s*1.28,y2=fin1+t1.s*1.28,fin2=t2?y2+(t2.r.length-1)*t2.s*1.28:fin1,ys=fin2+82,finS=sub?ys+(sub.r.length-1)*sub.s*1.5:fin2;
  const H=Math.max(500,Math.round(finS+66));
  R(0,0,W,H,N);
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip();g.strokeStyle='rgba(184,115,51,.22)';g.lineWidth=2;for(const x of [0,W])for(const r of [130,195,260]){g.beginPath();g.arc(x,H-40,r,0,Math.PI*2);g.stroke()}g.restore();
  if(a.marca==='personal')T('ITALO AMAYA',544,130,F(800,44),'#F8FAFC','center',6);else if(logo)g.drawImage(logo,350,62,380,380*logo.height/logo.width);
  T(String(a.antetitulo||'').toUpperCase(),544,208,F(700,24),A,'center',8);
  bloque(t1,540,y1,'#F8FAFC','center',1.28);if(t2)bloque(t2,540,y2,A,'center',1.28);if(sub)bloque(sub,540,ys,B,'center',1.5);
  R(0,H,W,10,A);
  let y=H+10;
  const seccion=String(a.seccion||{tarjetas:'CÓMO APLICARLO',lista:'PASO A PASO',cifra:'EL DATO',frase:'LA IDEA CLAVE'}[formato]||'').toUpperCase();
  g.font=F(800,25);const ws=Math.min(g.measureText(seccion).width,600);T(seccion,540,y+66,F(800,25),N);R(60,y+57,(960-ws)/2-40,2,C);R(540+ws/2+40,y+57,(960-ws)/2-40,2,C);
  y+=96;const tope=1138,disp=tope-y;
  const caja=(x,yy,w,h)=>{g.fillStyle='#F8FAFC';g.strokeStyle=B;g.lineWidth=2;g.beginPath();g.roundRect(x,yy,w,h,18);g.fill();g.stroke()};
  const icono=(k,x,yy)=>{g.strokeStyle=A;g.lineWidth=3.5;g.lineCap='round';g.lineJoin='round';const P=p=>{g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](x+q[0],yy+q[1]));g.stroke()};
    if(k===0){g.beginPath();g.arc(x-4,yy-4,12,0,Math.PI*2);g.stroke();P([[5,5],[15,15]])}if(k===1)P([[-10,18],[-10,-18],[14,-11],[-10,-3]]);
    if(k===2){P([[-17,-7],[15,-7],[8,-14]]);P([[17,8],[-15,8],[-8,15]])}if(k===3)P([[-15,1],[-4,12],[16,-11]])};
  const circulo=(x,yy,r)=>{g.beginPath();g.arc(x,yy,r,0,Math.PI*2);g.fillStyle=N;g.fill();g.strokeStyle=A;g.lineWidth=4;g.stroke()};
  if(formato==='tarjetas'){
    const filas=Math.ceil(Math.min(puntos.length,4)/2),hueco=38,h=Math.min(230,(disp-hueco*filas-12*(filas-1))/filas);
    puntos.slice(0,4).forEach((p,i)=>{const sola=i===puntos.length-1&&i%2===0,x=sola?306:60+(i%2)*492,yy=y+hueco+Math.floor(i/2)*(h+hueco+12),cx=x+234;caja(x,yy,468,h);circulo(cx,yy,36);icono(i,cx,yy);
      const tt=ajustar(p.titulo,420,1,27,20,700);bloque(tt,cx,yy+72,C);R(x+24,yy+90,420,1,B);const tx=ajustar(p.texto,420,Math.max(1,Math.floor((h-104)/28)),22,18,500);bloque(tx,cx,yy+120,D,'center',1.27)});
  }else if(formato==='lista'){
    const n=Math.min(puntos.length,5),h=Math.min(150,(disp-14*(n-1))/n);
    puntos.slice(0,n).forEach((p,i)=>{const yy=y+i*(h+14),m=yy+h/2;caja(60,yy,960,h);circulo(132,m,32);T(String(i+1),132,m+10,F(800,28),A);
      const tt=p.titulo?ajustar(p.titulo,800,1,27,20,700):null,tx=ajustar(p.texto,800,tt?2:3,tt?22:26,18,500),alto=(tt?38:0)+(tx.r.length-1)*tx.s*1.3+tx.s;let b=m-alto/2;
      if(tt){bloque(tt,192,b+tt.s-2,C,'left');b+=38}bloque(tx,192,b+tx.s-3,D,'left')});
  }else if(formato==='cifra'){
    const m=y+190,num=String(a.cifra||''),pc=/^\s*(\d+(?:[.,]\d+)?)\s*%/.exec(num);
    g.lineWidth=34;g.lineCap='butt';g.strokeStyle='#1C2B4A';g.beginPath();g.arc(540,m,158,0,Math.PI*2);g.stroke();g.strokeStyle=A;g.beginPath();g.arc(540,m,158,-Math.PI/2,-Math.PI/2+Math.PI*2*(pc?Math.min(100,parseFloat(pc[1].replace(',','.')))/100:1));g.stroke();
    const nn=ajustar(num,260,1,92,34,800);bloque(nn,540,m+nn.s*0.36,N);
    const ct=ajustar(a.cifraTexto,900,3,34,24,700),yc=m+240;const f=bloque(ct,540,yc,N);
    if(a.fuente){const fu=ajustar('Fuente: '+a.fuente,900,1,20,16,500);bloque(fu,540,Math.min(f+44,tope),'#64748B')}
  }else{
    const fr=ajustar(a.frase||(puntos[0]&&puntos[0].texto)||a.cierre,820,6,48,30,700),alto=(fr.r.length-1)*fr.s*1.4+fr.s,b=y+(disp-alto)/2;R(90,b-20,12,alto+40,A);bloque(fr,140,b+fr.s*0.85,N,'left',1.4);
  }
  if(a.cierre&&formato!=='frase'){const ci=ajustar(a.cierre,960,1,27,20,800);bloque(ci,540,1204,N)}
  else if(a.cierre&&a.frase)bloque(ajustar(a.cierre,960,1,27,20,800),540,1204,N);
  R(0,1244,W,8,A);R(0,1252,W,98,N);if(a.marca==='personal')T('ITALO AMAYA',540,1310,F(700,28),'#FFFFFF','center',4);else{T('etrazia.com',60,1310,F(700,28),'#FFFFFF','left',2);T('ESCALA PARA TRASCENDER.',1020,1309,F(700,20),A,'right',5);}
}
(async()=>{
  const a=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),c=createCanvas(1080,1350);
  dibujarArte(c.getContext('2d'),a,F,await loadImage(path.join(__dirname,'logo-arte.png')));
  fs.writeFileSync(process.argv[3],c.toBuffer('image/png'));
})().catch(e=>{console.error(e.message);process.exit(1)});
