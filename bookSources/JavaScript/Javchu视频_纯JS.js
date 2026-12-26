/**
 * Javchu 视频纯 JavaScript 单文件书源
 * 保留原 JSON 的搜索、7 个发现分类、列表元数据、详情信息和视频直链解析。
 * 原 JSON 文件保持不变。
 */
var ROOT="https://javchu.com";
var UA="Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
var config={
 bookSourceUrl:ROOT+"/",bookSourceName:"Javchu视频（纯JS）",bookSourceType:4,
 bookSourceGroup:"视频/纯JS",bookSourceComment:"由原 Javchu视频.json 转换；保留搜索、分类发现、详情与视频播放。",
 header:JSON.stringify({"User-Agent":UA}),enabledCookieJar:true,enabledExplore:true,respondTime:180000,
 exploreUrl:[
  {title:"日本AV",url:ROOT+"/search?genre=%E6%97%A5%E6%9C%ACAV&page={{page}}"},
  {title:"中文字幕",url:ROOT+"/search?tags%5B%5D=%E4%B8%AD%E6%96%87%E5%AD%97%E5%B9%95&page={{page}}"},
  {title:"素人业余",url:ROOT+"/search?genre=%E7%B4%A0%E4%BA%BA%E6%A5%AD%E9%A4%98&page={{page}}"},
  {title:"高清无码",url:ROOT+"/search?genre=%E9%AB%98%E6%B8%85%E7%84%A1%E7%A2%BC&page={{page}}"},
  {title:"AI解码",url:ROOT+"/search?genre=AI%E8%A7%A3%E7%A2%BC&page={{page}}"},
  {title:"国产AV",url:ROOT+"/search?genre=%E5%9C%8B%E7%94%A2AV&page={{page}}"},
  {title:"国产素人",url:ROOT+"/search?genre=%E5%9C%8B%E7%94%A2%E7%B4%A0%E4%BA%BA&page={{page}}"}
 ]
};
var Jsoup=org.jsoup.Jsoup;
function abs(u,b){u=String(u||"").trim();if(!u)return"";if(/^https?:\/\//i.test(u))return u;if(u.indexOf("//")===0)return"https:"+u;try{return String(new java.net.URL(new java.net.URL(b||ROOT+"/"),u));}catch(e){return ROOT+(u.charAt(0)==="/"? "":"/")+u;}}
function req(u){var opt=JSON.stringify({headers:{"User-Agent":UA,"Referer":ROOT+"/"}});return String(java.ajax(String(u)+","+opt)||"");}
function doc(h,u){return Jsoup.parse(String(h||""),String(u||ROOT+"/"));}
function val(n){return n?String(n.text()||"").trim():"";}
function attr(n,s,a){var x=n.selectFirst(s);return x?String(x.attr(a)||"").trim():"";}
function list(h,u){var d=doc(h,u),ns=d.select(".video-item-container:has(a.video-link[href*=watch]):has(.duration)"),out=[],seen={};for(var i=0;i<ns.size();i++){var n=ns.get(i),href=attr(n,"a.video-link","href"),name=val(n.selectFirst(".title"));if(!href||!name)continue;var link=abs(href,u);if(seen[link])continue;seen[link]=1;var cover=attr(n,"img.main-thumb","src");out.push({name:name,author:val(n.selectFirst(".subtitle a")),bookUrl:link,coverUrl:"https://wsrv.nl/?url="+encodeURIComponent(abs(cover,u)),intro:val(n.selectFirst(".stats-container")),kind:val(n.selectFirst(".subtitle-time")),lastChapter:val(n.selectFirst(".duration")),type:4});}return out;}
function search(key,page){var u=ROOT+"/search?query="+encodeURIComponent(String(key||""))+"&page="+Math.max(1,Number(page||1));return list(req(u),u);}
function explore(url,page){var u=String(url||ROOT+"/").replace(/\{\{page\}\}/g,String(Math.max(1,Number(page||1))));return list(req(u),u);}
function getBookInfo(book){var u=String(book.bookUrl||""),h=req(u),d=doc(h,u);var name=attr(d,"meta[property='og:title']","content")||attr(d,"meta[name='title']","content")||val(d.selectFirst("title"));var author=attr(d,"meta[name='author']","content")||val(d.selectFirst(".subtitle a"));var cover=attr(d,"meta[property='og:image']","content");var intro=attr(d,"meta[name='description']","content");var kind=attr(d,"meta[name='keywords']","content");return{name:name||book.name,author:author||book.author,coverUrl:cover?"https://wsrv.nl/?url="+encodeURIComponent(abs(cover,u)):book.coverUrl,intro:intro||book.intro,kind:kind||book.kind,tocUrl:u,type:4};}
function getChapters(book){var u=String(book.bookUrl||"");return[{title:"在线播放",url:u}];}
function getContent(chapter,book,nextChapterUrl){var u=String(chapter.url||book.bookUrl||""),h=req(u),d=doc(h,u);var v=attr(d,"link[rel='preload'][as='video']","href")||attr(d,"video","src")||attr(d,"video source","src")||attr(d,"source","src");if(!v){var m=h.match(/(?:file|src|url)\s*[:=]\s*['"]([^'"]+\.(?:mp4|m3u8)(?:\?[^'"]*)?)['"]/i);if(m)v=m[1];}return v?abs(v,u):"";}
