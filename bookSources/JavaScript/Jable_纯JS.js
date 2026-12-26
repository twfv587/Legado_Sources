/**
 * Jable 纯 JavaScript 单文件书源
 * 保留线路变量、搜索、榜单/主题/标签发现、详情与 HLS 播放地址解析。
 * 原 JSON 文件保持不变。
 */
var UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36";
var config={bookSourceUrl:"https://jable02.net",bookSourceName:"Jable（纯JS）",bookSourceType:4,bookSourceGroup:"视频/纯JS",bookSourceComment:"由 Jable.json 转换；保留原线路变量、搜索、分类入口、详情及 HLS 播放。",header:JSON.stringify({"User-Agent":UA,"Accept-Language":"zh-CN,zh;q=0.9"}),enabledCookieJar:true,enabledExplore:true,respondTime:180000,exploreUrl:[
 {title:"最近更新",url:"https://jable02.net/rss/"},
 {title:"热度优先",url:"https://jable02.net/hot/"},
 {title:"新片发布",url:"https://jable02.net/new-release/"},
 {title:"中文字幕",url:"https://jable02.net/categories/chinese-subtitle/"},
 {title:"无码解放",url:"https://jable02.net/categories/uncensored/"},
 {title:"男友视角",url:"https://jable02.net/categories/pov/"},
 {title:"角色剧情",url:"https://jable02.net/categories/roleplay/"},
 {title:"丝袜美腿",url:"https://jable02.net/categories/pantyhose/"},
 {title:"女同欢愉",url:"https://jable02.net/categories/lesbian/"}
]};
// ============ Jable 视频书源 · 公共JS库 ============
// 只放不碰 java binding 的纯函数（jsLib 共享 scope 看不到 evalJS 注入的 java）。
// 线路真身 = source.setVariable(JSON)（跨环境共享）：{jbLine:"https://jable02.net", jbLines:"[...]", jbPage:"0", jbSpN:"123ms"}
function JB_getData() {
  var d; try { d = this.source.getVariable(); } catch (e) { d = null; }
  if (d === null || d === undefined || d === '') return {};
  try { return JSON.parse(String(d)); } catch (e) { return {}; }
}
function JB_saveData(d) {
  var s = JSON.stringify(d);
  try { this.source.setVariable(s); } catch (e) {}
  return s;
}
// 当前线路根（默认 jable02.net，来自发布页 Jable 条目首条）
function JB_line() {
  var d = JB_getData.call(this);
  var l = String(d.jbLine || 'https://jable02.net');
  if (l.indexOf('http') !== 0) l = 'https://jable02.net';
  return l.replace(/\/+$/, '');
}
function JB_base() { return JB_line.call(this); }
function JB_writeLine(line) {
  var d = JB_getData.call(this);
  d.jbLine = String(line).replace(/\/+$/, '');
  JB_saveData.call(this, d);
  try { this.source.put('jbLine', d.jbLine); } catch (e) {}
  return d.jbLine;
}
function JB_lineList() {
  var d = JB_getData.call(this);
  if (!d.jbLines) return [];
  try { return JSON.parse(String(d.jbLines)); } catch (e) { return []; }
}
function JB_storeLines(lines) {
  var d = JB_getData.call(this);
  d.jbLines = JSON.stringify(lines);
  JB_saveData.call(this, d);
  return lines;
}

var Jsoup=org.jsoup.Jsoup;
function JB_REQ(u){return String(java.ajax(String(u)+","+JSON.stringify({headers:{"User-Agent":UA,"Referer":JB_base.call(this)+"/","Accept-Language":"zh-CN,zh;q=0.9"}}))||"");}
function JB_ABS(u,b){u=String(u||"").trim();if(!u)return"";if(/^https?:\/\//i.test(u))return u;if(u.indexOf("//")===0)return"https:"+u;try{return String(new java.net.URL(new java.net.URL(b||JB_base.call(this)+"/"),u));}catch(e){return JB_base.call(this)+"/"+u.replace(/^\//,"");}}
function JB_LIST(h,u){var d=Jsoup.parse(String(h||""),u),nodes=d.select(".video-img-box"),out=[],seen={};for(var i=0;i<nodes.size();i++){var n=nodes.get(i),a=n.selectFirst(".img-box a");if(!a)a=n.selectFirst("a[href]");if(!a)continue;var link=JB_ABS(a.attr("href"),u),name=String((n.selectFirst(".detail h6.title a")||n.selectFirst("h6.title a")||a).text()||"").trim();if(!link||!name||seen[link])continue;seen[link]=1;var img=n.selectFirst("img"),cover=img?(img.attr("data-src")||img.attr("src")):"";out.push({name:name,bookUrl:link,coverUrl:JB_ABS(cover,u),intro:String(n.select(".detail .sub-title").text()||""),kind:String(n.select(".absolute-bottom-right .label").text()||""),type:4});}return out;}
function search(key,page){var u=JB_base.call(this)+"/search/"+encodeURIComponent(String(key||""))+"/"+Math.max(1,Number(page||1))+"/";return JB_LIST(JB_REQ(u),u);}
function explore(url,page){var u=String(url||"").replace(/\{\{JB_base\(\)\}\}/g,JB_base.call(this)).replace(/\{\{page\}\}/g,String(Math.max(1,Number(page||1))));return JB_LIST(JB_REQ(u),u);}
function getBookInfo(book){var u=String(book.bookUrl||""),h=JB_REQ(u);var title=(h.match(/property="og:title" content="([^"]*)"/)||h.match(/<h4>([^<]*)<\/h4>/)||[])[1]||book.name||"";var cover=(h.match(/property="og:image" content="([^"]*)"/)||h.match(/<video poster="([^"]*)"/)||[])[1]||book.coverUrl||"";var intro=(h.match(/property="og:description" content="([^"]*)"/)||h.match(/<h5 class="desc h6-md">([^<]*)</)||[])[1]||book.intro||"";var kind=(h.match(/name="keywords" content="([^"]*)"/)||[])[1]||book.kind||"";var meta=(h.match(/<div class="info-header"[\s\S]*?<h6>([\s\S]*?)<\/h6>/)||[])[1]||"",nums=[],re=/<span class="mr-3">([^<]*)<\/span>/g,m;while((m=re.exec(meta))!==null)nums.push(m[1].trim());if(nums.length)intro+=" · "+nums.join(" · ");return{name:title,coverUrl:JB_ABS(cover,u),intro:intro,kind:kind,tocUrl:u,type:4};}
function getChapters(book){var u=String(book.bookUrl||"");var h=JB_REQ(u),title=(h.match(/property="og:title" content="([^"]*)"/)||h.match(/<h4>([^<]*)<\/h4>/)||[])[1]||book.name||"在线播放";return[{title:title,url:u}];}
function getContent(chapter,book,nextChapterUrl){var u=String(chapter.url||book.bookUrl||""),h=JB_REQ(u),m=h.match(/var\s+hlsUrl\s*=\s*'([^']+)'/);if(!m||!m[1]||m[1].indexOf("http")!==0)return"";var headers={"User-Agent":UA,"Referer":JB_base.call(this)+"/"};return m[1]+","+JSON.stringify({headers:headers});}
