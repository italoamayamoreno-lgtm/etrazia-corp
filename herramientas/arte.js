// Dibuja el arte de una publicacion (mismo diseno que la Oficina Etrazia).
// Uso: node arte.js datos.json salida.png   (datos.json = campo "arte" del borrador)
// Requiere: npm i @napi-rs/canvas @fontsource/inter @fontsource/montserrat
const fs=require('fs'),path=require('path');
const req=m=>require(require.resolve(m,{paths:[process.cwd(),__dirname]}));
const {createCanvas,loadImage,GlobalFonts}=req('@napi-rs/canvas');
const dir=n=>path.dirname(require.resolve('@fontsource/'+n+'/package.json',{paths:[process.cwd(),__dirname]}));
for(const [f,n,pesos] of [['inter','Inter',[400,600]],['montserrat','Montserrat',[600]]])
  for(const p of pesos) GlobalFonts.registerFromPath(path.join(dir(f),'files',`${f}-latin-${p}-normal.woff2`),`Ez${n[0]}${p}`);
(async()=>{
  const a=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
  const c=createCanvas(1080,1080),g=c.getContext('2d');
  const F=s=>s.replace(/(\d+) (\d+px) (Inter|Montserrat)SF/,(m,w,px,fam)=>`${px} Ez${fam[0]}${w}`);
  g.fillStyle='#FFFFFF';g.fillRect(0,0,1080,1080);
  const partir=(t,w,f)=>{g.font=f;const r=[];let l='';String(t||'').split(' ').forEach(p=>{const n=l?l+' '+p:p;if(l&&g.measureText(n).width>w){r.push(l);l=p}else l=n});r.push(l);return r};
  const escribir=(rs,x,y,h,f,col)=>{g.font=f;g.fillStyle=col;rs.forEach((r,i)=>g.fillText(r,x,y+i*h))};
  const raya=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  escribir([String(a.antetitulo||'').toUpperCase().split('').join('\u200A')],88,222,0,F('600 24px InterSF'),'#B87333');
  const tf=F('600 60px MontserratSF'),ts=partir(a.titular,904,tf);
  escribir(ts,88,298,74,tf,'#0B1120');
  let y=298+(ts.length-1)*74+42;raya(88,y,72,4,'#D97706');y+=40;
  const pts=(Array.isArray(a.puntos)?a.puntos:[]).slice(0,4),paso=Math.min(116,Math.floor((904-y)/(pts.length||1))),pf=F('400 29px InterSF');
  pts.forEach((p,i)=>{const m=y+paso/2,rs=partir(p,800,pf);
    if(i)raya(160,y,832,1,'#E2E8F0');
    g.strokeStyle='#B87333';g.lineWidth=2;g.beginPath();g.arc(112,m,23,0,Math.PI*2);g.stroke();
    g.textAlign='center';escribir([String(i+1)],112,m+8,0,F('600 23px MontserratSF'),'#B87333');g.textAlign='left';
    escribir(rs,160,m+10-(rs.length-1)*19,38,pf,'#1E293B');y+=paso});
  raya(88,930,904,1,'#CBD5E1');
  const cf=F('600 28px InterSF');escribir(partir(a.cierre,904,cf).slice(0,2),88,980,34,cf,'#0B1120');
  escribir(['etrazia.com   ·   Escala para trascender.'],88,1030,0,F('400 23px InterSF'),'#94A3B8');
  const logo=await loadImage(path.join(__dirname,'logo-arte.png'));g.drawImage(logo,88,84,300,300*logo.height/logo.width);
  fs.writeFileSync(process.argv[3],c.toBuffer('image/png'));
})().catch(e=>{console.error(e.message);process.exit(1)});
