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
  "loginUi": "@js:\nvar list=[];\nlist.push({\"name\":\"账号\",\"type\":\"text\",\"default\":\"\",\"helpText\":\"禁漫天堂账号\"});\nlist.push({\"name\":\"密码\",\"type\":\"password\",\"default\":\"\",\"helpText\":\"禁漫天堂密码\"});\nlist.push({\"name\":\"loginBtn\",\"type\":\"button\",\"action\":\"jmDoLogin()\",\"viewName\":\"\\\"🔑 登录\\\"\"});\nlist.push({\"name\":\"stateBtn\",\"type\":\"button\",\"action\":\"jmLoginState()\",\"viewName\":\"\\\"✅ 检测登录态\\\"\"});\nlist.push({\"name\":\"logoutBtn\",\"type\":\"button\",\"action\":\"jmLogout()\",\"viewName\":\"\\\"🚪 清除登录\\\"\"});\nlist.push({\"name\":\"api1\",\"type\":\"button\",\"action\":\"jmSetApi(0)\",\"viewName\":\"jmLoginLineLabel(0)\"});\nlist.push({\"name\":\"api2\",\"type\":\"button\",\"action\":\"jmSetApi(1)\",\"viewName\":\"jmLoginLineLabel(1)\"});\nlist.push({\"name\":\"api3\",\"type\":\"button\",\"action\":\"jmSetApi(2)\",\"viewName\":\"jmLoginLineLabel(2)\"});\nlist.push({\"name\":\"api4\",\"type\":\"button\",\"action\":\"jmSetApi(3)\",\"viewName\":\"jmLoginLineLabel(3)\"});\nlist.push({\"name\":\"api5\",\"type\":\"button\",\"action\":\"jmSetApi(4)\",\"viewName\":\"jmLoginLineLabel(4)\"});\nlist.push({\"name\":\"autoApi\",\"type\":\"button\",\"action\":\"jmAutoHost()\",\"viewName\":\"\\\"📡 自动选择最快 API\\\"\"});\nlist.push({\"name\":\"img1\",\"type\":\"button\",\"action\":\"jmSetImg(0)\",\"viewName\":\"\\\"🖼 图床1 jmapiproxy1\\\"\"});\nlist.push({\"name\":\"img2\",\"type\":\"button\",\"action\":\"jmSetImg(1)\",\"viewName\":\"\\\"🖼 图床2 jmapiproxy2\\\"\"});\nlist.push({\"name\":\"img3\",\"type\":\"button\",\"action\":\"jmSetImg(2)\",\"viewName\":\"\\\"🖼 图床3 msp2.proxy2\\\"\"});\nlist.push({\"name\":\"img4\",\"type\":\"button\",\"action\":\"jmSetImg(3)\",\"viewName\":\"\\\"🖼 图床4 jmapinodeudzn\\\"\"});\nlist.push({\"name\":\"rawToggle\",\"type\":\"button\",\"action\":\"jmRawToggle()\",\"viewName\":\"\\\"🔓 图解码排查开关\\\"\"});\nlist.push({\"name\":\"diagnostic\",\"type\":\"button\",\"action\":\"jmDiagnostic()\",\"viewName\":\"\\\"🛰 线路与图床诊断\\\"\"});\nJSON.stringify(list);",
  "loginUrl": "/* 禁漫登录与线路面板动作脚本 */\nvar JMS='185Hcomic3PAPP7R',JMV='2.1.7';\nvar JMU='Mozilla/5.0 (Linux; Android 13; abcdef123 Build/TQ1A.230305.002; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/114.0.5735.196 Safari/537.36';\nvar JMHS=['www.cdngwc.cc','www.cdnhjk.net','www.cdngwc.net','www.cdngwc.club','www.cdnutc.me'];\nvar JMIMS=['cdn-msp.jmapiproxy1.cc','cdn-msp.jmapiproxy2.cc','cdn-msp2.proxy2.cc','cdn-msp.jmapinodeudzn.net'];\nfunction jmStoreGet(k){try{var v=source.get(k);return v==null?'':String(v);}catch(e){return '';}}\nfunction jmStorePut(k,v){try{source.put(k,String(v));}catch(e){}}\nfunction jmLoginHost(){return jmStoreGet('jmh')||JMHS[0];}\nfunction jmLoginImg(){return jmStoreGet('jmim')||JMIMS[0];}\nfunction jmLoginTs(){var t=jmStoreGet('jmts');if(!t||t.length<5){t=String(Math.floor(Date.now()/1000));jmStorePut('jmts',t);}return t;}\nfunction jmLoginNewTs(){var t=String(Math.floor(Date.now()/1000));jmStorePut('jmts',t);return t;}\nfunction jmLoginHeaders(ts){var h={};h.token=String(java.md5Encode(ts+JMS));h.tokenparam=ts+','+JMV;h['user-agent']=JMU;h['X-Requested-With']='com.JMComic3.app';h['Content-Type']='application/x-www-form-urlencoded';return h;}\nfunction jmLoginResponseBody(r){try{var b=r.body;return String(typeof b==='function'?b.call(r):b||'');}catch(e){return '';}}\nfunction jmLoginDecode(s,ts){try{return String(java.aesBase64DecodeToString(String(s),String(java.md5Encode(ts+JMS)),'AES/ECB/PKCS5Padding',''));}catch(e){return null;}}\nfunction jmLoginPost(url,body,headers){try{return java.post(String(url),String(body),JSON.stringify(headers));}catch(e1){try{var m=new Packages.java.util.HashMap();for(var k in headers)m.put(String(k),String(headers[k]));return java.post(String(url),String(body),m);}catch(e2){return null;}}}\nfunction jmLoginRequest(path,post,body){var ts=jmLoginTs();for(var n=0;n<2;n++){try{var h=jmLoginHeaders(ts);var r=post?jmLoginPost('https://'+jmLoginHost()+path,body||'',h):java.connect('https://'+jmLoginHost()+path,JSON.stringify(h));if(!r)throw '响应为空';var o=JSON.parse(jmLoginResponseBody(r));if(o&&o.code===200){var d=String(o.data==null?'':o.data);if(d.length>1&&d.charAt(0)!=='{'&&d.charAt(0)!=='[')d=jmLoginDecode(d,ts);if(d==null||!d.length)throw '响应解密失败';return JSON.parse(d.length>1?d:'{}');}if(o&&o.code===401)throw '401 未登录';}catch(e){}ts=jmLoginNewTs();}return null;}\nfunction jmLoginRefresh(){try{java.reLoginView(false);}catch(e){}try{java.refreshExplore();}catch(e){}}\nfunction jmLoginLineLabel(i){var h=JMHS[i]||'';var mark=jmLoginHost()===h?'▶ ':'　';return JSON.stringify(mark+'API线路'+(i+1)+' '+h);}\nfunction jmLoginImageProbe(h){try{var hd={'user-agent':JMU,'X-Requested-With':'com.JMComic3.app'};var r=java.connect('https://'+h+'/media/albums/441923_3x4.jpg?v=1',JSON.stringify(hd));return jmLoginResponseBody(r).length>800;}catch(e){return false;}}\nfunction jmPickLoginLine(key,label,items,i){var h=items[i];if(!h){java.longToast(label+'线路无效');return 'no';}jmStorePut(key,h);var t=Date.now(),ok=false;try{ok=key==='jmim'?jmLoginImageProbe(h):jmLoginRequest('/setting',false,null)!=null;}catch(e){}var ms=Date.now()-t;java.longToast((ok?'✅':'⚠️')+' 已选择'+label+'线路'+(i+1)+'：'+h+' '+ms+'ms'+(ok?'':'（测速失败，已保存选择）'));jmLoginRefresh();return 'ok';}\nfunction jmSetApi(i){return jmPickLoginLine('jmh','API',JMHS,i);}\nfunction jmSetImg(i){return jmPickLoginLine('jmim','图床',JMIMS,i);}\nfunction jmAutoHost(){var old=jmLoginHost(),best='',bestMs=999999;for(var i=0;i<JMHS.length;i++){jmStorePut('jmh',JMHS[i]);var t=Date.now(),ok=jmLoginRequest('/setting',false,null)!=null,ms=Date.now()-t;if(ok&&ms<bestMs){best=JMHS[i];bestMs=ms;}}if(best){jmStorePut('jmh',best);java.longToast('✅ 最快 API：'+best+' '+bestMs+'ms');}else{jmStorePut('jmh',old);java.longToast('所有 API 线路测速失败，已恢复原线路：'+old);}jmLoginRefresh();return best?'ok':'no';}\nfunction jmLoginState(){var r=jmLoginRequest('/favorite?page=1&folder_id=0&o=mr',false,null);if(!r){java.longToast('未登录或请求失败');return 'no';}var n=r.list&&r.list.length||0;if(r.folder_list!=null||r.count!=null){java.longToast('登录态有效，收藏夹 '+String(r.total||n)+' 本');return 'ok';}java.longToast('响应异常，可能未登录');return 'no';}\nfunction jmDoLogin(){var info=null,uid='',pwd='';try{info=source.getLoginInfoMap();}catch(e){}try{if(info){var a=info.get('账号'),p=info.get('密码');if(a!=null)uid=String(a);if(p!=null)pwd=String(p);if(!uid){a=info.get('account');if(a!=null)uid=String(a);}if(!pwd){p=info.get('password');if(p!=null)pwd=String(p);}}}catch(e){}if(!uid||!pwd){java.longToast('请先填写账号和密码');return 'no';}var ts=jmLoginTs(),body='username='+java.encodeURI(uid)+'&password='+java.encodeURI(pwd),resp=jmLoginPost('https://'+jmLoginHost()+'/login',body,jmLoginHeaders(ts));if(!resp){java.longToast('登录请求失败：网络接口无响应');return 'no';}try{var o=JSON.parse(jmLoginResponseBody(resp));if(!o||o.code!==200){java.longToast('登录失败：'+String(o&&o.msg||('接口状态 '+(o?o.code:'无响应'))));return 'no';}var d=String(o.data==null?'':o.data);if(d.length>1&&d.charAt(0)!=='{'&&d.charAt(0)!=='[')d=jmLoginDecode(d,ts);if(!d){java.longToast('登录失败：响应解密失败');return 'no';}var user=JSON.parse(d);if(!user||user.uid==null){java.longToast('登录失败：账号或密码错误');return 'no';}jmStorePut('jmu',String(user.username||uid));java.longToast('登录成功：'+String(user.username||uid)+'（金币'+String(user.coin==null?'?':user.coin)+'）');jmLoginRefresh();return 'ok';}catch(e){java.longToast('登录失败：'+String(e).substring(0,100));return 'no';}}\nfunction jmRawToggle(){var v=jmStoreGet('jmraw');if(v==='1'){jmStorePut('jmraw','0');java.longToast('🖼 图解码：已开启乱序还原');}else{jmStorePut('jmraw','1');java.longToast('🖼 图解码：已切换原图直显排查模式');}jmLoginRefresh();return 'ok';}\nfunction jmLogout(){try{cookie.removeCookie('https://'+jmLoginHost());}catch(e){}jmStorePut('jmu','');java.longToast('已清除本线路登录 Cookie');jmLoginRefresh();return 'ok';}\nfunction jmDiagnostic(){java.longToast('API：'+jmLoginHost()+' / 图床：'+jmLoginImg()+' / 图诊断：'+(jmStoreGet('jmdl')||'无'));return 'ok';}\nfunction login(){return 'ok';}\n",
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



