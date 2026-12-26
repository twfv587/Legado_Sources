/**
 * 优质粉鲍纯 JavaScript 单文件书源
 * 保留搜索、榜单/分类及常用关键词发现、列表元数据、单页播放入口。
 * 原 JSON 文件保持不变。
 */
var ROOT="https://mbm.yzfnb9.life";
var PATH="/cn/home/web/index.php";
var UA="Mozilla/5.0 (Linux; Android 11; PCAM10 Build/RP1A.200720.011; wv) AppleWebKit/537.36 Version/4.0 Chrome/100.0.4103.106 Mobile Safari/537.36";
var config={
 bookSourceUrl:ROOT+"/yzfnb/cn/home/web/",bookSourceName:"优质粉鲍（纯JS）",bookSourceType:4,
 bookSourceGroup:"视频/纯JS",bookSourceComment:"由优质粉鲍.json转换；保留站内搜索、榜单分类、关键词入口及原站播放页。",
 header:JSON.stringify({"User-Agent":UA}),enabledCookieJar:true,enabledExplore:true,respondTime:180000,
 exploreUrl:[
  {title:"总排行榜",url:ROOT+PATH+"/label/hot/page/{{page}}.html"},
  {title:"月排行榜",url:"https://czy.yzfnb6.help"+PATH+"/label/hot_month/page/{{page}}.html"},
  {title:"周排行榜",url:ROOT+PATH+"/label/hot_week/page/{{page}}.html"},
  {title:"日排行榜",url:ROOT+PATH+"/label/hot_day/page/{{page}}.html"},
  {title:"最新上传",url:ROOT+PATH+"/label/new/page/{{page}}.html"},
  {title:"熟母少妇",url:ROOT+PATH+"/vod/type/id/20/page/{{page}}.html"},
  {title:"网红直播",url:ROOT+PATH+"/vod/type/id/21/page/{{page}}.html"},
  {title:"自拍偷拍",url:ROOT+PATH+"/vod/type/id/22/page/{{page}}.html"},
  {title:"强奸乱伦",url:ROOT+PATH+"/vod/type/id/23/page/{{page}}.html"},
  {title:"高清国产",url:ROOT+PATH+"/vod/type/id/24/page/{{page}}.html"},
  {title:"韩国专区",url:ROOT+PATH+"/vod/type/id/25/page/{{page}}.html"},
  {title:"日本有码",url:ROOT+PATH+"/vod/type/id/26/page/{{page}}.html"},
  {title:"日本无码",url:ROOT+PATH+"/vod/type/id/27/page/{{page}}.html"},
  {title:"欧美情色",url:ROOT+PATH+"/vod/type/id/28/page/{{page}}.html"},
  {title:"动漫卡通",url:ROOT+PATH+"/vod/type/id/29/page/{{page}}.html"},
  {title:"三级伦理",url:ROOT+PATH+"/vod/type/id/30/page/{{page}}.html"}
 ]
};
var Jsoup=org.jsoup.Jsoup;
function abs(u,b){u=String(u||"").trim();if(!u)return"";if(/^https?:\/\//i.test(u))return u;if(u.indexOf("//")===0)return"https:"+u;try{return String(new java.net.URL(new java.net.URL(b||ROOT+"/"),u));}catch(e){return ROOT+(u.charAt(0)==="/ "?"":"/")+u;}}
function req(u){return String(java.ajax(String(u)+","+JSON.stringify({headers:{"User-Agent":UA,"Referer":ROOT+"/"}}))||"");}
function txt(n){return n?String(n.text()||"").trim():"";}
function at(n,s,a){var e=n.selectFirst(s);return e?String(e.attr(a)||"").trim():"";}
function parse(html,url){var d=Jsoup.parse(String(html||""),url),nodes=d.select(".H5__content .video__wrap a, .video__wrap a"),out=[],seen={};for(var i=0;i<nodes.size();i++){var a=nodes.get(i),href=String(a.attr("href")||"");var title=txt(a.selectFirst("h3"))||String(a.attr("title")||"").trim();if(!href||!title)continue;var link=abs(href,url);if(seen[link])continue;seen[link]=1;var img=a.selectFirst("img"),cover=img?(img.attr("src")||img.attr("data-src")):"";var ps=a.select("p"),kind=ps.size()?txt(ps.get(ps.size()-1)):"";out.push({name:title,bookUrl:link,coverUrl:abs(cover,url),kind:kind,author:"",type:4});}return out;}
function search(key,page){var u=ROOT+PATH+"/vod/search/page/"+Math.max(1,Number(page||1))+"/wd/"+encodeURIComponent(String(key||""))+".html";return parse(req(u),u);}
function explore(url,page){var u=String(url||ROOT+"/").replace(/\{\{page\}\}/g,String(Math.max(1,Number(page||1))));return parse(req(u),u);}
function getBookInfo(book){var u=String(book.bookUrl||""),h=req(u),d=Jsoup.parse(h,u),title=txt(d.selectFirst("h1"))||book.name||"",cover=at(d,"meta[property='og:image']","content")||at(d,"img","src"),desc=at(d,"meta[name='description']","content")||txt(d.selectFirst(".vod_content"));return{name:title,coverUrl:abs(cover,u),intro:desc,tocUrl:u,type:4};}
function getChapters(book){var u=String(book.bookUrl||"");return[{title:String(book.name||"在线播放"),url:u}];}
function getContent(chapter,book,nextChapterUrl){var u=String(chapter.url||book.bookUrl||""),h=req(u),d=Jsoup.parse(h,u);var m=h.match(/["']url["']\s*:\s*["']([^"']+)["']/i);var video=m?m[1]:"";if(video)video=abs(video,u);if(!video){var f=d.selectFirst("video source[src],video[src]");if(f)video=abs(f.attr("src"),u);}if(video)return video;var frame=d.selectFirst(".videoplay_wrap iframe[src],iframe[src]");if(frame)return '<iframe src="'+abs(frame.attr("src"),u)+'" allowfullscreen="allowfullscreen" style="width:100%;height:70vh;border:0"></iframe>';return'<a href="'+u+'">原站播放页（如无法加载，请点击打开）</a>';}
