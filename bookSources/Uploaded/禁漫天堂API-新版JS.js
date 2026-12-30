/* 禁漫天堂 API — 纯 JavaScript 单文件书源
 * 原版 JSON 源保留；本文件用于新版 JS 源导入测试。
 * 图片解码采用源内下载+Bitmap分片还原+Base64输出，失败时回退原图。
 */
var config = {
  "bookSourceUrl": "https://www.cdngwc.cc##禁漫API",
  "bookSourceName": "🔞禁漫天堂API",
  "bookSourceType": 2,
  "bookUrlPattern": "https?://(?:www[.])?(?:cdngwc[.](?:cc|net|club)|cdnhjk[.]net)/album[?]id=[0-9]+",
  "header": "<js>(function(){var t;try{t=String(source.get('jmts')||'');}catch(e){t='';}if(t.length<5){t=String(Math.floor(Date.now()/1000));try{source.put('jmts',t);}catch(e){}}var u='Mozilla/5.0 (Linux; Android 13; abcdef123 Build/TQ1A.230305.002; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/114.0.5735.196 Safari/537.36';var o={};o.token=String(java.md5Encode(t+'185Hcomic3PAPP7R'));o.tokenparam=t+',2.1.7';o['user-agent']=u;o['X-Requested-With']='com.JMComic3.app';return JSON.stringify(o);})()</js>",
  "concurrentRate": "2/1000",
  "enabledCookieJar": true,
  "loginUi": [{"name":"账号","type":"text","action":""},{"name":"密码","type":"password","action":""},{"name":"🔑 登录","type":"button","action":"jmDoLogin()"},{"name":"✅ 检测登录态","type":"button","action":"jmLoginState()"},{"name":"🚪 清除登录","type":"button","action":"jmLogout()"},{"name":"🛰 API线路1 cdngwc.cc","type":"button","action":"jmSetApi(0)"},{"name":"🛰 API线路2 cdnhjk.net","type":"button","action":"jmSetApi(1)"},{"name":"🛰 API线路3 cdngwc.net","type":"button","action":"jmSetApi(2)"},{"name":"🛰 API线路4 cdngwc.club","type":"button","action":"jmSetApi(3)"},{"name":"🛰 API线路5 cdnutc.me","type":"button","action":"jmSetApi(4)"},{"name":"📡 自动选最快API","type":"button","action":"jmAutoHost()"},{"name":"🖼 图床1 jmapiproxy1","type":"button","action":"jmSetImg(0)"},{"name":"🖼 图床2 jmapiproxy2","type":"button","action":"jmSetImg(1)"},{"name":"🖼 图床3 msp2.proxy2","type":"button","action":"jmSetImg(2)"},{"name":"🖼 图床4 jmapinodeudzn","type":"button","action":"jmSetImg(3)"},{"name":"🔓 图解码开关(排查)","type":"button","action":"jmRawToggle()"},{"name":"🛰 线路·图诊断","type":"button","action":"java.longToast('API: '+jmhost(source)+' / 图床: '+jmimg(source)+' / 图诊断: '+(jmg(source,'jmdl')||'无'))"}],
  "exploreUrl": [
    {
      "title": "官方推荐",
      "url": "https://www.cdngwc.cc/latest"
    },
    {
      "title": "随机推荐",
      "url": "https://www.cdngwc.cc/random_recommend"
    },
    {
      "title": "完结连载·全部",
      "url": "https://www.cdngwc.cc/serialization?type=all&date=0"
    },
    {
      "title": "完结连载·日漫",
      "url": "https://www.cdngwc.cc/serialization?type=manga&date=0"
    },
    {
      "title": "完结连载·韩漫",
      "url": "https://www.cdngwc.cc/serialization?type=hanman&date=0"
    },
    {
      "title": "综合榜单",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=0&o=mr"
    },
    {
      "title": "同人",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=doujin&o=mr"
    },
    {
      "title": "同人·CG",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=doujin_CG&o=mr"
    },
    {
      "title": "同人·汉化",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=doujin_chinese&o=mr"
    },
    {
      "title": "同人·日文",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=doujin_japanese&o=mr"
    },
    {
      "title": "同人·去码",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=doujin_no_mosaic&o=mr"
    },
    {
      "title": "同人·上色",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=doujin_coloring&o=mr"
    },
    {
      "title": "单本",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=single&o=mr"
    },
    {
      "title": "单本·汉化",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=single_chinese&o=mr"
    },
    {
      "title": "单本·日文",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=single_japanese&o=mr"
    },
    {
      "title": "单本·青年漫",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=single_youth&o=mr"
    },
    {
      "title": "单本·去码",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=single_no_mosaic&o=mr"
    },
    {
      "title": "单本·上色",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=single_coloring&o=mr"
    },
    {
      "title": "短篇",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=short&o=mr"
    },
    {
      "title": "短篇·汉化",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=short_chinese&o=mr"
    },
    {
      "title": "短篇·日文",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=short_japanese&o=mr"
    },
    {
      "title": "短篇·去码",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=short_no_mosaic&o=mr"
    },
    {
      "title": "短篇·上色",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=short_coloring&o=mr"
    },
    {
      "title": "其他",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=another&o=mr"
    },
    {
      "title": "其他漫画",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=another_other&o=mr"
    },
    {
      "title": "3D",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=another_3d&o=mr"
    },
    {
      "title": "韩漫",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=hanman&o=mr"
    },
    {
      "title": "韩漫·汉化",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=hanman_chinese&o=mr"
    },
    {
      "title": "美漫",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=meiman&o=mr"
    },
    {
      "title": "美漫·18Scan",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=meiman_18scan&o=mr"
    },
    {
      "title": "美漫·Manhwa",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=meiman_manhwa&o=mr"
    },
    {
      "title": "美漫·Comic",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=meiman_comic&o=mr"
    },
    {
      "title": "美漫·其他",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=meiman_other&o=mr"
    },
    {
      "title": "美漫·Irodori",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=meiman_irodori&o=mr"
    },
    {
      "title": "美漫·Fakku",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=meiman_fakku&o=mr"
    },
    {
      "title": "Cosplay",
      "url": "https://www.cdngwc.cc/categories/filter?order=&c=another_cosplay&o=mr"
    },
    {
      "title": "我的收藏",
      "url": "https://www.cdngwc.cc/favorite?folder_id=0&o=mr"
    }
  ]
};


