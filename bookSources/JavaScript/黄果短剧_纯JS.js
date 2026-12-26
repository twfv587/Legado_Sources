/**
 * 黄果短剧纯 JavaScript 单文件书源
 * 保留动态线路、搜索、分类/专题发现、作品卡片、分集目录与多线路 playback API。
 * 原 JSON 文件保持不变。
 */
var DEFAULT_ROOT="https://thu.qxeylvrkf.cc";
var UA="Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/UQ1A.240105.002; wv) AppleWebKit/537.36 Version/4.0 Chrome/131.0.6778.81 Mobile Safari/537.36";
var ALT=["https://thu.qxeylvrkf.cc","https://pku.qxeylvrkf.cc","https://thu.hvgbwwrxd.cc","https://thu.arj2ftl0.cc","https://thu.jxqgmx5ga.cc"];
var config={bookSourceUrl:DEFAULT_ROOT,bookSourceName:"黄果短剧（纯JS）",bookSourceType:4,bookSourceGroup:"视频/纯JS",bookSourceComment:"由黄果短剧.json转换；保留可配置线路、发现频道、分集和播放接口备用线路。",header:JSON.stringify({"User-Agent":UA,"Referer":DEFAULT_ROOT+"/"}),enabledCookieJar:true,enabledExplore:true,respondTime:180000,exploreUrl:[
 {title:"AI成人短剧",url:DEFAULT_ROOT+"/ai-duanju/{{page}}/"},
 {title:"AI成人漫剧",url:DEFAULT_ROOT+"/ai-manju/{{page}}/"},
 {title:"原创短剧",url:DEFAULT_ROOT+"/original/{{page}}/"},
 {title:"最新更新",url:DEFAULT_ROOT+"/newest/{{page}}/"},
 {title:"编辑推荐",url:DEFAULT_ROOT+"/recommend/{{page}}/"},
 {title:"热播排行榜",url:DEFAULT_ROOT+"/ranks/hot/"},
 {title:"精品专题",url:DEFAULT_ROOT+"/topics/hot-aiduanju/{{page}}/"},
 {title:"全部专题",url:DEFAULT_ROOT+"/topics/"}
]};
var Jsoup=org.jsoup.Jsoup;
function HG_ROOT(){var b="";try{b=String(source.get("hg_line")||"");}catch(e){}if(b.indexOf("http")!==0)b=DEFAULT_ROOT;b=b.replace(/\/+$/,"");if(b.indexOf("xxbgwypx")>=0)b=DEFAULT_ROOT;return b;}
function abs(u,b){u=String(u||"").trim();if(!u)return"";if(/^https?:\/\//i.test(u))return u;if(u.indexOf("//")===0)return"https:"+u;try{return String(new java.net.URL(new java.net.URL(b||HG_ROOT()+"/"),u));}catch(e){return HG_ROOT()+(u.charAt(0)==="/ "?"":"/")+u;}}
function req(u){return String(java.ajax(String(u)+","+JSON.stringify({headers:{"User-Agent":UA,"Referer":HG_ROOT()+"/","Accept":"text/html,application/xhtml+xml,*/*;q=0.8"}}))||"");}
function txt(n){return n?String(n.text()||"").trim():"";}
function parse(html,url){var d=Jsoup.parse(String(html||""),url),nodes=d.select(".hg-list-page .hg-card-grid .hg-drama-card, .hg-list-page .hg-rank-item, .hg-list-page .hg-topic-grid .hg-topic-card"),out=[],seen={};for(var i=0;i<nodes.size();i++){var n=nodes.get(i),a=n.selectFirst("a[href]");if(!a)continue;var href=String(a.attr("href")||""),name="";var m=String(n.outerHtml()).match(/data-track-title="([^"]*)"/);if(m)name=m[1];if(!name)name=txt(n.selectFirst(".hg-drama-card__title a, .hg-rank-item__title a, .hg-topic-card__title"));if(!href||!name)continue;var link=abs(href,url);if(seen[link])continue;seen[link]=1;var img=n.selectFirst("img"),cover=img?(img.attr("data-src")||img.attr("src")):"";var intro=txt(n.selectFirst(".hg-drama-card__desc, .hg-rank-item__desc, .hg-topic-card__meta"));var tags=txt(n.selectFirst(".hg-drama-card__tags, .hg-rank-item__tags"));var ep=txt(n.selectFirst(".hg-drama-card__episode, .hg-rank-item__ep"));out.push({name:name,bookUrl:link,coverUrl:abs(cover,url),intro:intro,kind:tags,author:"黄果短剧",lastChapter:ep,type:4});}return out;}
function search(key,page){var u=HG_ROOT()+"/search/video/"+encodeURIComponent(String(key||""))+"/"+Math.max(1,Number(page||1))+"/";return parse(req(u),u);}
function explore(url,page){var u=String(url||HG_ROOT()+"/").replace(/\{\{page\}\}/g,String(Math.max(1,Number(page||1))));return parse(req(u),u);}
function getBookInfo(book){var u=String(book.bookUrl||""),h=req(u),m=h.match(/<script id="videoInitialData" type="application\/json">([\s\S]*?)<\/script>/),d=null;try{if(m)d=JSON.parse(m[1]);}catch(e){}var title=(h.match(/class="hg-web-play__title"[^>]*>([^<]*)</)||h.match(/<h1[^>]*>([^<]*)<\/h1>/)||[])[1]||book.name||"";var cover=d&&(d.coverSrc||d.posterSrc)||((h.match(/property="og:image" content="([^"]+)"/)||[])[1]||"");var intro=(h.match(/<meta name="description" content="([^"]*)"/)||[])[1]||"";var author=(h.match(/<meta name="author" content="([^"]*)"/)||[])[1]||"黄果短剧";var total=(h.match(/data-track-total-episode="(\d+)"/)||[])[1]||"";var kind=total?(total+"集"):"短剧";return{name:title,author:author,coverUrl:abs(cover,u),intro:intro,kind:kind,tocUrl:u,type:4};}
function getChapters(book){var u=String(book.bookUrl||""),h=req(u),root=(u.match(/^(https?:\/\/[^/]+)/)||[])[1]||HG_ROOT(),m=h.match(/data-track-total-episode="(\d+)"/),out=[];if(m){var total=Math.min(500,parseInt(m[1],10)||0),base=u.replace(/\/+$/,"").replace(/\/ep-\d+$/,"");for(var i=1;i<=total;i++)out.push({title:"第"+i+"集",url:base+(i===1?"/":"/ep-"+i+"/")});return out;}var re=/data-track-title="([^"]*)"/g,x,seen={};while((x=re.exec(h))!==null){var start=h.lastIndexOf("<div",x.index),seg=h.substring(start,start+1800),m2=seg.match(/href="(\/video\/\d+\/)"/);if(m2&&!seen[m2[1]]){seen[m2[1]]=1;out.push({title:x[1],url:root+m2[1]});}}if(!out.length)out.push({title:"第1集",url:u});return out;}
function getContent(chapter,book,nextChapterUrl){var u=String(chapter.url||book.bookUrl||""),m=u.match(/\/video\/(\d+)/),id=m?m[1]:"";if(!id)return"";var ep=(u.match(/\/ep-(\d+)/)||[])[1]||"1";function play(host){var api=host+"/api/videos/"+id+(ep!=="1"?"/episodes/"+ep:"")+"/playback";try{var hd={"Content-Type":"application/json","Accept":"application/json","Referer":u,"User-Agent":UA};var raw=java.post(api,"{}",JSON.stringify(hd));var body=raw&&typeof raw.body==="function"?String(raw.body()):String(raw||"");var j=JSON.parse(body);var s=j&&j.data&&j.data.streams?String(j.data.streams.main||""):"";return s.indexOf("http")===0?s:"";}catch(e){return"";}}var src=play((u.match(/^(https?:\/\/[^/]+)/)||[])[1]||HG_ROOT());for(var i=0;i<ALT.length&&!src;i++)src=play(ALT[i]);return src;}
