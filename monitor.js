// Trading Sniper - مراقب 24 ساعة (GitHub Actions). يستخدم نفس دوال المنصة.
const fs=require('fs'),path=require('path');
const CFG=JSON.parse(fs.readFileSync(path.join(__dirname,'config.json'),'utf8'));
const SF=path.join(__dirname,'state.json');
const $=id=>({value:CFG.settings[id]});
const fmt=n=>Number.isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:Math.abs(n)>=1000?2:Math.abs(n)>=100?3:5}):'—';
const nn=(n,o,t,p,s)=>n===1?o:n===2?t:n<=10?n+' '+p:n+' '+s;
function ema(a,p){const k=2/(p+1);let v=a[0];return a.map((x,i)=>(v=i?x*k+v*(1-k):x))}
function rsiS(a,p=14){const o=Array(a.length).fill(50);let g=0,l=0;for(let i=1;i<a.length;i++){const d=a[i]-a[i-1],u=Math.max(d,0),w=Math.max(-d,0);if(i<=p){g+=u/p;l+=w/p}else{g=(g*(p-1)+u)/p;l=(l*(p-1)+w)/p}if(i>=p)o[i]=l===0?100:100-100/(1+g/l)}return o}
function atr(rows,p=14){const t=[];for(let i=1;i<rows.length;i++)t.push(Math.max(rows[i].high-rows[i].low,Math.abs(rows[i].high-rows[i-1].close),Math.abs(rows[i].low-rows[i-1].close)));const s=t.slice(-p);return s.length?s.reduce((x,y)=>x+y,0)/s.length:0}
function adxS(rows,p=14){const n=rows.length,o=Array(n).fill(0);let a=0,b=0,c=0,x=0;for(let i=1;i<n;i++){const q=rows[i],z=rows[i-1],up=q.high-z.high,dn=z.low-q.low,pm=up>dn&&up>0?up:0,mm=dn>up&&dn>0?dn:0,t=Math.max(q.high-q.low,Math.abs(q.high-z.close),Math.abs(q.low-z.close));if(i<=p){a+=t;b+=pm;c+=mm}else{a+=t-a/p;b+=pm-b/p;c+=mm-c/p}if(i>=p){const pi=100*b/a,mi=100*c/a,dx=100*Math.abs(pi-mi)/((pi+mi)||1);if(i<2*p)x+=dx/p;else x=(x*(p-1)+dx)/p;if(i>=2*p-1)o[i]=x}}return o}
function qual(d,adx,r,h1,h0,ext){return Math.round(40+Math.max(0,Math.min(20,(adx-15)*2))+Math.max(0,Math.min(10,d>0?70-r:r-30))+(Math.abs(h1)>Math.abs(h0)?10:0)+(ext<6?10:0))}
function bb(c,i){const w=c.slice(i-19,i+1),m=w.reduce((x,y)=>x+y,0)/20;return[m,Math.sqrt(w.reduce((x,y)=>x+(y-m)**2,0)/20)]}
function sim(rows,i,d0,a){const N=rows.length,en=rows[i].close,d=Math.max(a*(+$('mult').value||1.5),en*.001),rr=+$('rr').value||2,cs=(+$('cost').value||0)/100;let R=null,j=i+1;for(;j<N&&j<=i+60;j++){const q=rows[j],sl=d0>0?q.low<=en-d:q.high>=en+d,tp=d0>0?q.high>=en+rr*d:q.low<=en-rr*d;if(sl){R=-1;break}if(tp){R=rr;break}}if(R===null){j=Math.min(j,N-1);R=(rows[j].close-en)*d0/d}return[R-cs*en/d,j]}
function backtestRev(rows){const c=rows.map(x=>x.close),N=c.length,adx=adxS(rows),r=rsiS(c),tr=rows.map((q,i)=>i?Math.max(q.high-q.low,Math.abs(q.high-rows[i-1].close),Math.abs(q.low-rows[i-1].close)):0),res=[];let i=40;
 while(i<N-1){const[m,s]=bb(c,i-1);let d0=0;if(adx[i]<20){if(c[i-1]<=m-2*s&&r[i-1]<35&&c[i]>c[i-1])d0=1;else if(c[i-1]>=m+2*s&&r[i-1]>65&&c[i]<c[i-1])d0=-1}
  if(d0){const a=tr.slice(i-13,i+1).reduce((x,y)=>x+y,0)/14,[R,j]=sim(rows,i,d0,a);res.push(R);i=j+1}else i++}
 const w=res.filter(v=>v>0).length,tot=res.reduce((x,y)=>x+y,0);return{n:res.length,win:res.length?w/res.length*100:0,avg:res.length?tot/res.length:0,tot}}