var JMS='185Hcomic3PAPP7R';
var JMS2='18comicAPPContent';
var JMV='2.1.7';
var JMU='Mozilla/5.0 (Linux; Android 13; abcdef123 Build/TQ1A.230305.002; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/114.0.5735.196 Safari/537.36';
var JMHS='www.cdngwc.cc,www.cdnhjk.net,www.cdngwc.net,www.cdngwc.club';
var JMIMS='cdn-msp.jmapiproxy1.cc,cdn-msp.jmapiproxy2.cc,cdn-msp2.jmapiproxy2.cc,cdn-msp.jmapinodeudzn.net';
var JMSC=220980;
var JMSC2=268850;
var JMSC3=421926;
function gv(o,k){try{var f=o[k];return typeof f==='function'?f.call(o):f;}catch(e){return null;}}
function jmg(sv,k){try{var v=sv.get(k);if(v==null)return null;var s=String(v);if(s.length<1)return null;return s;}catch(e){return null;}}
function jmp(sv,k,v){try{sv.put(k,String(v));}catch(e){}}
function jmts(sv){var t=jmg(sv,'jmts');if(t==null||t.length<5){t=String(Math.floor(Date.now()/1000));jmp(sv,'jmts',t);}return t;}
function jmnewts(sv){var t=String(Math.floor(Date.now()/1000));jmp(sv,'jmts',t);return t;}
function jmhost(sv){var h=jmg(sv,'jmh');if(h==null){return 'www.cdngwc.cc';}return h;}
function jmimg(sv){var h=jmg(sv,'jmim');if(h==null){return 'cdn-msp.jmapiproxy1.cc';}return h;}
function jmhead(jv,sv,t,sec){var o={};o.token=String(jv.md5Encode(t+(sec||JMS)));o.tokenparam=t+','+JMV;o['user-agent']=JMU;o['X-Requested-With']='com.JMComic3.app';o['Content-Type']='application/x-www-form-urlencoded';return o;}
function jmdec(jv,s,t){try{return String(jv.aesBase64DecodeToString(String(s),String(jv.md5Encode(t+JMS)),'AES/ECB/PKCS5Padding',''));}catch(e){return null;}}
function jmhead(jv,sv,t,sec){var o={};o.token=String(jv.md5Encode(t+(sec||JMS)));o.tokenparam=t+','+JMV;o['user-agent']=JMU;o['X-Requested-With']='com.JMComic3.app';o['Content-Type']='application/x-www-form-urlencoded';return o;}
function jmpost(jv,u,b,hd){var hs=String(JSON.stringify(hd));
 try{return jv.post(String(u),String(b),hs);}catch(e1){}
 try{var m=new Packages.java.util.HashMap();
  m.put('token',String(hd.token));m.put('tokenparam',String(hd.tokenparam));m.put('user-agent',String(hd['user-agent']));m.put('X-Requested-With',String(hd['X-Requested-With']));m.put('Content-Type',String(hd['Content-Type']));
  return jv.post(String(u),String(b),m);
 }catch(e2){return null;}
}
function jmget(jv,sv,path,post,body){var h=jmhost(sv);var tries=0;var ts=jmts(sv);var last=null;
 for(var r=0;r<2;r++){
  try{
   var hd=jmhead(jv,sv,ts,JMS);
   var resp=null;
   if(post){resp=jmpost(jv,'https://'+h+path,body||'',hd);}
   else{resp=jv.connect(String('https://'+h+path),String(JSON.stringify(hd)));}
   if(resp==null){throw 'resp null';}
   var b=String(gv(resp,'body'));
   var o=JSON.parse(b);
   if(o&&o.code===200){
    var d=o.data;var s=String(d);
    if(s.length>1){
     if(s.charAt(0)!=='{'&&s.charAt(0)!=='['){s=jmdec(jv,s,ts);if(s==null||s.length<1){throw 'dec fail';}}
    } else {s='{}';}
    return JSON.parse(s);
   }
   if(o&&o.code===401){throw '401';}
   last='code '+o.code;
  }catch(e){last=String(e);if(String(e).length>220)last='net: '+String(e).substring(0,100);}
  ts=jmnewts(sv);
 }
 return null;
}
function jmcat(jv,sv,o){var out=[];
 try{
  var host=jmhost(sv);var imgH=jmimg(sv);
  var qj=String.fromCharCode(123,34,104,101,97,100,101,114,115,34,58);
  var cont=o&&o.content?o.content:(o&&o.list?o.list:null);
  if(cont==null)return out;
  for(var i=0;i<cont.length;i++){
   var c=cont[i];var id=String(c.id||'');
   if(id.length<1)continue;
   var n=String(c.name||'未知标题');
   var au=String(c.author||'');
   var hdo={};hdo['user-agent']=JMU;hdo['X-Requested-With']='com.JMComic3.app';
   var cv='https://'+imgH+'/media/albums/'+id+'_3x4.jpg?v=1'+','+qj+JSON.stringify(JSON.stringify(hdo))+'}}';
   var ep=c.latest_ep?String(c.latest_ep):'';
   out.push(String(JSON.stringify({name:n,author:au,aid:id,url:'https://'+host+'/album?id='+id,cover:cv,ep:ep})));
  }
 }catch(e){}
 return out;
}
function jmnum(jv,aid,fn){aid=parseInt(aid,10)||0;
 if(aid<JMSC)return 0;
 if(aid<JMSC2)return 10;
 var x=aid<JMSC3?10:8;
 var h=String(jv.md5Encode(String(aid)+String(fn)));
 var c=h.charCodeAt(h.length-1);
 return (c%x)*2+2;
}
function jmpid(U){var i=U.indexOf('/media/photos/');if(i<0)return null;
 var t=U.substring(i+14);var ps=t.split('/');if(ps.length<1)return null;
 var pid=ps[0].split('?')[0];var f=ps[1];if(f==null)return null;
 var name=f.split('?')[0].split('.')[0];var ext='';
 if(f.indexOf('.')>=0)ext=f.split('?')[0].split('.').pop();
 return {pid:parseInt(pid,10)||0,fn:name,ext:String(ext).toLowerCase()};
}



