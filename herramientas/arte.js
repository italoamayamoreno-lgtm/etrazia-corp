// Dibuja el arte de una publicacion (mismo diseno que la Oficina Etrazia).
// Uso: node arte.js datos.json salida.png   (datos.json = campo "arte" del borrador)
// Requiere: npm i @napi-rs/canvas @fontsource/inter @fontsource/montserrat
const fs=require('fs'),path=require('path');
const req=m=>require(require.resolve(m,{paths:[process.cwd(),__dirname]}));
const {createCanvas,loadImage,GlobalFonts}=req('@napi-rs/canvas');
const dir=n=>path.dirname(require.resolve('@fontsource/'+n+'/package.json',{paths:[process.cwd(),__dirname]}));
for(const [f,n,pesos] of [['inter','Inter',[400,600]],['montserrat','Montserrat',[800]]])
  for(const p of pesos) GlobalFonts.registerFromPath(path.join(dir(f),'files',`${f}-latin-${p}-normal.woff2`),n);
(async()=>{
  const a=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
  const c=createCanvas(1080,1080),g=c.getContext('2d');
  g.fillStyle='#0B1120';g.fillRect(0,0,1080,1080);g.fillStyle='#B87333';g.fillRect(0,0,1080,16);
  const lineas=(t,x,y,w,h,f,col)=>{g.font=f;g.fillStyle=col;let l='';String(t||'').split(' ').forEach(p=>{const n=l?l+' '+p:p;if(l&&g.measureText(n).width>w){g.fillText(l,x,y);y+=h;l=p}else l=n});g.fillText(l,x,y);return y+h};
  let y=lineas(String(a.antetitulo||'').toUpperCase(),80,156,700,44,'600 32px Inter','#B87333');
  y=lineas(a.titular,80,y+50,920,84,'800 70px Montserrat','#F8FAFC')+20;
  const pts=(Array.isArray(a.puntos)?a.puntos:[]).slice(0,4),paso=Math.min(132,Math.floor((916-y)/(pts.length||1))),alto=paso-16;
  pts.forEach((p,i)=>{g.fillStyle='#141d31';g.fillRect(80,y-10,920,alto);g.fillStyle='#D97706';g.fillRect(80,y-10,10,alto);g.font='800 44px Montserrat';g.fillText(String(i+1),120,y-10+alto/2+16);g.font='400 32px Inter';lineas(p,190,y-10+alto/2+11-(g.measureText(String(p)).width>780?20:0),780,40,'400 32px Inter','#F8FAFC');y+=paso});
  g.fillStyle='#D97706';g.fillRect(80,920,920,76);g.textAlign='center';g.fillStyle='#0B1120';g.font='800 34px Montserrat';g.fillText(String(a.cierre||''),540,970);g.fillStyle='#94A3B8';g.font='400 28px Inter';g.fillText('etrazia.com  |  Escala para trascender.',540,1048);
  const logo=await loadImage(path.join(__dirname,'logo-arte.png'));const w=124;g.drawImage(logo,1080-w-56,40,w,w*logo.height/logo.width);
  fs.writeFileSync(process.argv[3],c.toBuffer('image/png'));
})().catch(e=>{console.error(e.message);process.exit(1)});