/* 禁漫天堂 API 纯 JS 入口。网络、签名与 AES 继续复用 jsLib；图片分片还原由 imageDecode 钩子处理。 */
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
function jmExplorePath(url,page,sortKey,filters){
 var path=String(url||'').replace(/^https?:\/\/[^/]+/i,'');
 if(path.indexOf('/')!==0)path='/'+path;
 path=path.replace(/\{\{page\}\}/g,String(page||1));
 if(path.indexOf('/latest')===0){var apiPage=Math.max(0,(parseInt(page,10)||1)-1);path=jmQuery(path,'page',apiPage);}
 else if(path.indexOf('/random_recommend')!==0){path=jmQuery(path,'page',page||1);}
 if(sortKey)path=jmQuery(path,'o',sortKey);
 if(path.indexOf('/categories/filter')>=0&&filters){
  var categoryMatch=path.match(/[?&]c=(doujin|single|short|hanman|meiman)(?:&|$)/);
  if(categoryMatch){
   var group=categoryMatch[1];
   var filterKey=group+'_type';
   var v=String(filters[filterKey]||'');
   var maps={
    doujin:{'全部':'doujin','CG':'doujin_CG','汉化':'doujin_chinese','日文':'doujin_japanese','去码':'doujin_no_mosaic','上色':'doujin_coloring'},
    single:{'全部':'single','汉化':'single_chinese','日文':'single_japanese','青年漫':'single_youth','去码':'single_no_mosaic','上色':'single_coloring'},
    short:{'全部':'short','汉化':'short_chinese','日文':'short_japanese','去码':'short_no_mosaic','上色':'short_coloring'},
    hanman:{'全部':'hanman','汉化':'hanman_chinese'},
    meiman:{'全部':'meiman','18Scan':'meiman_18scan','Manhwa':'meiman_manhwa','Comic':'meiman_comic','其他':'meiman_other','Irodori':'meiman_irodori','Fakku':'meiman_fakku','3D':'3D'}
   };
   var selected=maps[group]&&maps[group][v];
   if(selected&&selected!==group)path=jmQuery(path,'c',selected);
  }
 }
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
 var path=jmExplorePath(url,page,sortKey,filters);
 var data=jmget(java,source,path);
 if(data==null)return [];
 if(path.indexOf('/latest')===0||path.indexOf('/random_recommend')===0)data={content:data};
 return jmToBooks(data);
}
function getExploreCategories(){
 var out=[];var H=jmSourceHost();var seenUrls={},seenHeaders={};
 function pushUnique(item){
  if(!item)return;
  if(item.type==='text'){
   var hk=String(item.title||'').trim();
   if(!hk||seenHeaders[hk])return;
   seenHeaders[hk]=true;out.push(item);return;
  }
  var u=String(item.url||'').trim();
  if(u){
   u=u.replace(/^https?:\/\//i,'').replace(/#.*$/,'').replace(/\/$/,'');
   if(seenUrls[u])return;
   seenUrls[u]=true;
  }
  out.push(item);
 }
 function header(t){pushUnique({title:t,type:'text',style:{layout_flexBasisPercent:1}});}
 function add(t,c){pushUnique({title:t,type:'url',url:'https://'+H+'/categories/filter?order=&c='+encodeURIComponent(c)+'&o=mr'});}
 header('官方推荐');
 pushUnique({title:'最新更新',url:'https://'+H+'/latest'});
 pushUnique({title:'随机推荐（单页）',url:'https://'+H+'/random_recommend'});
 var ser=[['all','全部'],['manga','日漫'],['hanman','韩漫']];
 for(var si=0;si<ser.length;si++)pushUnique({title:'完结连载·'+ser[si][1],url:'https://'+H+'/serialization?type='+ser[si][0]+'&date=0'});
 try{
  var wk=jmget(java,source,'/week');var cats=wk&&wk.categories;var types=wk&&wk.type;
  if(cats&&cats.length&&types&&types.length){header('每周必看');for(var i=0;i<cats.length;i++){var c=cats[i]||{};var id=String(c.id||'');var title=String(c.title||'');if(!id||!title)continue;for(var j=0;j<types.length;j++){var t=types[j]||{};if(t.id==null||t.title==null)continue;pushUnique({title:'每周必看·'+title+(c.time?'·'+String(c.time):'')+'·'+String(t.title),url:'https://'+H+'/week/filter?id='+encodeURIComponent(id)+'&type='+encodeURIComponent(String(t.id))});}}}
 }catch(e){}
 header('综合排行榜');
 add('综合榜单','0');
 header('同人');
 add('同人','doujin');
 header('单本');
 add('单本','single');
 header('短篇');
 add('短篇','short');
 header('其他');
 add('其他','another');
 add('其他漫画','another_other');
 header('韩漫');
 add('韩漫','hanman');
 header('美漫');
 add('美漫','meiman');
 add('Cosplay·独立分类','another_cosplay');
 try{
  var official=jmget(java,source,'/categories');var oc=official&&official.categories;
  if(oc&&oc.length){var known={doujin:1,single:1,short:1,another:1,hanman:1,meiman:1,'3D':1,another_3d:1,another_cosplay:1};var extras=[];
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
     pushUnique({title:label,url:'https://'+H+'/search?search_query='+encodeURIComponent(label)+'&main_tag=3&o=mr&t=a'});
    }
   }
  }
 }catch(tagError){}
 header('我的收藏');
 pushUnique({title:'全部收藏·默认夹',url:'https://'+H+'/favorite?folder_id=0&o=mr'});
 try{var fo=jmget(java,source,'/favorite?page=1&folder_id=0&o=mr');var folders=fo&&fo.folder_list;if(folders&&folders.length){for(var fi=0;fi<folders.length;fi++){var f=folders[fi]||{};var fid=String(f.FID||f['0']||'');var fn=String(f.name||f['2']||('收藏夹'+(fi+1)));if(fid&&fid!=='0')pushUnique({title:'收藏夹·'+fn,url:'https://'+H+'/favorite?folder_id='+encodeURIComponent(fid)+'&o=mr'});}}}catch(e3){}
 return out;
}
function getExploreSorts(url){
 var u=String(url||'');
 var isCategory=u.indexOf('/categories/filter')>=0;
 var isTagSearch=u.indexOf('/search')>=0&&u.indexOf('search_query=')>=0;
 var isFavorite=u.indexOf('/favorite')>=0;
 if(!isCategory&&!isTagSearch&&!isFavorite)return [];
 var a=[{key:'mr',label:'最新',default:true},{key:'mv',label:'最多观看'},{key:'mp',label:'最多图片'},{key:'tf',label:'最多收藏'}];
 if(isCategory&&/[?&]c=0(?:&|$)/.test(u))a.push({key:'mv_t',label:'日榜'},{key:'mv_w',label:'周榜'},{key:'mv_m',label:'月榜'});
 return a;
}
function getExploreFilters(url){
 var u=String(url||'');
 if(u.indexOf('/categories/filter')<0)return [];
 if(/[?&]c=doujin(?:&|$)/.test(u))return [{
  key:'doujin_type',label:'同人类型',type:'single',
  values:['全部','CG','汉化','日文','去码','上色']
 }];
 if(/[?&]c=single(?:&|$)/.test(u))return [{
  key:'single_type',label:'单本类型',type:'single',
  values:['全部','汉化','日文','青年漫','去码','上色']
 }];
 if(/[?&]c=short(?:&|$)/.test(u))return [{
  key:'short_type',label:'短篇类型',type:'single',
  values:['全部','汉化','日文','去码','上色']
 }];
 if(/[?&]c=hanman(?:&|$)/.test(u))return [{
  key:'hanman_type',label:'韩漫类型',type:'single',
  values:['全部','汉化']
 }];
 if(/[?&]c=meiman(?:&|$)/.test(u))return [{
  key:'meiman_type',label:'美漫类型',type:'single',
  values:['全部','18Scan','Manhwa','Comic','其他','Irodori','Fakku','3D']
 }];
 return [];
}
function jmCategoryGenreUrl(category,host){
 var c=category&&typeof category==='object'?category:{};
 var title=String(c.title||c.name||(category==null?'':category)).trim();
 var slug=String(c.slug||c.category_slug||c.url_slug||'').trim();
 var maps={
  '同人':'doujin','同人本':'doujin','单本':'single','单本漫画':'single',
  '短篇':'short','短篇漫画':'short','其他':'another','其他漫画':'another',
  '韩漫':'hanman','韩国漫画':'hanman','美漫':'meiman','欧美漫画':'meiman',
  '全部':'0','综合':'0'
 };
 if(!slug&&title)slug=maps[title]||'';
 if(slug){
  return 'https://'+host+'/categories/filter?order=&c='+encodeURIComponent(slug)+'&o=mr';
 }
 // 未知分类没有可确认的分类 slug 时，退回站内搜索，仍进入本书源作品列表。
 return 'https://'+host+'/search?search_query='+encodeURIComponent(title)+'&main_tag=0&o=mr&t=a';
}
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
  var cat='';if(a.category!=null)cat=String(a.category.title||a.category.name||a.category||'');
  var genreNames=[];
  if(a.tags!=null&&a.tags.length){
   for(var gi=0;gi<a.tags.length;gi++){
    var gn=String(a.tags[gi]||'').trim();
    if(gn&&genreNames.indexOf(gn)<0)genreNames.push(gn);
   }
  }
  if(cat&&genreNames.indexOf(cat)<0)genreNames.push(cat);
  var kind=genreNames.join(',');
  var variable={};
  for(var gk=0;gk<genreNames.length;gk++){
   var genreName=genreNames[gk];
   if(cat&&genreName===cat){
    variable['genreUrl:'+genreName]=jmCategoryGenreUrl(a.category,hosts);
   }else{
    variable['genreUrl:'+genreName]='https://'+hosts+'/search?search_query='+encodeURIComponent(genreName)+'&main_tag=3&o=mr&t=a';
   }
  }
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
  var out={};out.name=String(a.name||'');out.author=au;out.tags=tags;out.kind=kind;out.variable=variable;out.cover=cv;out.toc='https://'+hosts+'/album?id='+id;out.aid=id;out.views=views;out.lc=lc;out.fav=(a.is_favorite===true);out.like=(a.liked===true);out.desc=info;
  return String(JSON.stringify(out));
 }catch(e){
  return String(JSON.stringify({name:'加载异常',author:'',tags:'',cover:'',toc:'',aid:'',views:'',lc:'',fav:false,like:false,desc:String(e).substring(0,120)}));
 }
})();
 if(typeof legacy==='string'){try{legacy=JSON.parse(legacy);}catch(parseError){legacy={name:'加载异常',author:'',tags:'',cover:'',toc:'',lc:'',desc:'详情数据解析失败'};}}
 return {name:legacy.name,author:legacy.author,kind:legacy.kind||legacy.tags,coverUrl:legacy.cover,tocUrl:legacy.toc,latestChapterTitle:legacy.lc,intro:legacy.desc,variable:legacy.variable||{}};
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



