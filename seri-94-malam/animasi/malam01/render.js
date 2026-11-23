const {chromium}=require('playwright');const {spawn}=require('child_process');
const W=+process.argv[2],N=4,FPS=30,TOT=55*FPS;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+process.cwd()+'/anim.html');
const a=Math.floor(TOT*W/N),z=Math.floor(TOT*(W+1)/N);
const ff=spawn('ffmpeg',['-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p',`part${W}.tmp.mp4`],{stdio:['pipe','ignore','ignore']});
for(let f=a;f<z;f++){await p.evaluate(t=>draw(t),f/FPS);const buf=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));require('fs').renameSync(`part${W}.tmp.mp4`,`part${W}.mp4`);await b.close()})();