function backtest(rows,win,flt){
 const c=rows.map(x=>x.close),N=c.length,adx=adxS(rows),e200=ema(c,200),r=rsiS(c),x=ema(c,12),y=ema(c,26),line=c.map((_,i)=>x[i]-y[i]),sg=ema(line,9),h=line.map((v,i)=>v-sg[i]);
 const tr=rows.map((q,i)=>i?Math.max(q.high-q.low,Math.abs(q.high-rows[i-1].close),Math.abs(q.low-rows[i-1].close)):0),lb=win>3?2:3,res=[];let i=205;
 while(i<N-1){
  let cross=0;for(let k=0;k<win&&!cross;k++){const j=i-k;if(h[j]>0&&h[j-1]<=0)cross=1;else if(h[j]<0&&h[j-1]>=0)cross=-1}
  const tn=c[i]>e200[i]?1:c[i]<e200[i]?-1:0,mo=(r[i]>50&&r[i]>r[i-lb])?1:(r[i]<50&&r[i]<r[i-lb])?-1:0;
  if(tn&&tn===mo&&mo===cross&&(!flt||(adx[i]>=20&&(tn>0?r[i]<70:r[i]>30)))&&qual(tn,adx[i],r[i],h[i],h[i-1],Math.abs(c[i]-e200[i])/((tr.slice(i-13,i+1).reduce((s,v)=>s+v,0)/14)||1))>=+$('qmin').value){
   const a=tr.slice(i-13,i+1).reduce((s,v)=>s+v,0)/14,en=c[i],d=Math.max(a*(+$('mult').value||1.5),en*.001);let R=null,j=i+1;const rr=+$('rr').value||2,cs=(+$('cost').value||0)/100;
   for(;j<N&&j<=i+60;j++){const q=rows[j],sl=tn>0?q.low<=en-d:q.high>=en+d,tp=tn>0?q.high>=en+rr*d:q.low<=en-rr*d;if(sl){R=-1;break}if(tp){R=rr;break}}
   if(R===null){j=Math.min(j,N-1);R=(c[j]-en)*tn/d}
   res.push(R-cs*en/d);i=j+1
  }else i++
 }
 const w=res.filter(v=>v>0).length,tot=res.reduce((s,v)=>s+v,0);
 return{n:res.length,win:res.length?w/res.length*100:0,avg:res.length?tot/res.length:0,tot};
}
function analyze(rows,win=3,flt=+$('flt').value){
 const c=rows.map(x=>x.close),n=c.length-1,last=c[n];
 const e20=ema(c,20),e50=ema(c,50),e200=ema(c,200),r=rsiS(c);
 const x=ema(c,12),y=ema(c,26),line=c.map((_,i)=>x[i]-y[i]),sig=ema(line,9),h=line.map((v,i)=>v-sig[i]);
 let cross=0,ago=null;
 for(let k=0;k<win&&!cross;k++){const i=n-k;if(h[i]>0&&h[i-1]<=0){cross=1;ago=k}else if(h[i]<0&&h[i-1]>=0){cross=-1;ago=k}}
 const trend=last>e200[n]?1:last<e200[n]?-1:0;
 const lb=win>3?2:3,mom=(r[n]>50&&r[n]>r[n-lb])?1:(r[n]<50&&r[n]<r[n-lb])?-1:0;
 const adx=adxS(rows),flOK=!flt||(adx[n]>=20&&(trend>0?r[n]<70:r[n]>30)),s0=(trend!==0&&trend===mom&&mom===cross&&flOK)?trend:0,q=s0?qual(s0,adx[n],r[n],h[n],h[n-1],Math.abs(last-e200[n])/(atr(rows)||1)):0,strong=(s0&&q>=+$('qmin').value)?s0:0,[bm,bs]=bb(c,n-1),rv=adx[n]<20?((c[n-1]<=bm-2*bs&&r[n-1]<35&&c[n]>c[n-1])?1:(c[n-1]>=bm+2*bs&&r[n-1]>65&&c[n]<c[n-1])?-1:0):0;
 return{q,rv,adx:adx[n],c,n,last,e20:e20[n],e50:e50[n],e200:e200[n],E50:e50,E200:e200,r:r[n],rp:r[n-3],m:{line:line[n],sig:sig[n]},cross,ago,trend,mom,strong};
}
function btLine(b,name){if(!b.n)return 'الاختبار التاريخي: لا توجد صفقات '+name+' في بيانات هذا الأصل والإطار.';const v=b.n<30?'العينة صغيرة فلا تعتمد عليها':b.avg>0.15?'نتيجة جيدة نسبياً':b.avg>0?'ربح ضعيف قد تأكله التكلفة':'لم تربح تاريخياً';return '📊 الاختبار التاريخي ('+name+' على هذا الأصل والإطار): '+nn(b.n,'صفقة واحدة','صفقتان','صفقات','صفقة')+'، نسبة الربح '+b.win.toFixed(0)+'%، متوسط الصفقة '+(b.avg>0?'+':'')+b.avg.toFixed(2)+'R، المجموع '+(b.tot>0?'+':'')+b.tot.toFixed(1)+'R بعد التكلفة. التقييم: '+v+'.'}
function explain(a,txt,cl,rows){
 const dd=cl==='buy'?1:-1,side=dd>0?'شراء':'بيع',rev=/REVERSAL/.test(txt),ago=a.ago===0?'الآن':a.ago===1?'قبل شمعة':a.ago===2?'قبل شمعتين':'قبل '+a.ago+' شمعات';
 const st=a.strong?(a.q>=75?'قوية جداً':a.q>=60?'قوية':'قوية نسبياً'):rev?'ضعيفة':'متوسطة';
 const c1=(a.trend===dd?'✅':'❌')+' الاتجاه: السعر '+(a.trend>0?'فوق':a.trend<0?'تحت':'عند')+' EMA 200',
  c2=(a.mom===dd?'✅':'❌')+' الزخم: RSI '+a.r.toFixed(1)+(a.r>a.rp?' صاعد':' هابط')+(a.mom===dd?'':' (لا يؤكد '+side+')'),
  c3=(a.cross===dd?'✅':'❌')+' التقاطع: '+(a.cross?'MACD '+(a.cross>0?'إيجابي':'سلبي')+' '+ago:'لا يوجد تقاطع حديث');
 let text,bt;
 if(a.strong){text='اجتمعت الشروط الثلاثة لإشارة '+side+' قوية:\n'+c1+'\n'+c2+'\n'+c3+'\n\nقوة الاتجاه ADX '+a.adx.toFixed(1)+(a.adx>=20?' (اتجاه قائم)':' (اتجاه ضعيف)')+'. درجة الجودة '+a.q+'/90 وكلما ارتفعت كانت الشروط أنظف.';bt=btLine(backtest(rows,+$('sens').value,+$('flt').value),'إشارات STRONG')}
 else if(rev){text='ارتداد في سوق عرضي (ADX '+a.adx.toFixed(1)+' أقل من 20): السعر لامس حد بولنجر '+(dd>0?'السفلي':'العلوي')+' مع تشبع في RSI ثم بدأ يرتد.\nهذه إشارة عكس الاتجاه، فهي أضعف ووقف الخسارة فيها ضروري جداً.';bt=btLine(backtestRev(rows),'إشارات الارتداد')}
 else{text='تحقق شرطان من ثلاثة فقط:\n'+c1+'\n'+c2+'\n'+c3+'\n\nهذا ميل نحو '+side+' وليس دخولاً مكتملاً. الأفضل انتظار اكتمال الشرط الناقص أو ظهور إشارة STRONG.';bt='لا يوجد اختبار تاريخي لهذا النوع من الإشارات.'}
 return{st,q:a.strong?a.q:0,text,bt,up:dd>0}}