/* 禁漫天堂 API 纯 JS 入口。网络、签名、AES、图片解码继续复用 jsLib 与 ruleContent.imageDecode。 */
function jmSourceHost(){return jmhost(source);}
function jmToBooks(data){
 var raw=jmcat(java,source,data)||[];var out=[];
 for(var i=0;i<raw.length;i++){try{var x=typeof raw[i]==='string'?JSON.parse(raw[i]):raw[i];if(!x||!x.url)continue;out.push({name:String(x.name||''),author:String(x.author||''),bookUrl:String(x.url),coverUrl:String(x.cover||''),intro:String(x.ep||'')});}catch(e){}}
 return out;
}
function jmQuery(path,key,value){
 var re=new RegExp('([?&])'+key+'=[^&]*');
 if(re.test(path))return path.replace(re,'$1'+key+'='+encodeURIComponent(String(value)));
 return path+(path.indexOf('?')>=0?'&':'?')+key+'='+encodeURIComponent(String(value));
}
function jmExplorePath(url,page,sortKey){
 var path=String(url||'').replace(/^https?:\/\/[^/]+/i,'');
 if(path.indexOf('/')!==0)path='/'+path;
 path=path.replace(/\{\{page\}\}/g,String(page||1));
 if(path.indexOf('/latest')===0){var apiPage=Math.max(0,(parseInt(page,10)||1)-1);path=jmQuery(path,'page',apiPage);}
 else if(path.indexOf('/random_recommend')!==0){path=jmQuery(path,'page',page||1);}
 if(sortKey)path=jmQuery(path,'o',sortKey);
 return path;
}
function search(key,page){
 var path='/search?search_query='+encodeURIComponent(String(key||''))+'&main_tag=0&page='+Math.max(1,parseInt(page,10)||1)+'&o=mr&t=a';
 var data=jmget(java,source,path);
 if(data==null)return [];
 if(data.redirect_aid!=null){var id=String(data.redirect_aid);if(id.length>1)return [{name:String(data.search_query||id),bookUrl:'https://'+jmSourceHost()+'/album?id='+id,coverUrl:'https://'+jmimg(source)+'/media/albums/'+id+'_3x4.jpg?v=1'}];}
 return jmToBooks(data);
}
function explore(url,page,sortKey,filters){
 var path=jmExplorePath(url,page,sortKey);
 var data=jmget(java,source,path);
 if(data==null)return [];
 if(path.indexOf('/latest')===0||path.indexOf('/random_recommend')===0)data={content:data};
 return jmToBooks(data);
}
function getExploreCategories(){
 var out=[];var H=jmSourceHost();
 function header(t){out.push({title:t,type:'text',style:{layout_flexBasisPercent:1}});}
 function add(t,c){out.push({title:t,type:'url',url:'https://'+H+'/categories/filter?order=&c='+encodeURIComponent(c)+'&o=mr'});}
 header('官方推荐');
 out.push({title:'最新更新',url:'https://'+H+'/latest'});
 out.push({title:'随机推荐（单页）',url:'https://'+H+'/random_recommend'});
 var ser=[['all','全部'],['manga','日漫'],['hanman','韩漫']];
 for(var si=0;si<ser.length;si++)out.push({title:'完结连载·'+ser[si][1],url:'https://'+H+'/serialization?type='+ser[si][0]+'&date=0'});
 try{
  var wk=jmget(java,source,'/week');var cats=wk&&wk.categories;var types=wk&&wk.type;
  if(cats&&cats.length&&types&&types.length){header('每周必看');for(var i=0;i<cats.length;i++){var c=cats[i]||{};var id=String(c.id||'');var title=String(c.title||'');if(!id||!title)continue;for(var j=0;j<types.length;j++){var t=types[j]||{};if(t.id==null||t.title==null)continue;out.push({title:'每周必看·'+title+(c.time?'·'+String(c.time):'')+'·'+String(t.title),url:'https://'+H+'/week/filter?id='+encodeURIComponent(id)+'&type='+encodeURIComponent(String(t.id))});}}}
 }catch(e){}
 header('综合排行榜');
 add('综合榜单','0');
 header('同人');
 add('同人','doujin');
 var dou=[['CG','CG'],['汉化','chinese'],['日文','japanese'],['去码','no_mosaic'],['上色','coloring']];
 for(var d=0;d<dou.length;d++)add('同人·'+dou[d][0],'doujin_'+dou[d][1]);
 header('单本');
 add('单本','single');
 var sin=[['汉化','chinese'],['日文','japanese'],['青年漫','youth'],['去码','no_mosaic'],['上色','coloring']];
 for(var s=0;s<sin.length;s++)add('单本·'+sin[s][0],'single_'+sin[s][1]);
 header('短篇');
 add('短篇','short');
 var sho=[['汉化','chinese'],['日文','japanese'],['去码','no_mosaic'],['上色','coloring']];
 for(var sh=0;sh<sho.length;sh++)add('短篇·'+sho[sh][0],'short_'+sho[sh][1]);
 header('其他');
 add('其他','another');
 add('其他漫画','another_other');
 add('3D','another_3d');
 header('韩漫');
 add('韩漫','hanman');
 add('韩漫·汉化','hanman_chinese');
 header('美漫');
 add('美漫','meiman');
 var mea=[['18Scan','18scan'],['Manhwa','manhwa'],['Comic','comic'],['其他','other'],['Irodori','irodori'],['Fakku','fakku']];
 for(var m=0;m<mea.length;m++)add('美漫·'+mea[m][0],'meiman_'+mea[m][1]);
 add('3D·独立分类','3D');
 add('Cosplay·独立分类','another_cosplay');
 try{
  var official=jmget(java,source,'/categories');var oc=official&&official.categories;
  if(oc&&oc.length){var known={doujin:1,single:1,short:1,another:1,hanman:1,meiman:1,'3D':1,another_cosplay:1};var extras=[];
   for(var oi=0;oi<oc.length;oi++){var item=oc[oi]||{};var slug=String(item.slug||'').trim();var label=String(item.name||'').trim();if(slug&&label&&!known[slug])extras.push({slug:slug,label:label});}
   if(extras.length){header('其他官方分类');for(var ex=0;ex<extras.length;ex++)add(extras[ex].label,extras[ex].slug);}
  }
 }catch(e2){}
 try{
  var tagData=jmget(java,source,'/categories');
  var blocks=tagData&&tagData.blocks;
  if(blocks&&blocks.length){
   header('官方标签·关键词搜索');
   for(var bi=0;bi<blocks.length;bi++){
    var block=blocks[bi]||{};
    var values=block.content||[];
    if(!values.length)continue;
    header(String(block.title||('标签分组'+(bi+1))));
    for(var ti=0;ti<values.length;ti++){
     var value=values[ti];
     var label='';
     if(value!=null&&typeof value==='object')label=String(value.name||value.title||value.tag||value.label||'');
     else label=String(value==null?'':value);
     label=label.trim();
     if(!label)continue;
     out.push({title:label,url:'https://'+H+'/search?search_query='+encodeURIComponent(label)+'&main_tag=0&o=mr&t=a'});
    }
   }
  }
 }catch(tagError){}
 header('我的收藏');
 out.push({title:'全部收藏·默认夹',url:'https://'+H+'/favorite?folder_id=0&o=mr'});
 try{var fo=jmget(java,source,'/favorite?page=1&folder_id=0&o=mr');var folders=fo&&fo.folder_list;if(folders&&folders.length){for(var fi=0;fi<folders.length;fi++){var f=folders[fi]||{};var fid=String(f.FID||f['0']||'');var fn=String(f.name||f['2']||('收藏夹'+(fi+1)));if(fid&&fid!=='0')out.push({title:'收藏夹·'+fn,url:'https://'+H+'/favorite?folder_id='+encodeURIComponent(fid)+'&o=mr'});}}}catch(e3){}
 return out;
}
function getExploreSorts(url){
 var u=String(url||'');if(u.indexOf('/categories/filter')<0&&u.indexOf('/favorite')<0)return [];
 var a=[{key:'mr',label:'最新',default:true},{key:'mv',label:'最多观看'},{key:'mp',label:'最多图片'},{key:'tf',label:'最多收藏'}];
 if(/[?&]c=0(?:&|$)/.test(u))a.push({key:'mv_t',label:'日榜'},{key:'mv_w',label:'周榜'},{key:'mv_m',label:'月榜'});
 return a;
}
function getExploreFilters(url){return [];}
function getBookInfo(book){
 var legacy=(function(){
 try{
  var bu=String(book.bookUrl||'');
  var path=bu;var pi=bu.indexOf('/album');
  if(pi>=0){path=bu.substring(pi);}else{return String(JSON.stringify({name:'加载异常',author:'',tags:'',cover:'',toc:'',aid:'',views:'',lc:'',fav:false,like:false,desc:'详情地址无效'}));}
  var a=jmget(java,source,path);
  if(a==null||a.id==null){return String(JSON.stringify({name:'加载失败',author:'',tags:'',cover:'',toc:'',aid:'',views:'',lc:'',fav:false,like:false,desc:'详情获取失败，请稍后重试或切换线路'}));}
  var id=String(a.id);
  var nl=String.fromCharCode(10);
  var hosts=jmhost(source);var imgH=jmimg(source);
  var hdo={};hdo['user-agent']=JMU;hdo['X-Requested-With']='com.JMComic3.app';
  var qj=String.fromCharCode(123,34,104,101,97,100,101,114,115,34,58);
  var cv='https://'+imgH+'/media/albums/'+id+'_3x4.jpg?v=1'+','+qj+JSON.stringify(JSON.stringify(hdo))+'}}';
  var au='';if(a.author!=null&&a.author.length){for(var x=0;x<a.author.length;x++){au+=(x>0?',':'')+String(a.author[x]);}}
  var tags='';if(a.tags!=null&&a.tags.length){for(var x2=0;x2<a.tags.length;x2++){tags+=(x2>0?',':'')+String(a.tags[x2]);}}
  var desc=String(a.description||'');
  var lc='';if(a.series!=null&&a.series.length){lc=String(a.series[a.series.length-1].name||'');}
  var views=String(a.total_views||'');
  var cat='';if(a.category!=null)cat=String(a.category.title||'');
  jmp(source,'jmalb_'+id,JSON.stringify({id:id,name:String(a.name||''),author:au,tags:tags,series:(a.series||[]),desc:desc,imgH:imgH}));
  var info=desc;
  if(views.length)info+=nl+'观看: '+views;
  if(cat.length)info+=nl+'分类: '+cat;
  if(lc.length)info+=nl+'最新: '+lc;
  function esc(s){var st=String(s||'');st=st.split('&').join('&amp;');st=st.split('<').join('&lt;');st=st.split('>').join('&gt;');return st;}
  var Q=String.fromCharCode(34);
  var q1=String.fromCharCode(39);
  var favJs='[]';
  var ush='';
  var curFav=(a.is_favorite===true)?'<span style=color:#7f7>已收藏</span>':'<span style=color:#ccc>未收藏</span>';
  try{
   var foObj=jmget(java,source,'/favorite?page=1&folder_id=0&o=mr');
   var folArr=(foObj!=null&&foObj.folder_list!=null)?foObj.folder_list:[];
   if(folArr.length>0){
    var fstr=JSON.stringify(folArr);
    favJs=fstr.split(q1).join('\\\\'+q1);
    for(var fi=0;fi<folArr.length;fi++){
     var fo=folArr[fi];var fid=String(fo.FID||fo['0']||'');var fnm=String(fo.name||fo['2']||('收藏夹'+(fi+1)));
     ush+='<button class=b onclick='+Q+'jmfav('+fi+')'+Q+'>＋ '+esc(fnm)+'</button>';
    }
   } else {
    ush='<div class=n>未登录或暂无收藏夹：请先到书源菜单→登录，成功后再回详情页下拉刷新</div>';
   }
  }catch(e3){ush='<div class=n>收藏夹获取失败(未登录?)</div>';}
  var tpv=jmts(source)+','+JMV;
  var tok=String(java.md5Encode(jmts(source)+JMS));
  var pnl='<useweb><html><head><meta name=viewport content='+Q+'width=device-width,initial-scale=1'+Q+'><style>body{background:#16181d;color:#d8d8d8;font-family:sans-serif;margin:10px}b{color:#fff}h2{margin:4px 0;font-size:17px}.n{color:#9aa;font-size:12px;line-height:1.5}.b{display:inline-block;margin:4px;padding:7px 13px;border-radius:16px;border:1px solid #4a7;background:#223;color:#fff;font-size:13px}</style></head><body>';
  pnl+='<h2>'+esc(String(a.name||''))+'</h2>';
  pnl+='<div class=n>作者: '+esc(au)+'</div>';
  if(cat.length)pnl+='<div class=n>分类: '+esc(cat)+'</div>';
  if(views.length)pnl+='<div class=n>观看: '+views+'</div>';
  if(desc.length)pnl+='<div class=n>'+esc(desc)+'</div>';
  pnl+='<div class=n>--- 收藏夹 '+curFav+' ---</div>'+ush;
  pnl+='<div class=n>提示: 移动API暂无指定收藏夹参数，全部加入默认收藏夹</div>';
  pnl+='<script>';
  pnl+='var AID='+q1+id+q1+';';
  pnl+='var TOK='+q1+tok+q1+';';
  pnl+='var TPV='+q1+tpv+q1+';';
  pnl+='var JUA='+q1+JMU+q1+';';
  pnl+='var HOST='+q1+hosts+q1+';';
  pnl+='var FN='+q1+esc(String(a.name||'')).split(q1).join('')+q1+';';
  pnl+='var FAVS='+q1+favJs+q1+';';
  pnl+='try{FAVS=JSON.parse(FAVS);}catch(e){FAVS=[];}';
  pnl+='function hd(){var o={};o.token=TOK;o.tokenparam=TPV;o['+Q+'user-agent'+Q+']=JUA;o['+Q+'X-Requested-With'+Q+']='+q1+'com.JMComic3.app'+q1+';o['+Q+'Content-Type'+Q+']='+q1+'application/x-www-form-urlencoded'+q1+';return JSON.stringify(o);}';
  pnl+='function jmfav(i){try{var f=FAVS[i]||{};var fid=String(f.FID||f['+Q+'0'+Q+']||'+q1+'0'+q1+');if(fid.length<1){fid='+q1+'0'+q1+';}var b='+q1+'aid='+q1+'+AID+'+q1+'&folder_id='+q1+'+fid;var r=java.post('+q1+'https://'+q1+'+HOST+'+q1+'/favorite'+q1+',b,hd());var s=String(r);var o=null;try{o=JSON.parse(s);}catch(e2){}if(o&&o.code===200){java.longToast('+q1+'✔ 已提交收藏['+q1+'+FN+'+q1+']'+q1+'+((fid!=='+q1+'0'+q1+')?('+q1+'夹'+q1+'+fid):'+q1+'默认夹'+q1+')+'+q1+': 下拉刷新详情页可见'+q1+');}else if(o&&o.code===401){java.longToast('+q1+'未登录，收藏失败'+q1+');}else{java.longToast('+q1+'收藏请求异常: '+q1+'+(s||'+q1+''+q1+').substring(0,60));}}catch(e){java.longToast('+q1+'收藏出错: '+q1+'+String(e).substring(0,80));}}';
  pnl+='</script></body></html></useweb>';
  info=pnl;
  var out={};out.name=String(a.name||'');out.author=au;out.tags=tags;out.cover=cv;out.toc='https://'+hosts+'/album?id='+id;out.aid=id;out.views=views;out.lc=lc;out.fav=(a.is_favorite===true);out.like=(a.liked===true);out.desc=info;
  return String(JSON.stringify(out));
 }catch(e){
  return String(JSON.stringify({name:'加载异常',author:'',tags:'',cover:'',toc:'',aid:'',views:'',lc:'',fav:false,like:false,desc:String(e).substring(0,120)}));
 }
})();
 if(typeof legacy==='string'){try{legacy=JSON.parse(legacy);}catch(parseError){legacy={name:'加载异常',author:'',tags:'',cover:'',toc:'',lc:'',desc:'详情数据解析失败'};}}
 return {name:legacy.name,author:legacy.author,kind:legacy.tags,coverUrl:legacy.cover,tocUrl:legacy.toc,latestChapterTitle:legacy.lc,intro:legacy.desc};
}
function getChapters(book){
 var raw=(function(){var out=[];
 try{
  var host=jmhost(source);
  function aidOf(bu){var i=String(bu).indexOf('id=');if(i<0)return '';var t=String(bu).substring(i+3);var j=0;while(j<t.length){var ch=t.charAt(j);if(ch>='0'&&ch<='9'){j++;}else{break;}}return t.substring(0,j);}
  var aid='';
  try{aid=aidOf(book.tocUrl);}catch(e){}
  if(aid.length<1){try{aid=aidOf(book?book.tocUrl:'');}catch(e2){}}
  var obj=null;
  var cache=jmg(source,'jmalb_'+aid);
  if(cache!=null){try{obj=JSON.parse(cache);}catch(e){obj=null;}}
  if(obj==null){
   obj=jmget(java,source,'/album?id='+aid);
   if(obj!=null){jmp(source,'jmalb_'+aid,JSON.stringify({id:aid,name:String(obj.name||''),author:'',tags:'',series:(obj.series||[]),desc:'',imgH:jmimg(source)}));}
  }
  if(obj==null){out.push(String(JSON.stringify({n:'目录获取失败：详情缓存丢失，请回到详情页刷新',cid:'https://'+host+'/chapter?id=0'})));return out;}
  var ser=obj.series||[];
  var bookName=String(obj.name||'');
  var i=0;
  if(ser.length<1){
   out.push(String(JSON.stringify({n:bookName.length?bookName:'全一话',cid:'https://'+host+'/chapter?id='+aid})));
  } else {
   for(i=0;i<ser.length;i++){var p=ser[i];var pid=String(p.id||'');if(pid.length<1)continue;out.push(String(JSON.stringify({n:String(p.name||('第'+i+'话')),cid:'https://'+host+'/chapter?id='+pid})));}
  }
 }catch(e){out=[];}
 return out;
})()
;var out=[];
 if(raw&&raw.length){for(var i=0;i<raw.length;i++){try{out.push(typeof raw[i]==='string'?JSON.parse(raw[i]):raw[i]);}catch(e){}}}
 return out;
}
function getContent(chapter,book,nextChapterUrl){
 return (function(){
 try{
  var bu=String(chapter.url||'');
  var pid='';
  var i9=bu.indexOf('id=');if(i9>=0){var t9=bu.substring(i9+3);var j9=0;while(j9<t9.length){var ch9=t9.charAt(j9);if(ch9>='0'&&ch9<='9'){j9++;}else{break;}}pid=t9.substring(0,j9);}
  if(pid.length<1){return '章节地址无效';}
  var c=jmget(java,source,'/chapter?id='+pid);
  if(c==null){return '本章获取失败，请下拉重试或切换线路';}
  var imgs=c.images||[];
  if(imgs.length<1){return '本章暂无图片或需要登录(章节可能因版权锁定)';}
  var imgH=jmimg(source);
  var ts=jmts(source);
  var Q=String.fromCharCode(34);
  var cl=String.fromCharCode(10);
  var html='';
  for(var i=0;i<imgs.length;i++){
   var n=String(imgs[i]);
   html+='<img src='+Q+'https://'+imgH+'/media/photos/'+pid+'/'+n+'?v='+ts+Q+'>'+cl;
  }
  return html;
 }catch(e){return '本章解析失败: '+String(e).substring(0,120);}
})()
;
}



