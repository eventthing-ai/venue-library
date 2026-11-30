// 共用逻辑：类型映射、城市映射、自然语言解析、数据加载
const $=s=>document.querySelector(s);
// 自动识别站点根：预览在 /，eventthing 在 /venue/
const BASE=(()=>{const sc=[...document.scripts].find(x=>x.src&&x.src.includes('/assets/app.js'));if(!sc)return '';const u=new URL('..',sc.src);return u.pathname;})();
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;};

// 2026-11-29 李楠定稿：会展 = Exhibition Hall
const CATEN={'酒店会议设施':'Hotel & Conference','商业':'Commercial Venue','酒店':'Hotel','sports':'Sports Venue','体育':'Sports Venue','特殊景点场地':'Special Venue','arts':'Arts Venue','艺术':'Arts Venue','会展中心':'Exhibition Centre','会展':'Exhibition Hall','retail':'Retail Space','popup':'Pop-up Space','racing':'Racing'};
const catLabel=x=>CATEN[(x.cate||'').trim()]||CATEN[(x.cat||'').trim()]||x.cate||x.cat||'—';

const CITYEN={'北京':'Beijing','上海':'Shanghai','广州':'Guangzhou','深圳':'Shenzhen','成都':'Chengdu','武汉':'Wuhan','杭州':'Hangzhou','南京':'Nanjing','西安':"Xi'an",'重庆':'Chongqing','苏州':'Suzhou','天津':'Tianjin','厦门':'Xiamen','青岛':'Qingdao','长沙':'Changsha','郑州':'Zhengzhou','昆明':'Kunming','合肥':'Hefei','宁波':'Ningbo','无锡':'Wuxi','佛山':'Foshan','东莞':'Dongguan','沈阳':'Shenyang','大连':'Dalian','济南':'Jinan','福州':'Fuzhou','珠海':'Zhuhai','三亚':'Sanya','海口':'Haikou','贵阳':'Guiyang','南宁':'Nanning','南昌':'Nanchang','石家庄':'Shijiazhuang','太原':'Taiyuan','哈尔滨':'Harbin','长春':'Changchun','乌鲁木齐':'Urumqi','兰州':'Lanzhou','呼和浩特':'Hohhot'};
const CITYREV={}; Object.entries(CITYEN).forEach(([zh,en])=>CITYREV[en.toLowerCase()]=zh);
// 酒店用英文城市名（Shanghai/Dubai），中国场地用中文（上海）——统一成同一个 key
function cityKeyOf(x){
  const c=(x.city||'').trim(); if(!c) return '';
  if(CITYEN[c]) return c;
  const zh=CITYREV[c.toLowerCase()]; if(zh) return zh;
  return c;
}
const cityEn=zh=>CITYEN[zh]||zh;

const TYPEWORDS=[
 ['exhibition hall','Exhibition Hall'],['exhibition centre','Exhibition Centre'],['exhibition center','Exhibition Centre'],
 ['expo','Exhibition Centre'],['trade show','Exhibition Centre'],['convention centre','Exhibition Centre'],
 ['conference','Hotel & Conference'],['convention','Hotel & Conference'],['meeting','Hotel & Conference'],['summit','Hotel & Conference'],['hotel','Hotel & Conference'],
 ['commercial','Commercial Venue'],['mall','Commercial Venue'],['shopping','Commercial Venue'],
 ['landmark','Special Venue'],['attraction','Special Venue'],['special','Special Venue'],
 ['arts','Arts Venue'],['art ','Arts Venue'],['gallery','Arts Venue'],['museum','Arts Venue'],
 ['sports','Sports Venue'],['stadium','Sports Venue'],['arena','Sports Venue'],
 ['retail','Retail Space'],['store','Retail Space'],
 ['pop-up','Pop-up Space'],['pop up','Pop-up Space'],['popup','Pop-up Space'],
 ['racing','Racing'],['track','Racing'],['circuit','Racing']
];
const STOP=new Set(('i we you he she they it me us them my our your a an the this that these those '+
'want wants need needs look looking find show list get give tell help please can could would should will may might '+
'to for of in at on near by from with without and or but about around over under above below more less than up down '+
'as is are was were be been being do does did have has had not no yes some any all just also very really only '+
'here there where what which who when how many much big large small medium sized '+
'space spaces place places venue venues location locations site sites event events host hosting hold '+
'capacity capacities people person persons pax guest guests attendee attendees seat seats size square squares meter meters metre metres sqm m2 area areas '+
'indoor outdoor inside outside good great nice best top new open available availability budget price prices cost costs rate rates '+
'in-china china asia asian').split(/\s+/));