/* 新版单文件书源兼容层：章节契约与非阻塞正文输出 */
function getChapters(book) {
  var toc = String((book && (book.tocUrl || book.bookUrl)) || "");
  var match = toc.match(/[?&]id=(\d+)/);
  var aid = match ? match[1] : "";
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
    var item = series[i] || {}; var id = String(item.id || "");
    if (id) out.push({title: String(item.name || ("第" + (i + 1) + "话")), url: "https://" + jmhost(source) + "/chapter?id=" + id});
  }
  return out;
}
/* readFile 未暴露为 JavascriptInterface；禁止在正文解析阶段逐张同步下载图片。 */
function getContent(chapter, book, nextChapterUrl) {
  var chapterUrl = String((chapter && (chapter.url || chapter.cid)) || "");
  var match = chapterUrl.match(/[?&]id=(\d+)/);
  if (!match) return "章节地址无效";
  var pid = match[1];
  var data = jmget(java, source, "/chapter?id=" + pid);
  if (!data) return "本章获取失败，请稍后重试或切换 API 线路";
  var images = data.images || [];
  if (!images.length) return "本章暂无图片或需要登录（章节可能因版权锁定）";
  var host = jmimg(source), ts = jmts(source), html = "";
  for (var i = 0; i < images.length; i++) {
    var name = String(images[i]);
    var url = "https://" + host + "/media/photos/" + pid + "/" + name + "?v=" + ts;
    html += '<img src="' + url + '" />\n';
  }
  return html;
}


