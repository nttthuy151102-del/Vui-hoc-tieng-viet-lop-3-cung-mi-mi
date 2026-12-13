const audio=(()=>{
 let theme=0,ctx,bus,bgm,tick,step=0,suspended=false,speaking=false,serial=0,unlocked=false;
 const speech=window.speechSynthesis;
 function unlock(){unlocked=true;try{if(!ctx){ctx=new AudioContext();bus=ctx.createGain();bgm=ctx.createGain();bgm.connect(bus);bus.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume().catch(()=>{});sync()}catch{}}
 function tone(f,d,v,delay=0,music=false){
 if(!ctx)return;const t=ctx.currentTime+delay,g=ctx.createGain(),o=ctx.createOscillator();
 o.frequency.value=f;o.type=music?'sine':'triangle';g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(music?bgm:bus);o.start(t);o.stop(t+d+.01)
 }
 function fx(k='click'){
 if(!ctx||!settings().effects||settings().mute||suspended)return;
 const notes={fly:[247,262,277,294],open:[523,784],close:[370,294],collect:[587,740,988],drop:[880,587],full:[659,784,988,1318],sparkle:[1175,1568],scene:[440,587],star:[880,1108],trophy:[659,988,1318],badge:[784,1047,1318],confetti:[988,784,1175],yes:[523,659,784],retry:[392,330],hint:[659,880],win:[523,659,784,1047],train:[740,740],pick:[524],click:[660]}[k]||[660];
 notes.forEach((v,i)=>tone(v,k==='train'?.48:k==='click'?.11:.28,.16,i*(k==='train'?.4:.105)));
 if(k==='yes'){const buf=ctx.createBuffer(1,ctx.sampleRate*.08,ctx.sampleRate),data=buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.24*(1-i/data.length)**3;for(let i=0;i<7;i++){const s=ctx.createBufferSource();s.buffer=buf;s.connect(bus);s.start(ctx.currentTime+.12+i*.079)}}
 }
 function stop(){serial++;speaking=false;speech?.cancel();sync()}
 function sync(){
 const s=settings();if(!ctx)return;
 bus.gain.value=s.mute||suspended?0:s.volume/100;
 bgm.gain.value=s.music?(speaking?.14:.6):0;
 if(!s.music||s.mute||suspended){clearInterval(tick);tick=null}
 else if(!tick)tick=setInterval(()=>{const line=([null,[523,659,784,0,659,587,523,0,440,523,659,587,523,0,392,0],[392,523,587,659,784,659,587,0,440,587,659,784,880,784,659,0],[523,784,659,0,587,659,523,0,440,523,392,0,523,0,0,0]])[theme]||[392,494,587,0,659,587,494,0,440,523,659,784,659,523,440,0];let n=line[step++%line.length];if(n)tone(n,.68,.078,0,true);if(step%4===1)tone(n/2,1.4,.05,0,true)},460)
 }
 function voice(){const list=speech?.getVoices().filter(v=>/^vi(-|_|$)/i.test(v.lang))||[];return list.find(v=>v.localService&&/nam|hoai|hoài/i.test(v.name))||list.find(v=>v.localService)||list[0]}
 function say(line,done,pitch=1){
 stop();const s=settings();if(!unlocked||!s.voice||s.mute||suspended||!s.volume||!line||!voice()||!window.SpeechSynthesisUtterance)return false;
 const ticket=serial,u=new SpeechSynthesisUtterance(line);u.voice=voice();u.lang='vi-VN';u.pitch=pitch;u.rate=.95;u.volume=s.volume/100;
 u.onend=u.onerror=event=>{if(serial===ticket){serial++;speaking=false;sync();if(typeof done==='function')done(event?.type!=='error')}};speaking=true;sync();try{speech.speak(u);return true}catch{stop();return false}
 }
 return {theme(n){theme=n;step=0},unlock,fx,say,stop,sync,voice,pause(v){suspended=v;stop();if(ctx){if(v)ctx.suspend().catch(()=>{});else ctx.resume().catch(()=>{})}}}
})();
for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,audio.unlock,{once:true,capture:true});
document.addEventListener('click',e=>{if(e.target.closest('button,a'))audio.fx() },true);