// ---------- الوضع السريع: اتجاه الساعة (مقدَّر من EMA 800/200 على 15 دقيقة) + ارتداد RSI بعد تراجع إلى EMA 50 ----------
function fastPre(rows){const c=rows.map(x=>x.close);return{c,e20:ema(c,20),e50:ema(c,50),e200:ema(c,200),e800:ema(c,800),r:rsiS(c),h:rows.map(x=>new Date(Date.parse(x.time.replace(' ','T')+'Z')).getUTCHours()),lo:rows.map(x=>x.low),hi:rows.map(x=>x.high),tr:rows.map((q,i)=>i?Math.max(q.high-q.low,Math.abs(q.high-rows[i-1].close),Math.abs(q.low-rows[i-1].close)):0)}}
function fastAt(P,i){const S=CFG.fast.sessionUTC;if(S&&!(P.h[i]>=S[0]&&P.h[i]<S[1]))return 0;
 const up=P.c[i]>P.e800[i]&&P.e200[i]>P.e800[i],dn=P.c[i]<P.e800[i]&&P.e200[i]<P.e800[i];let mn=1e9,mx=-1e9,lo=1e9,hi=-1e9;
 for(let k=i-6;k<i;k++){mn=Math.min(mn,P.r[k]);mx=Math.max(mx,P.r[k]);lo=Math.min(lo,P.lo[k]);hi=Math.max(hi,P.hi[k])}
 if(up&&P.r[i]>50&&mn<45&&P.c[i]>P.e20[i]&&lo<=P.e50[i-1]*1.0005)return 1;
 if(dn&&P.r[i]<50&&mx>55&&P.c[i]<P.e20[i]&&hi>=P.e50[i-1]*0.9995)return -1;return 0}
