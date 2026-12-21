import fs from 'node:fs'
import {createHash} from 'node:crypto'
import subset from 'subset-font'
import * as icons from 'simple-icons'
const read=f=>JSON.parse(fs.readFileSync('profile/'+f+'.json'))
const c=read('config'),p=read('portrait'),d=read(fs.existsSync('profile/data/github.json')?'data/github':'snapshot')
const font=fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const letters={N:[17,25,25,21,19,19,17],G:[14,17,16,23,17,17,14],U:[17,17,17,17,17,17,14],Y:[17,17,10,4,4,4,4],E:[31,16,16,30,16,16,31]}
const css=`@keyframes pop{0%,2%,100%{opacity:0;transform:scale(.25)}10%,88%{opacity:1;transform:none}}
@keyframes flip{0%,100%{opacity:0;transform:scaleX(0)}9%,88%{opacity:1;transform:none}}
@keyframes drop{0%,100%{opacity:0;transform:translateY(-24px)}8%,88%{opacity:1;transform:none}}
@keyframes glow{0%,100%{opacity:0}10%,88%{opacity:1;filter:none}17%{filter:brightness(1.7)}}
@media(prefers-reduced-motion:no-preference){.a{transform-box:fill-box;transform-origin:center;animation:var(--k,pop) 13s ease-in-out var(--d) infinite both}}`
const anim=(ms,k='pop')=>'class="a" style="--d:'+Math.round(ms)+'ms;--k:'+k+'"'
const map={Java:'Openjdk','VS Code':'Vsc',Android:'Android',Repositories:'Git',Stars:'Star',Activity:'Activity'}
let md=''
for(const mode of ['dark','light']){
const dark=mode==='dark'
const [bg,edge,fg,sub,zero,low,mid,red,hi]= (dark?'140a0b 432126 fbf3ec c09998 301719 650f17 a51b23 e1141a ff6569':'fbf3ec ead3cc 1e0b0c 795654 f1e2dd f7c6bf f08a80 e1141a a40a12').split(' ').map(v=>'#'+v)
const tones=[zero,low,mid,red,hi]
const rect=(x,y,w,h,color,r=3,attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" ${attr}/>`
const t=(x,y,s,size=25,color=fg,a='start')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${a}">${esc(s)}</text>`
const group=(s,delay,k)=>`<g ${anim(delay,k)}>${s}</g>`
const title=s=>rect(36,32,14,14,hi)+t(65,49,s,26)
const logo=(s,x,y,w)=>{
 const icon=icons['si'+(map[s]||s).replace(/ /g,'').toLowerCase().replace(/^./,v=>v.toUpperCase())]
 const path={'VS Code':'M2 6L6 4L16 12L6 20L2 18L18 2L22 4V20L18 22Z',Stars:'M12 2L15 9L22 9L17 14L19 22L12 17L5 22L7 14L2 9L9 9Z',Activity:'M1 12H6L10 4L14 20L18 12H23'}[s]
 return icon||path?`<path transform="translate(${x} ${y}) scale(${w/24})" fill="${icon?fg:'none'}" stroke="${icon?'none':fg}" stroke-width="1.6" d="${icon?.path||path}"/>`:t(x+w/2,y+w*.76,s,32,fg,'middle')
}
async function card(id,w,h,body,alt,link='',end=true){
 const chars=[...body.matchAll(/<text [^>]*>(.*?)<\/text>/g)].map(m=>m[1]).join('')+'&'
 const buf=await subset(font,chars,{targetFormat:'woff2'})
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><title>${esc(alt)}</title><style>@font-face{font-family:JB;src:url(data:font/woff2;base64,${buf.toString('base64')})}text{font-family:JB,monospace}${css}</style><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="25" fill="${bg}" stroke="${edge}" stroke-width="2"/>${body}</svg>`
 const path='profile/cards/'+id
 fs.writeFileSync(path+'-'+mode+'.svg',svg)
 if(dark){
 const pic=`<picture><source media="(prefers-color-scheme: dark)" srcset="${path}-dark.svg"><img width="${w===1280?100:w===630?49:23}%" alt="${esc(alt)}" src="${path}-light.svg"></picture>`
 md+=(link?`<a href="${esc(link)}">${pic}</a>`:pic)+(end?'\n\n':' ')
 }
}
let face=''
const palette=['#300c11','#62111a','#92202a','#ce343c','#fa6563','#ff9c89','#ffdbc3']
for(let y=0;y<40;y++)for(let x=0;x<40;x++){
 let left=[14,11,10,9,8,8,7,7,7,6,6,6,6,6,6,7,8,9,9,9,9,9,9,9,9,9,9,9,9,10,10,11,11,12,13,14,14,14,14,14][y]
 let right=[24,27,29,30,31,32,32,33,33,33,33,33,34,34,34,34,34,33,33,32,32,31,31,31,31,31,30,30,29,28,28,27,27,27,27,27,27,27,27,27][y]
 face+=rect(40+x*8.5,40+y*8.5,7.7,7.7,x<left||x>right?zero:palette[p[y][x]],1.5)
}
let grid='',name=''
const step=Math.min(22,790/(c.pixel.length*6-1))
for(let j=0;j<7;j++)for(let i=0;i<c.pixel.length*6-1;i++){
 let x=438+i*step,y=108+j*step
 grid+=rect(x,y,step-3,step-3,(i*31+j*17+i*j)%7<2?edge:zero)
 const l=c.pixel[Math.floor(i/6)],g=letters[l]||[0,0,0,0,0,0,0]
 if(i%6<5&&(g[j]&(16>>i%6)))name+=rect(x,y,step-3,step-3,hi,3,anim(i*45+j*20,'glow'))
}
await card('header',1280,420,group(face,0,'flip')+grid+name+t(438,68,c.name,33)+t(1235,66,'@'+c.user,23,sub,'end')+t(438,326,c.role,32)+t(438,374,c.place,25,sub),c.name+' | '+c.role+' | '+c.place)
await card('about',1280,340,title('git log --graph')+t(1235,50,'HEAD -> main',23,hi,'end')+c.about.map(([label,msg],i)=>group((i?rect(48,52+i*62,4,62,mid):'')+rect(41,100+i*62,18,18,hi)+t(87,118+i*62,createHash('sha1').update(msg).digest('hex').slice(0,7),24,hi)+t(242,118+i*62,msg,27)+t(1230,118+i*62,label,22,sub,'end'),i*340,'drop')).join(''),c.about.map(a=>a[1]).join(' / '))
await card('stack',1280,396,title('Tech stack')+c.stack.map((s,i)=>{
 const x=36+i%8*153,y=80+Math.floor(i/8)*150
 return group(rect(x,y,136,136,zero,16)+logo(s,x+43,y+22,50)+t(x+68,y+112,s,21,fg,'middle'),i*85,'flip')
}).join(''),c.stack.join(', '))
const entries=Object.entries(d.stats),max=Math.max(1,...Object.values(d.stats))
await card('stats',630,350,title('GitHub stats')+entries.map(([key,n],i)=>{
 const x=32+(i+.5)*566/entries.length,count=Math.round(10*Math.log1p(n)/Math.log1p(max))
 return t(x,315,key,20,sub,'middle')+t(x,258-count*17,n,25,fg,'middle')+seq(count,j=>rect(x-33,265-j*17,66,13,j<count?hi:zero,3,j<count?anim(j*86+i*80,'drop'):''))
}).join(''),JSON.stringify(d.stats),'',false)
const langs=Object.entries(d.langs).sort((a,b)=>b[1]-a[1])
if(langs.length>5)langs.push(['Other',langs.splice(4).reduce((s,v)=>s+v[1],0)])
const sum=langs.reduce((s,v)=>s+v[1],0)
let cells=[],acc=0
const colors=[hi,'#4ab6ba','#eb9b39','#9679df',sub]
let legend=langs.map(([s,n],i)=>{
 acc+=n
 const pct=Math.round(acc*100/sum)-cells.length
 cells.push(...Array(pct).fill(colors[i]))
 return rect(320,107+43*i,16,16,colors[i])+t(348,123+43*i,s.slice(0,13),20)+t(600,123+43*i,pct+'%',20,sub,'end')
}).join('')
await card('languages',630,350,title('Languages')+seq(100,i=>rect(36+i%10*24,83+Math.floor(i/10)*24,20,20,cells[i]||zero,4,anim(i*14)))+legend,'Languages by bytes, excluding forks: '+langs.map(l=>l[0]).join(', '))
let run=0,best=0,last=-1
d.days.forEach((a,i)=>{run=a[1]?run+1:0;if(run>best){best=run;last=i}})
const offset=new Date(d.days[0][0]).getUTCDay(),start=last-best+1
const graph=d.days.map(([date,v],i)=>{
 const j=i+offset,x=37+Math.floor(j/7)*16,y=128+j%7*16
 return (date.endsWith('-01')&&i<d.days.length-15?t(x,107,new Date(date).toLocaleString('en',{month:'short',timeZone:'UTC'}),18,sub):'')+rect(x,y,13,13,tones[v],3)+(i>=start&&i<=last?rect(x,y,13,13,hi,3,anim(500+(i-start)*1000/best,'glow')):'')
}).join('')
await card('calendar',1280,308,title('Contribution calendar')+graph+t(37,278,d.days[0][0]+'  /  '+d.days.at(-1)[0],21,sub)+t(933,104,d.total+' contributions',24,hi)+t(933,152,'Current   '+run+'d',23)+t(933,195,'Longest   '+best+'d',23)+t(933,239,best?d.days[start][0].slice(5)+' to '+d.days[last][0].slice(5):'',20,sub),d.total+' contributions, longest streak '+best+' days')
await card('projects',1280,80,title('Selected repositories')+t(1230,51,'github.com/'+c.user,22,sub,'end'),'Selected repositories')
for(const [i,[repo,s,desc,tag,kind]] of c.projects.entries()){
 await card('repo'+i,630,212,group(t(32,61,s,32)+t(592,58,'0'+(i+1),23,hi,'end')+t(32,112,desc,22,sub)+rect(33,161,15,15,hi)+t(63,177,tag+'   /   '+kind,22),i*130,'drop'),s+' - '+desc,'https://github.com/'+c.user+'/'+repo,i%2===1)
}
for(const [i,[s,url]] of c.links.entries())await card('link'+i,300,90,group(logo(s,22,28,34)+t(74,55,s,24),i*150,'flip'),s,url,i===c.links.length-1)
await card('footer',1280,114,t(35,68,'$ git push origin main',24)+seq(31,i=>rect(398+i*16,49,13,16,hi,2,anim(i*53)))+group(t(1240,68,'Everything up-to-date',23,sub,'end'),1650,'glow'),'git push origin main')
}
fs.writeFileSync('README.md',md)
