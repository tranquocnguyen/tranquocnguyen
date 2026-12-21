import sharp from 'sharp'
import fs from 'node:fs'
// Sample the selected square directly into 40 rows of palette indices.
const [file,x,y,width]=process.argv.slice(2)
const data=await sharp(file).extract({left:+x,top:+y,width:+width,height:+width}).resize(40,40).greyscale().raw().toBuffer()
const rows=Array.from({length:40},(_,i)=>Array.from(data.slice(40*i,40*i+40),v=>Math.max(0,Math.min(6,Math.round((v-28)/32)))).join(''))
fs.writeFileSync('profile/portrait.json',JSON.stringify(rows,null,2))
