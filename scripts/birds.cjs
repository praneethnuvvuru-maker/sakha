const {createCanvas}=require('@napi-rs/canvas')
const c=createCanvas(1020,300),g=c.getContext('2d')
g.scale(1.5,1.5)
const flock=[[0,111,43,.79],[.10,137,70,.65],[.19,94,38,.52],[.35,145,86,1.08],[.44,115,49,.91],[.55,151,96,.81],[.73,116,57,.58]]
for(let frame=0;frame<150;frame++){
 g.clearRect(0,0,680,200)
 flock.forEach(([lag,y0,y1,size],i)=>{
  const u=(frame/150+1.34-lag)%1
  const phase=u*Math.PI*2*(10+i%4)+i
  const lift=Math.sin(phase),tip=Math.sin(phase-.65)
  const glide=.25+.75*Math.min(1,Math.abs(Math.cos(u*9+i))*1.7)
  g.save();g.translate(-55+790*u,y0+(y1-y0)*u+Math.sin(9*u+i)*9-lift*2)
  g.scale(size,size);g.rotate(-.09+.09*Math.cos(u*9+i))
  function wing(side){
   const h=side*6-10*lift*glide, end=side*10-19*tip*glide
   g.beginPath();g.moveTo(-5,1);g.quadraticCurveTo(-3,h,-11,h);g.quadraticCurveTo(-19,h,-27,end)
   g.quadraticCurveTo(-16,end+side*4,-7,h+side*5);g.quadraticCurveTo(0,h+side*4,5,0);g.fill()
  }
  g.fillStyle='#32304d';g.save();g.scale(.69,.75);wing(1);g.restore()
  g.fillStyle='#171934';g.beginPath();g.moveTo(-8,1);g.lineTo(-22,-3);g.lineTo(-17,1);g.lineTo(-21,5);g.lineTo(-7,3);g.quadraticCurveTo(1,6,8,1);g.lineTo(17,-1);g.lineTo(10,-2);g.quadraticCurveTo(7,-6,3,-2);g.fill();wing(-1);g.restore()
 })
 process.stdout.write(Buffer.from(g.getImageData(0,0,1020,300).data))
}