function parseQ(raw){
  let t=' '+raw.toLowerCase()+' ', cityKey=null, catSel=null, areaMin=0, capMin=0;
  for(const [zh,en] of Object.entries(CITYEN)){ const e=en.toLowerCase(); if(t.includes(' '+e+' ')){cityKey=cityKey||zh; t=t.replace(' '+e+' ',' ');} }
  for(const zh of Object.keys(CITYEN)){ if(t.includes(zh)){cityKey=cityKey||zh; t=t.replace(zh,' ');} }
  t=t.replace(/(\d[\d,]*)\s*(sqm|m2|㎡|square meters|square metres)/g,(m,n)=>{areaMin=Math.max(areaMin,+n.replace(/,/g,''));return ' ';});
  t=t.replace(/(\d[\d,]*)[\s-]*(people|person|persons|pax|guests?|attendees?)/g,(m,n)=>{capMin=Math.max(capMin,+n.replace(/,/g,''));return ' ';});
  for(const [w,label] of TYPEWORDS){ if(t.includes(w)){catSel=catSel||label; t=t.replace(w,' ');} }
  if(!capMin){ const m=t.match(/\bfor\s+(\d[\d,]*)\b/); if(m){capMin=+m[1].replace(/,/g,''); t=t.replace(m[0],' ');} }
  const rest=t.split(/\s+/).map(w=>w.replace(/[^a-z0-9\u4e00-\u9fa5-]/g,'')).filter(w=>w.length>1&&!STOP.has(w)&&!/^\d+$/.test(w));
  return {cityKey,catSel,areaMin,capMin,rest};
}
function baseMatch(x,p,city,cat){
  if(city && cityKeyOf(x)!==city) return false;
  if(cat && catLabel(x)!==cat) return false;
  if(p.cityKey && cityKeyOf(x)!==p.cityKey) return false;
  if(p.catSel){
    const L=catLabel(x);
    const ok = p.catSel==='Hotel & Conference' ? (L==='Hotel & Conference'||L==='Hotel') : L===p.catSel;
    if(!ok) return false;
  }
  if(p.areaMin && x.area && x.area<p.areaMin) return false;
  if(p.capMin && x.cap && x.cap<p.capMin) return false;
  return true;
}
function pqDesc(p){
  const a=[];
  if(p.cityKey) a.push('city '+(CITYEN[p.cityKey]||p.cityKey));
  if(p.catSel) a.push(p.catSel);
  if(p.areaMin) a.push('≥ '+p.areaMin.toLocaleString()+' sqm (unknown kept)');
  if(p.capMin) a.push('≥ '+p.capMin.toLocaleString()+' people (unknown kept)');
  return a.join(' · ');
}
async function loadAll(){
  const [D,P,C]=await Promise.all([
    fetch(BASE+'data/data.json').then(r=>r.json()),
    fetch(BASE+'data/picks.json').then(r=>r.json()),
    fetch(BASE+'data/collections.json').then(r=>r.json()).catch(()=>[])
  ]);
  window.__D=D;
  return {D,P,C};
}
// ---- 搜索日志（只收搜索信息，不收人：无 IP/UA/Referer/Cookie）----
const LOG_ENDPOINT='https://www.onsiteclub.com/venue-log';
const SITE=(()=>{const h=location.hostname;return h.endsWith('eventthing.ai')?'e9':(h.endsWith('github.io')?'gh':'local');})();
const LOG_LOCAL=new URLSearchParams(location.search).has('loglocal');
function trackSearch(info){
  try{
    const local=LOG_LOCAL;
    const ep=local?'http://127.0.0.1:8791/venue-log':LOG_ENDPOINT;
    const body=JSON.stringify({q:info.q||'',city:info.city||'',type:info.type||'',page:info.page||1,n:info.n||0,site:SITE,v:'1'});
    fetch(ep,{method:'POST',mode:'cors',body:body,headers:{'Content-Type':'text/plain;charset=UTF-8'},keepalive:true}).catch(()=>{});
  }catch(e){}
}
function head(){
  return `<header><div class="wrap bar">
  <a class="logo" href="${BASE}index.html"><span>EVENTTHING</span><span class="en">VENUES</span></a>
  <span class="badge">PREVIEW</span>
  <div class="spacer"></div>
  <nav class="secnav"><a href="${BASE}search.html">Search</a><a href="${BASE}index.html#picks">Picks</a><a href="${BASE}index.html#libraries">Libraries</a><a href="${BASE}index.html#brief">Send brief</a></nav>
</div></header>`;
}