function simF(rows,i,d0,a){const N=rows.length,F=CFG.fast,en=rows[i].close,d=Math.max(a*(+CFG.settings.mult||1.5),en*.001),cs=(+CFG.settings.cost||0)/100;let R=null,j=i+1;
 for(;j<=i+F.maxBars&&j<N;j++){const q=rows[j],sl=d0>0?q.low<=en-d:q.high>=en+d,tp=d0>0?q.high>=en+F.rr*d:q.low<=en-F.rr*d;if(sl){R=-1;break}if(tp){R=F.rr;break}}
 if(R===null){j=Math.min(j-1,N-1);R=(rows[j].close-en)*d0/d}return[R-cs*en/d,j]}
function backtestFast(rows){const P=fastPre(rows),N=rows.length,res=[];let i=850;
 while(i<N-1){const d0=fastAt(P,i);if(d0){const a=P.tr.slice(i-13,i+1).reduce((x,y)=>x+y,0)/14,[R,j]=simF(rows,i,d0,a);res.push(R);i=j+1}else i++}
 const w=res.filter(v=>v>0).length,tot=res.reduce((x,y)=>x+y,0);return{n:res.length,win:res.length?w/res.length*100:0,avg:res.length?tot/res.length:0,tot}}
// ---------- تصنيف إشارات الاتجاه (مثل المنصة) ----------
function classify(rows){const a=analyze(rows,+CFG.settings.sens),cs=[a.trend,a.mom,a.cross],bu=cs.filter(v=>v===1).length,be=cs.filter(v=>v===-1).length;
 if(a.strong)return{kind:'strong',dir:a.strong,txt:a.strong>0?'STRONG BUY':'STRONG SELL',a};
 if(bu>=2&&a.trend===1)return{kind:'normal',dir:1,txt:'BUY',a};if(be>=2&&a.trend===-1)return{kind:'normal',dir:-1,txt:'SELL',a};
 if(CFG.settings.strat==='both'&&a.rv)return{kind:'rev',dir:a.rv,txt:a.rv>0?'REVERSAL BUY':'REVERSAL SELL',a};return null}
