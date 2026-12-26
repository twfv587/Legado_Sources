/**
 * 麻豆短剧 Sigma 纯 JavaScript 单文件书源
 * 保留 API 搜索/发现、视频与短剧详情、分集播放地址规范化及 HLS 主清单处理。
 * 原 JSON 文件保持不变。
 */
var API="https://mdaiapi.2346dv1m.work/api/v1";
var UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36";
var config={bookSourceUrl:API,bookSourceName:"麻豆短剧 Sigma（纯JS）",bookSourceType:4,bookSourceGroup:"视频/纯JS",bookSourceComment:"由麻豆短剧 Sigma JSON 转换；保留 API 搜索、频道发现、短剧分集和 HLS 代理解析。",header:JSON.stringify({"User-Agent":UA,"Referer":"https://h5.w0f50nmh.work/"}),enabledCookieJar:true,enabledExplore:true,respondTime:180000,exploreUrl:[
 {title:"🔥短剧热播榜",url:API+"/short-dramas?productId=1&sortBy=heat&page={{page}}&size=12"},
 {title:"🔥短剧最新",url:API+"/short-dramas?productId=1&sortBy=latest&page={{page}}&size=12"},
 {title:"每日更新",url:API+"/videos?categoryId=27&page={{page}}&size=60"},
 {title:"国产自拍",url:API+"/videos?categoryId=1&page={{page}}&size=60"},
 {title:"中文字幕",url:API+"/videos?categoryId=2&page={{page}}&size=60"},
 {title:"无码流出",url:API+"/videos?categoryId=8&page={{page}}&size=60"},
 {title:"麻豆AI原创",url:API+"/videos?categoryId=6&page={{page}}&size=60"},
 {title:"麻豆传媒",url:API+"/videos?categoryId=9&page={{page}}&size=60"},
 {title:"探花大神",url:API+"/videos?categoryId=4&page={{page}}&size=60"},
 {title:"91大神",url:API+"/videos?categoryId=7&page={{page}}&size=60"},
 {title:"直播大秀",url:API+"/videos?categoryId=15&page={{page}}&size=60"},
 {title:"网红主播",url:API+"/videos?categoryId=16&page={{page}}&size=60"}
]};
function req(u,accept){var h={"User-Agent":UA,"Referer":"https://h5.w0f50nmh.work/","Accept":accept||"application/json, text/plain, */*"};return String(java.ajax(String(u)+","+JSON.stringify({headers:h}))||"");}
function json(t){try{return JSON.parse(String(t||""));}catch(e){return null;}}
function abs(u){u=String(u||"").trim();if(/^https?:\/\//i.test(u))return u;if(u.indexOf("//")===0)return"https:"+u;if(u.charAt(0)==="/")return"https://mdaiapi.2346dv1m.work"+u;return"";}
function itemList(o){if(!o)return[];var d=o.data||o;return Array.isArray(d.items)?d.items:(Array.isArray(d)?d:[]);}
function cover(u){return abs(u);}
function toWork(x,short){var id=x.id;if(id==null)return null;return{name:String(x.title||""),author:String(x.authorName||""),bookUrl:API+(short?"/short-dramas/":"/videos/")+id+(short?"?productId=1":""),coverUrl:cover(x.coverUrl),intro:String(x.description||""),kind:short?("短剧·"+(x.episodeCount||"")+"集·🔥"+(x.heatCount||"")):(String(x.categoryName||"")+"·"+(x.durationSec||"")+"秒·👀"+(x.viewCount||"")),lastChapter:String(x.publishedAt||""),type:4};}
function parseItems(o){var d=o&&o.data?o.data:o,arr=itemList(o),out=[];for(var i=0;i<arr.length;i++){var x=arr[i]||{},short=x.episodeCount!=null||String(x.type||"").toLowerCase().indexOf("short")>=0;var w=toWork(x,short);if(w)out.push(w);}return out;}
function search(key,page){var u=API+"/videos/search?q="+encodeURIComponent(String(key||""))+"&page="+Math.max(1,Number(page||1))+"&size=60";return parseItems(json(req(u)));}
function explore(url,page){var u=String(url||"").replace(/\{\{page\}\}/g,String(Math.max(1,Number(page||1))));return parseItems(json(req(u)));}
function getBookInfo(book){var u=String(book.bookUrl||"").split(",")[0],o=json(req(u)),d=o&&o.data?o.data:o;if(!d)return null;var short=d.episodes!=null||d.episodeCount!=null;var k=short?("AI短剧 · "+(d.episodeCount||"")+"集 · 🔥"+(d.heatCount||"")):(String(d.categoryName||"")+" · "+(d.durationSec||"")+"秒 · 👀"+(d.viewCount||""));return{name:d.title||book.name,author:d.authorName||book.author,coverUrl:cover(d.coverUrl)||book.coverUrl,intro:d.description||book.intro,kind:k,lastChapter:d.publishedAt||"",tocUrl:u,type:4};}
function playUrl(value){var u=String(value||"").trim();if(!u||/[\s\\]/.test(u))return"";if(u.indexOf("//")===0)u="https:"+u;var absolute=/^https?:\/\//i.test(u),raw=u.replace(/^https?:\/\/[^/?#]+/i,""),path=raw.split(/[?#]/)[0].replace(/^\/+/, ""),wrapped=/(?:^|\/)m3u8\/(?:proxy|decode\/by\/path)$/.test(path);if(wrapped){var m=raw.match(/[?&]path=([^&#]+)/);if(!m)return"";try{path=decodeURIComponent(m[1]).replace(/^\/+/, "");}catch(e){return"";}}if(/\.mp4$/i.test(path)&&absolute&&!wrapped)return u;if(!/\.m3u8$/i.test(path))return"";if(/^short-drama-preview\//.test(path))return API+"/m3u8/proxy?path="+encodeURIComponent(path);if(u.indexOf("https://gwbe.jw5cqzrc.work/api/resource-pool/m3u8/decode/by/path?")===0)return u;if(absolute&&!wrapped&&(!/^(jpd|jpg)\//i.test(path)||raw.indexOf("?")>=0))return u;return"https://gwbe.jw5cqzrc.work/api/resource-pool/m3u8/decode/by/path?path="+encodeURIComponent(path);}
function getChapters(book){var u=String(book.bookUrl||"").split(",")[0],o=json(req(u)),d=o&&o.data?o.data:o,episodes=d&&d.episodes,out=[];if(episodes&&episodes.length){for(var i=0;i<episodes.length;i++){var e=episodes[i]||{},p=playUrl(e.videoUrl||e.playUrl||e.url);if(p)out.push({title:String(e.titleOverride||e.title||("第"+(e.episodeNo||i+1)+"集")),url:p});}}else{var p2=playUrl(d&&d.videoUrl);if(p2)out.push({title:String(d.title||"在线播放"),url:p2});}return out;}
function getContent(chapter,book,nextChapterUrl){var u=String(chapter.url||"");if(!u)return"";if(/\.m3u8(?:[?#]|$)/i.test(u))return u;var body=req(u,"*/*");if(!/^#EXTM3U(?:\r?\n|$)/.test(body))return u;var lines=body.split(/\r?\n/),media=false;for(var i=0;i<lines.length;i++){var line=lines[i].trim();if(!line)continue;if(line.charAt(0)!=="#"){if(!/^https:\/\//i.test(line))return u;media=true;}else if(/(?:^|[:,])\s*(?:URI|SERVER-URI)\s*=\s*(?!"https:\/\/)/i.test(line))return u;}if(!media||body.length>262144)return u;var payload=String(java.base64Encode(body)||"").replace(/\s+/g,"");return/^[A-Za-z0-9+/]+={0,2}$/.test(payload)?"data:/stream.m3u8?;base64,"+payload:u;}
