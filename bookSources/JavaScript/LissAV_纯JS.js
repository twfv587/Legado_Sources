/**
 * LissAV 纯 JavaScript 单文件书源
 * 保留搜索、9 个发现入口、详情字段及 API 签名 HLS 播放地址解析。
 * 原 JSON 文件保持不变。
 */
var ROOT="https://lissav.sbs";
var UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
var config={
 bookSourceUrl:ROOT+"/asian/zh-CN",bookSourceName:"LissAV（纯JS）",bookSourceType:4,
 bookSourceGroup:"视频/纯JS",bookSourceComment:"由原 LissAV.json 转换；保留搜索、分类发现、作品详情与带签名的 HLS 播放解析。",
 header:JSON.stringify({"User-Agent":UA,"Accept-Language":"zh-CN,zh;q=0.9"}),
 enabledCookieJar:true,enabledExplore:true,respondTime:180000,
 exploreUrl:[
  {title:"最新上架",url:"{{LS_base()}}/videos/new-releases/page/{{page}}"},
  {title:"最近更新",url:"{{LS_base()}}/videos/recent/page/{{page}}"},
  {title:"今日热门",url:"{{LS_base()}}/videos/hot/today/page/{{page}}"},
  {title:"本周热门",url:"{{LS_base()}}/videos/hot/week/page/{{page}}"},
  {title:"本月热门",url:"{{LS_base()}}/videos/hot/month/page/{{page}}"},
  {title:"中文字幕",url:"{{LS_base()}}/videos/tag/%E4%B8%AD%E6%96%87%E5%AD%97%E5%B9%95/page/{{page}}"},
  {title:"无码流出",url:"{{LS_base()}}/videos/tag/%E6%97%A0%E7%A0%81%E6%B5%81%E5%87%BA/page/{{page}}"},
  {title:"有码 Diva",url:"{{LS_base()}}/videos/genre/Diva/page/{{page}}"},
  {title:"国产·自拍流出",url:"{{LS_base()}}/videos/genre/%E8%87%AA%E6%8B%8D%E6%B5%81%E5%87%BA/page/{{page}}"}
 ]
};
var Jsoup=org.jsoup.Jsoup;
function base(){var b=ROOT;try{var v=String(source.get("ls_base")||"");if(v.indexOf("http")===0)b=v;}catch(e){}return b.replace(/\/+$/,"");}
function abs(u,b){u=String(u||"").trim();if(!u)return"";if(/^https?:\/\//i.test(u))return u;if(u.indexOf("//")===0)return"https:"+u;try{return String(new java.net.URL(new java.net.URL(b||base()+"/"),u));}catch(e){return base()+(u.charAt(0)==="/"? "":"/")+u;}}
function req(u,extra){var h={"User-Agent":UA,"Referer":base()+"/","Accept-Language":"zh-CN,zh;q=0.9"};if(extra)for(var k in extra)h[k]=extra[k];return String(java.ajax(String(u)+","+JSON.stringify({headers:h}))||"");}
function doc(h,u){return Jsoup.parse(String(h||""),String(u||base()+"/"));}
function txt(n){return n?String(n.text()||"").trim():"";}
function at(n,s,a){var e=n.selectFirst(s);return e?String(e.attr(a)||"").trim():"";}
function parseList(h,u){var d=doc(h,u),ns=d.select(".streamit-video-card"),out=[],seen={};for(var i=0;i<ns.size();i++){var n=ns.get(i),href=at(n,"a.streamit-video-card__media-link","href"),name=txt(n.selectFirst(".streamit-video-card__title a"));if(!href||!name)continue;var link=abs(href,u);if(seen[link])continue;seen[link]=1;var cover=at(n,"img.streamit-video-card__thumb","src");cover=cover.replace(/spic2-110\.vcwinford\.cc/g,"spic2-47.vcwinford.cc");out.push({name:name,bookUrl:link,coverUrl:abs(cover,u),kind:txt(n.selectFirst(".streamit-video-card__edition")),type:4});}return out;}
function search(key,page){var u=base()+"/videos/search/"+encodeURIComponent(String(key||""));return parseList(req(u),u);}
function explore(url,page){var u=String(url||"").replace(/\{\{LS_base\(\)\}\}/g,base()).replace(/\{\{page\}\}/g,String(Math.max(1,Number(page||1))));return parseList(req(u),u);}
function getBookInfo(book){var u=String(book.bookUrl||""),h=req(u);var title=(h.match(/<title>[^|]*\|\s*([^<]*)<\/title>/i)||[])[1]||book.name||"";var cover=(h.match(/property=["']og:image["']\s+content=["']([^"']+)/i)||[])[1]||"";var intro=(h.match(/property=["']og:description["']\s+content=["']([^"']*)/i)||[])[1]||"";var tags=[],m=h.match(/<dt>类型<\/dt>[\s\S]*?<dd[^>]*>([\s\S]*?)<\/dd>/i);if(m){var re=/<a[^>]*>([^<]*)<\/a>/gi,x;while((x=re.exec(m[1]))!==null)tags.push(x[1].trim());}return{name:title,coverUrl:cover?abs(cover,u).replace(/spic2-110\.vcwinford\.cc/g,"spic2-47.vcwinford.cc"):book.coverUrl,intro:intro,kind:tags.join(","),tocUrl:u,type:4};}
function getChapters(book){var u=String(book.bookUrl||""),h=req(u),title=(h.match(/<title>[^|]*\|\s*([^<]*)<\/title>/i)||[])[1]||book.name||"在线播放";return[{title:title,url:u}];}
function getContent(chapter,book,nextChapterUrl){
 var pageUrl=String(chapter.url||book.bookUrl||""),html=req(pageUrl);
 var uid=(html.match(/var\s+videoUid\s*=\s*["']([^"']+)["']/)||[])[1];
 if(!uid)return"";
 var zone=(pageUrl.match(/\/(asian|domestic)\/zh-CN/)||[])[1]||"asian";
 var root=(pageUrl.match(/^https?:\/\/[^/]+/i)||[])[0]||base().replace(/\/(asian|domestic)\/zh-CN.*$/,"");
 var api=root+"/"+zone+"/zh-CN/api/video/stream?video_uid="+encodeURIComponent(uid);
 var raw=req(api,{"Accept":"application/json"});
 var playlist=[];try{var data=JSON.parse(raw);playlist=data.playlist||[];}catch(e){}
 for(var i=0;i<playlist.length;i++){
  var item=playlist[i]||{},url=String(item.url||"");if(!url)continue;
  var sign=String(item.urlSign||""),headers={"User-Agent":UA,"Referer":root+"/"};
  if(sign)headers.Accept="*/*;sign="+sign;
  var probe="";
  for(var n=0;n<4;n++){try{probe=req(url,headers);if(probe.indexOf("#EXTM3U")===0)break;}catch(e2){}}
  if(probe.indexOf("#EXTM3U")===0&&probe.indexOf("tip.ts")<0)return url+","+JSON.stringify({headers:headers});
 }
 return"";
}