/* 新版单文件书源兼容层：章节契约与图片乱序还原 */
function getChapters(book) {
  var aid = "";
  var toc = String((book && (book.tocUrl || book.bookUrl)) || "");
  var match = toc.match(/[?&]id=(\d+)/);
  if (match) aid = match[1];
  if (!aid) throw new Error("作品 ID 缺失，无法读取目录");
  var cached = jmg(source, "jmalb_" + aid);
  var obj = null;
  if (cached) { try { obj = JSON.parse(cached); } catch (e) {} }
  if (!obj) obj = jmget(java, source, "/album?id=" + aid);
  if (!obj) throw new Error("目录获取失败，请返回详情页刷新后重试");
  var series = obj.series || [];
  if (!series.length) return [{title: String(obj.name || "全一话"), url: "https://" + jmhost(source) + "/chapter?id=" + aid}];
  var out = [];
  for (var i = 0; i < series.length; i++) {
    var item = series[i] || {};
    var id = String(item.id || "");
    if (!id) continue;
    out.push({title: String(item.name || ("第" + (i + 1) + "话")), url: "https://" + jmhost(source) + "/chapter?id=" + id});
  }
  return out;
}
function jmDecodeImageDataUri(url, pid, filename) {
  var ext = String(filename || "").split("?")[0].split(".").pop().toLowerCase();
  if (ext === "gif") return null;
  var raw = jmg(source, "jmraw");
  if (String(raw) === "1") return null;
  var n = jmnum(java, pid, String(filename).split("?")[0].split(".")[0]);
  if (n <= 0) return null;
  try {
    var headers = {};
    headers["user-agent"] = JMU;
    headers["X-Requested-With"] = "com.JMComic3.app";
    var reqUrl = url + "," + String.fromCharCode(123,34,104,101,97,100,101,114,115,34,58) + JSON.stringify(JSON.stringify(headers)) + "}";
    var path = java.downloadFile(reqUrl);
    var bytes = java.readFile(path);
    if (bytes == null || bytes.length < 8) return null;
    var BF = Packages.android.graphics.BitmapFactory;
    var bmp = BF.decodeByteArray(bytes, 0, bytes.length);
    if (bmp == null) return null;
    var w = bmp.getWidth(), h = bmp.getHeight();
    if (w < 4 || h < 4) return null;
    var dst = Packages.android.graphics.Bitmap.createBitmap(w, h, Packages.android.graphics.Bitmap.Config.ARGB_8888);
    var canvas = Packages.android.graphics.Canvas(dst);
    var paint = new Packages.android.graphics.Paint();
    var over = h % n, move = Math.floor(h / n);
    for (var i = 0; i < n; i++) {
      var height = move;
      var sy = h - move * (i + 1) - over;
      var dy = move * i;
      if (i === 0) height += over; else dy += over;
      if (sy < 0) sy = 0;
      if (sy + height > h) height = h - sy;
      if (dy < 0) dy = 0;
      if (dy + height > h) height = h - dy;
      canvas.drawBitmap(bmp,
        new Packages.android.graphics.Rect(0, sy, w, sy + height),
        new Packages.android.graphics.Rect(0, dy, w, dy + height), paint);
    }
    var stream = new Packages.java.io.ByteArrayOutputStream();
    dst.compress(Packages.android.graphics.Bitmap.CompressFormat.PNG, 100, stream);
    var encoded = Packages.android.util.Base64.encodeToString(stream.toByteArray(), 2);
    try { bmp.recycle(); dst.recycle(); stream.close(); } catch (ignore) {}
    return "data:image/png;base64," + String(encoded);
  } catch (e) {
    try { java.log("禁漫图片解码回退原图: " + String(e)); } catch (ignore2) {}
    return null;
  }
}
function getContent(chapter, book, nextChapterUrl) {
  var chapterUrl = String((chapter && (chapter.url || chapter.cid)) || "");
  var match = chapterUrl.match(/[?&]id=(\d+)/);
  if (!match) return "章节地址无效";
  var pid = match[1];
  var data = jmget(java, source, "/chapter?id=" + pid);
  if (!data) return "本章获取失败，请下拉重试或切换线路";
  var images = data.images || [];
  if (!images.length) return "本章暂无图片或需要登录（章节可能因版权锁定）";
  var host = jmimg(source), ts = jmts(source), html = "";
  var headers = {};
  headers["user-agent"] = JMU;
  headers["X-Requested-With"] = "com.JMComic3.app";
  for (var i = 0; i < images.length; i++) {
    var name = String(images[i]);
    var url = "https://" + host + "/media/photos/" + pid + "/" + name + "?v=" + ts;
    var decoded = jmDecodeImageDataUri(url, pid, name);
    var src = decoded || (url + "," + String.fromCharCode(123,34,104,101,97,100,101,114,115,34,58) + JSON.stringify(JSON.stringify(headers)) + "}");
    html += '<img src="' + src + '" />';
  }
  return html;
}