/* 登录与线路管理：从旧版 JSON 源 loginUrl 迁移，供 loginUi 按钮直接调用。 */
function jmLoginRow(v){
  var m=String(JMHS||'').split(',');
  for(var i=0;i<m.length;i++){
    if(String(m[i]).indexOf(String(v))>=0)return '线路'+(i+1)+': '+m[i];
  }
  return jmg(source,'jmh')||'www.cdngwc.cc';
}
function jmSetHost(h){
  if(h==null||String(h).length<4){java.longToast('无效线路');return;}
  h=String(h).trim();
  jmp(source,'jmh',h);
  java.longToast('API线路已切换: '+h);
}
function jmImgProbe(h){
  try{
    var hd={};hd['user-agent']=JMU;hd['X-Requested-With']='com.JMComic3.app';
    var r=java.connect('https://'+h+'/media/albums/441923_3x4.jpg?v=1',JSON.stringify(hd));
    var b=String(gv(r,'body'));
    if(b.length>800)return true;
  }catch(e){}
  return false;
}
function jmPick(k,label,list,i){
  var h=null;
  try{h=String(list[i]);}catch(e){}
  if(h==null||h.length<3){java.longToast(label+'线路无效');return 'no';}
  jmp(source,k,h);
  var t0=Date.now(),ok=false;
  try{
    if(k==='jmim')ok=jmImgProbe(h);
    else{
      var r=jmget(java,source,'/setting');
      ok=(r!=null);
    }
  }catch(e){}
  var ms=Date.now()-t0;
  if(ok)java.longToast('✅ 已选'+label+'线路'+(i+1)+': '+h+' 延迟'+ms+'ms');
  else java.longToast('⚠️ 已选'+label+'线路'+(i+1)+': '+h+' 测速失败 '+ms+'ms（已保存选择）');
  return 'ok';
}
function jmSetApi(i){
  return jmPick('jmh','API',String(JMHS+',www.cdnutc.me').split(','),i);
}
function jmSetImg(i){
  return jmPick('jmim','图床',String(JMIMS).split(','),i);
}
function jmAutoHost(){
  var hs=String(JMHS+',www.cdnutc.me').split(',');
  var original=jmhost(source),best=null,bestMs=99999;
  for(var i=0;i<hs.length;i++){
    var h=String(hs[i]||'').trim();
    if(!h)continue;
    jmp(source,'jmh',h);
    var t0=Date.now(),ok=false;
    try{ok=(jmget(java,source,'/setting')!=null);}catch(e){}
    var ms=Date.now()-t0;
    if(ok&&ms<bestMs){bestMs=ms;best=h;}
  }
  if(best==null){
    jmp(source,'jmh',original);
    java.longToast('所有API线路测速失败，已恢复原线路: '+original);
  }else{
    jmp(source,'jmh',best);
    java.longToast('✅ 已选最快API: '+best+' '+bestMs+'ms');
  }
  return best==null?'no':'ok';
}
function jmLoginState(){
  var r=jmget(java,source,'/favorite?page=1&folder_id=0&o=mr');
  if(r==null){java.longToast('未登录或请求失败');return 'no';}
  var n=0;
  if(r.list!=null)n=r.list.length;
  if(r.folder_list!=null||r.count!=null){
    java.longToast('登录态有效，收藏夹 '+String(r.total||n)+' 本');
    return 'ok';
  }
  java.longToast('响应异常，可能未登录');
  return 'no';
}
function jmDoLogin(){
  var info=null;
  try{info=source.getLoginInfoMap();}catch(e){info=null;}
  var uid='',pwd='';
  try{
    if(info!=null){
      var a1=info.get('账号');if(a1!=null)uid=String(a1);
      var p1=info.get('密码');if(p1!=null)pwd=String(p1);
      if(uid.length<1){var u2=info.get('account');if(u2!=null)uid=String(u2);}
      if(pwd.length<1){var p2=info.get('password');if(p2!=null)pwd=String(p2);}
    }
  }catch(e){}
  if(uid.length<1||pwd.length<1){java.longToast('请先填写账号密码');return 'no';}
  var ts=jmts(source),hd=jmhead(java,source,ts,JMS);
  var body='username='+java.encodeURI(uid)+'&password='+java.encodeURI(pwd);
  try{
    var resp=jmpost(java,'https://'+jmhost(source)+'/login',body,hd);
    if(resp==null){java.longToast('登录请求失败(版本不兼容)');return 'no';}
    var b=String(gv(resp,'body'));
    var o=JSON.parse(b);
    if(!o||o.code!==200){java.longToast('登录失败: '+String(o&&o.msg?o.msg:('接口状态 '+(o?o.code:'无响应'))));return 'no';}
    var s=String(o.data==null?'':o.data);
    if(s.length>1&&s.charAt(0)!=='{'&&s.charAt(0)!=='[')s=jmdec(java,s,ts);
    if(s==null||s.length<1){java.longToast('登录失败: 响应解密失败');return 'no';}
    var d=JSON.parse(s);
    if(d==null||d.uid==null){java.longToast('登录失败: '+String(d&&d.msg?d.msg:'账号或密码错误'));return 'no';}
    jmp(source,'jmu',String(d.username||uid));
    java.longToast('登录成功: '+String(d.username||uid)+' (金币'+String(d.coin==null?'?':d.coin)+')');
    return 'ok';
  }catch(e){
    java.longToast('登录失败(网络或账号错误): '+String(e).substring(0,100));
    return 'no';
  }
}
function jmRawToggle(){
  var r=jmg(source,'jmraw');
  if(String(r)==='1'){
    jmp(source,'jmraw','0');
    java.longToast('🖼 图解码: 已开启乱序还原');
  }else{
    jmp(source,'jmraw','1');
    java.longToast('🖼 图解码: 已降级为原图直显(排查模式)');
  }
  return 'ok';
}
function jmLogout(){
  try{cookie.removeCookie('https://'+jmhost(source));}catch(e){}
  try{jmp(source,'jmu','');}catch(e2){}
  java.longToast('已清除本线路登录Cookie');
  return 'ok';
}
function login(){
  var info=null,ok=false;
  try{info=source.getLoginInfoMap();}catch(e){info=null;}
  try{
    if(info!=null){
      var a1=info.get('账号');if(a1!=null&&String(a1).length>0)ok=true;
      var a2=info.get('account');if(a2!=null&&String(a2).length>0)ok=true;
    }
  }catch(e2){}
  if(!ok)java.longToast('填写账号密码后点右侧“登录”按钮');
  return 'ok';
}

