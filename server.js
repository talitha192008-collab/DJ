const http=require('http'),fs=require('fs'),crypto=require('crypto');
const PASS=(process.env.ADMIN_PASSWORD||'jaibajrangbali@07').trim(),UPI='ayush.sharma798@fam',FILE=process.env.DATA_FILE||'data-v2.json';
let db={plans:[{id:'pro',name:'Pro',price:199,days:30,songs:3,fx:false},{id:'max',name:'Max',price:499,days:30,songs:10,fx:true}],orders:[]};
if(fs.existsSync(FILE))db=JSON.parse(fs.readFileSync(FILE));
const save=()=>fs.writeFileSync(FILE,JSON.stringify(db));
let fails=0;setInterval(()=>fails=0,600000);
http.createServer((req,res)=>{
const send=(c,o,t='application/json')=>{res.writeHead(c,{'Content-Type':t+';charset=utf-8'});res.end(t==='application/json'?JSON.stringify(o):o)};
let body='';req.on('data',d=>{body+=d;if(body.length>5000)req.destroy()});
req.on('end',()=>{try{
const u=new URL(req.url,'http://x'),p=u.pathname,b=body?JSON.parse(body):{};
if(p==='/')return send(200,fs.readFileSync('index.html'),'text/html');
if(p==='/admin')return send(200,fs.readFileSync('admin.html'),'text/html');
if(p==='/api/plans')return send(200,{upi:UPI,plans:db.plans});
if(p==='/api/order'){const plan=db.plans.find(x=>x.id===b.plan);
if(!plan||!/^\d{12}$/.test(b.utr))return send(400,{error:'UTR 12 digit ka hona chahiye'});
if(db.orders.some(o=>o.utr===b.utr&&o.status!=='rejected'))return send(400,{error:'Ye UTR pehle use ho chuka hai'});
if(db.orders.filter(o=>o.status==='pending').length>200)return send(429,{error:'Baad mein try karo'});
const o={token:crypto.randomBytes(16).toString('hex'),utr:b.utr,plan:{...plan},status:'pending',at:Date.now()};db.orders.push(o);save();return send(200,{token:o.token})}
if(p==='/api/status'){const o=db.orders.find(x=>x.token===u.searchParams.get('t'))||{};return send(200,{status:o.status,until:o.until,songs:o.plan&&o.plan.songs,fx:o.plan&&o.plan.fx,active:o.status==='approved'&&o.until>Date.now()})}
if(p.startsWith('/api/admin')){
if(fails>10)return send(429,{error:'10 minute baad try karo'});
if(String(b.pass||'').trim()!==PASS){fails++;return send(401,{error:'Galat password'})}
if(b.action==='plans'){db.plans=b.plans.filter(x=>x.name&&x.price>0&&x.days>0);save()}
const o=db.orders.find(x=>x.utr===b.utr&&x.status==='pending');
if(o&&(b.action==='approved'||b.action==='rejected')){o.status=b.action;if(b.action==='approved')o.until=Date.now()+o.plan.days*864e5;save()}
return send(200,{plans:db.plans,orders:db.orders.slice(-100).reverse()})}
send(404,{error:'Nahi mila'})
}catch(e){send(400,{error:'Galat request'})}})
}).listen(process.env.PORT||3000,()=>console.log('http://localhost:'+(process.env.PORT||3000)));