/* 保留原书源登录、收藏线路及图像诊断操作 */

function jmLoginRow(v){var m=(JMHS||'').split(',');for(var i=0;i<m.length;i++){if(String(m[i]).indexOf(v)>=0)return '线路'+(i+1)+': '+m[i];}return (jmg(source,'jmh')||'www.cdngwc.cc');}
function jmSetHost(h){if(h==null||String(h).length<4){java.longToast('无效线路');return;}jmp(source,'jmh',String(h).trim());java.longToast('API线路已切换: '+h);}
function jmImgProbe(h){try{var hd={};hd['user-agent']=JMU;hd['X-Requested-With']='com.JMComic3.app';var r=java.connect(String('https://'+h+'/media/albums/441923_3x4.jpg?v=1'),String(JSON.stringify(hd)));var b=String(gv(r,'body'));if(b.length>800)return true;}catch(e){try{var r2=java.connect(String('https://'+h+'/'));}catch(e2){}}return false;}
function jmPick(k,label,list,i){var h=null;try{h=String(list[i]);}catch(e){}if(h==null||h.length<3){java.longToast(label+'线路无效');return 'no';}
 jmp(source,k,h);
 var t0=Date.now();var ok=false;
 try{if(k==='jmim'){ok=jmImgProbe(h);}else{var r=jmget(java,source,'/setting');ok=(r!=null);}}catch(e){}
 var ms=Date.now()-t0;
 if(ok){java.longToast('✅ 已选'+label+'线路'+(i+1)+': '+h+' 延迟'+ms+'ms');}
 else{java.longToast('⚠️ 已选'+label+'线路'+(i+1)+': '+h+' 测速失败 '+ms+'ms');}
 return 'ok';
}
function jmSetApi(i){return jmPick('jmh','API',String(JMHS+',www.cdnutc.me').split(','),i);}
function jmSetImg(i){return jmPick('jmim','图床',String(JMIMS).split(','),i);}
function jmAutoHost(){var hs=String(JMHS+',www.cdnutc.me').split(',');var best=null;var bestMs=99999;for(var i=0;i<hs.length;i++){var h=hs[i];jmp(source,'jmh',h);var t0=Date.now();var ok=false;try{var r=jmget(java,source,'/setting');ok=(r!=null);}catch(e){}var ms=Date.now()-t0;if(ok&&ms<bestMs){bestMs=ms;best=h;}}if(best==null){java.longToast('所有API线路不可达');}else{jmp(source,'jmh',best);java.longToast('✅ 已选最快API: '+best+' '+bestMs+'ms');}return 'ok';}
function jmLoginState(){var r=jmget(java,source,'/favorite?page=1&folder_id=0&o=mr');if(r==null){java.longToast('未登录或请求失败');return 'no';}var n=0;if(r.list!=null)n=r.list.length;if(r.folder_list!=null||r.count!=null){java.longToast('登录态有效，收藏夹 '+String(r.total||n)+' 本');return 'ok';}java.longToast('响应异常，可能未登录');return 'no';}
function jmDoLogin(){var info=null;try{info=source.getLoginInfoMap();}catch(e){info=null;}var uid='';var pwd='';try{if(info!=null){var a1=info.get('账号');if(a1!=null)uid=String(a1);var p1=info.get('密码');if(p1!=null)pwd=String(p1);if(uid.length<1){var u2=info.get('account');if(u2!=null)uid=String(u2);}if(pwd.length<1){var p2=info.get('password');if(p2!=null)pwd=String(p2);}}}catch(e){}
 if(uid.length<1||pwd.length<1){java.longToast('请先填写账号密码');return 'no';}
 var ts=jmts(source);var hd=jmhead(java,source,ts,JMS);
 var body='username='+java.encodeURI(uid)+'&password='+java.encodeURI(pwd);
 try{
  var resp=jmpost(java,'https://'+jmhost(source)+'/login',body,hd);
  if(resp==null){java.longToast('登录请求失败(版本不兼容)');return 'no';}
  var b=String(gv(resp,'body'));
  var o=JSON.parse(b);
  var s=String(o&&o.data?o.data:'');
  if(s.length>1&&s.charAt(0)!=='{'&&s.charAt(0)!=='['){s=jmdec(java,s,ts);}
  var d=JSON.parse(s);
  if(d==null||d.uid==null){java.longToast('登录失败: '+String(d&&d.msg?d.msg:'响应异常'));return 'no';}
  jmp(source,'jmu',String(d.username||uid));
  java.longToast('登录成功: '+String(d.username||uid)+' (金币'+String(d.coin||'?')+')');
  return 'ok';
 }catch(e){java.longToast('登录失败(网络或账号错误): '+String(e).substring(0,80));return 'no';}
}
function jmRawToggle(){var r=jmg(source,'jmraw');if(String(r)==='1'){jmp(source,'jmraw','0');java.longToast('🖼 图解码: 已开启乱序还原');}else{jmp(source,'jmraw','1');java.longToast('🖼 图解码: 已降级为原图直显(排查模式)');}return 'ok';}
function jmLogout(){try{var ck=cookie.removeCookie('https://'+jmhost(source));}catch(e){}try{jmp(source,'jmu','');}catch(e2){}java.longToast('已清除本线路登录Cookie');return 'ok';}
function login(){var info=null;try{info=source.getLoginInfoMap();}catch(e){info=null;}var ok=false;try{if(info!=null){var a1=info.get('账号');if(a1!=null&&String(a1).length>0)ok=true;var a2=info.get('account');if(a2!=null&&String(a2).length>0)ok=true;}}catch(e2){}if(!ok){java.longToast('填写账号密码后点右侧“登录”按钮');}return 'ok';}