/**
 * 新版 JS 书源图片解码钩子。
 * App 在图片下载缓存阶段传入原始 ByteArray，返回重新排列后的 PNG ByteArray。
 * 不在 getContent() 中下载图片，避免阻塞正文解析。
 */
function imageDecode(src, result, book) {
  var bmp = null;
  var dst = null;
  try {
    var info = jmpid(String(src || ""));
    if (!info || info.ext === "gif") return result;

    var pid = parseInt(info.pid, 10) || 0;
    var fn = String(info.fn || "");
    var n = jmnum(java, pid, fn);
    if (n <= 0) return result;

    // 保留原书源的原图直显开关。
    if (String(source.get("jmraw")) === "1") return result;

    bmp = Packages.android.graphics.BitmapFactory.decodeByteArray(result, 0, result.length);
    if (bmp == null) {
      source.put("jmdl", "decode-null len=" + result.length);
      return result;
    }

    var w = bmp.getWidth();
    var h = bmp.getHeight();
    if (w < 4 || h < 4) {
      source.put("jmdl", "tiny " + w + "x" + h);
      return result;
    }

    dst = Packages.android.graphics.Bitmap.createBitmap(
      w, h, Packages.android.graphics.Bitmap.Config.ARGB_8888
    );
    var canvas = new Packages.android.graphics.Canvas(dst);
    var paint = new Packages.android.graphics.Paint();
    var over = h % n;
    var move = Math.floor(h / n);

    for (var i = 0; i < n; i++) {
      var sliceHeight = move;
      var sourceY = h - move * (i + 1) - over;
      var targetY = move * i;
      if (i === 0) {
        sliceHeight += over;
      } else {
        targetY += over;
      }
      if (sourceY < 0) sourceY = 0;
      if (sourceY + sliceHeight > h) sliceHeight = h - sourceY;
      if (targetY < 0) targetY = 0;
      if (targetY + sliceHeight > h) sliceHeight = h - targetY;

      canvas.drawBitmap(
        bmp,
        new Packages.android.graphics.Rect(0, sourceY, w, sourceY + sliceHeight),
        new Packages.android.graphics.Rect(0, targetY, w, targetY + sliceHeight),
        paint
      );
    }

    var output = new Packages.java.io.ByteArrayOutputStream();
    dst.compress(Packages.android.graphics.Bitmap.CompressFormat.PNG, 100, output);
    var decoded = output.toByteArray();
    source.put("jmdl", "ok r" + n + " " + pid + "/" + fn + " " + decoded.length);
    return decoded;
  } catch (e) {
    try {
      source.put("jmdl", "FAIL: " + String(e).substring(0, 120));
    } catch (ignored) {}
    return result;
  } finally {
    try { if (dst != null && !dst.isRecycled()) dst.recycle(); } catch (ignored2) {}
    try { if (bmp != null && !bmp.isRecycled()) bmp.recycle(); } catch (ignored3) {}
  }
}