function levels(rows,dir,rr){const last=rows.at(-1).close,d=Math.max(atr(rows)*(+CFG.settings.mult||1.5),last*.001);return{entry:last,sl:last-dir*d,t1:last+dir*d,t2:last+dir*rr*d}}
function message(sym,tf,sig,rows){const buy=sig.dir>0;let st,text,bt,rr=+CFG.settings.rr||2;
 if(sig.kind==='fast'){rr=CFG.fast.rr;st='سريعة (اختبار تاريخي)';const S=CFG.fast.sessionUTC;
  text='وضع سريع: اتجاه الساعة '+(buy?'صاعد':'هابط')+' (السعر '+(buy?'فوق':'تحت')+' EMA 800 و EMA 200 '+(buy?'فوق':'تحت')+' EMA 800 على 15 دقيقة).\nحصل تراجع إلى EMA 50 وRSI '+(buy?'هبط تحت 45':'صعد فوق 55')+' ثم عاد '+(buy?'فوق':'تحت')+' 50 والسعر '+(buy?'أعلى':'أدنى')+' من EMA 20.\nالهدف قريب ('+rr+'R) والخروج بعد '+CFG.fast.maxBars+' شمعة إن لم يتحرك السعر.'+(S?'\nالجلسة: '+S[0]+':00 إلى '+S[1]+':00 بتوقيت UTC.':'');
  bt=btLine(backtestFast(rows),'الوضع السريع')}
 else{const e=explain(sig.a,sig.txt,buy?'buy':'sell',rows);st=e.st+(e.q?' ('+e.q+'/90)':'');text=e.text;bt=e.bt}
 const L=levels(rows,sig.dir,rr);
 return '🎯 Trading Sniper\n'+(buy?'🟢 ':'🔴 ')+sig.txt+' • '+sym+' '+tf+'\nقوة الإشارة: '+st+'\n\n'+text+'\n\n📍 مستويات الصفقة\nدخول: '+fmt(L.entry)+'\nوقف الخسارة: '+fmt(L.sl)+'\nالهدف 1: '+fmt(L.t1)+'\nالهدف 2: '+fmt(L.t2)+'\n\n'+bt+'\n\n🕒 آخر شمعة مغلقة: '+rows.at(-1).time+' UTC\n⚠️ ليست نصيحة مالية. تحقق من السعر الفعلي وضع وقف الخسارة دائماً.'}
// ---------- الجلب والإرسال والجدولة ----------
const MIN={'5min':5,'15min':15,'30min':30,'1h':60,'4h':240,'1day':1440};
const ts=r=>Date.parse(r.time.length===10?r.time+'T00:00:00Z':r.time.replace(' ','T')+'Z');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const loadState=()=>{try{return JSON.parse(fs.readFileSync(SF,'utf8'))}catch(e){return{}}};
const saveState=s=>fs.writeFileSync(SF,JSON.stringify(s,null,1));
function marketOpen(sym,now){if(/^(BTC|ETH|SOL|XRP|LTC)\//.test(sym))return true;const d=new Date(now),w=d.getUTCDay(),h=d.getUTCHours();return !(w===6||(w===5&&h>=22)||(w===0&&h<22))}
async function series(sym,tf){const u='https://api.twelvedata.com/time_series?symbol='+encodeURIComponent(sym)+'&interval='+tf+'&outputsize=5000&timezone=UTC&apikey='+encodeURIComponent(process.env.TD_KEY||'');const r=await fetch(u),j=await r.json();if(j.status==='error'||!j.values)throw Error(j.message||'no data '+sym);return j.values.slice().reverse().map(x=>({time:x.datetime,open:+x.open,high:+x.high,low:+x.low,close:+x.close,volume:x.volume===undefined?NaN:+x.volume})).filter(x=>[x.open,x.high,x.low,x.close].every(Number.isFinite))}
async function tg(text){const t=process.env.TG_TOKEN,c=process.env.TG_CHAT;if(!t||!c){console.log('[بدون تيليجرام]',text.split('\n').slice(0,2).join(' | '));return false}try{const r=await fetch('https://api.telegram.org/bot'+t+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:c,text})}),j=await r.json();return !!j.ok}catch(e){return false}}
function dailyCost(){let n=0;for(const s of CFG.symbols)for(const f of CFG.frames){const per=1440/MIN[f],wk=/^(BTC|ETH|SOL|XRP|LTC)\//.test(s)?1:5/7;n+=per*wk}return Math.round(n)}
async function run(now=Date.now()){
 const st=loadState();st.k=st.k||{};st.sent=st.sent||[];const day=new Date(now).toISOString().slice(0,10);if(!st.cr||st.cr.d!==day)st.cr={d:day,n:0,warned:false};
 if(process.env.EVENT==='workflow_dispatch')await tg('✅ مراقب Trading Sniper يعمل.\nالأصول: '+CFG.symbols.join(', ')+'\nالأطر: '+CFG.frames.join(', ')+'\nتقدير الاستهلاك: نحو '+dailyCost()+' طلب يومياً من أصل '+CFG.dailyLimit+'.');
 let fetched=0;
 for(const sym of CFG.symbols){if(!marketOpen(sym,now))continue;
  for(const tf of CFG.frames){const L=MIN[tf]*60000,bucket=Math.floor(now/L)*L,key=sym+'|'+tf,s=st.k[key]||(st.k[key]={});
   if(s.done===bucket||now-bucket<30000)continue;
   if(st.cr.n>=CFG.dailyLimit){if(!st.cr.warned){st.cr.warned=true;await tg('⚠️ وصل المراقب إلى حد الطلبات اليومي ('+CFG.dailyLimit+'). سيتوقف حتى الغد لحماية مفتاحك.')}continue}
   if(fetched++)await sleep(CFG.paceMs);
   let rows;try{rows=await series(sym,tf);st.cr.n++}catch(e){console.log('خطأ',sym,tf,e.message);st.cr.n++;continue}
   while(rows.length&&ts(rows.at(-1))>=bucket)rows.pop();
   if(!rows.length||ts(rows.at(-1))<bucket-L){s.tries=(s.tries||0)+1;if(s.tries>=2){s.done=bucket;s.tries=0}console.log('لا شمعة جديدة',key);continue}
   s.done=bucket;s.tries=0;if(rows.length<210)continue;
   const sigs=[];
   if(CFG.modes.trend){const c=classify(rows);if(c&&CFG.send[c.kind])sigs.push(c)}
   if(CFG.modes.fast&&tf==='15min'&&rows.length>=900&&(!CFG.fast.symbols||CFG.fast.symbols.includes(sym))){const P=fastPre(rows),d=fastAt(P,rows.length-1);if(d)sigs.push({kind:'fast',dir:d,txt:d>0?'FAST BUY':'FAST SELL'})}
   for(const sig of sigs){const id=key+'|'+rows.at(-1).time+'|'+sig.txt;if(st.sent.includes(id))continue;const ok=await tg(message(sym,tf,sig,rows));console.log(ok?'أُرسلت':'لم تُرسل',id);st.sent.push(id);if(st.sent.length>300)st.sent.shift()}
  }}
 saveState(st);return st}
module.exports={run,classify,fastPre,fastAt,backtestFast,marketOpen,dailyCost,message};
if(require.main===module)run().catch(e=>{console.error(e);process.exit(1)});
