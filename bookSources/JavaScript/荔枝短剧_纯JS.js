/**
 * 荔枝短剧纯 JavaScript 单文件书源
 * 保留原 API 搜索、发现频道、作品详情、分集目录及 contentUrl 视频解析。
 * 原 JSON 文件保持不变。
 */
var ROOT="https://liz04.com";
var DEFAULT_UA="Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
var config={bookSourceUrl:ROOT,bookSourceName:"荔枝短剧（纯JS）",bookSourceType:4,bookSourceGroup:"视频/纯JS",bookSourceComment:"由荔枝短剧.json转换；保留 API 搜索、发现、详情、分集和视频地址解析。",header:JSON.stringify({"User-Agent":DEFAULT_UA,"Accept":"application/json, text/plain, */*","Referer":ROOT+"/"}),enabledCookieJar:true,enabledExplore:true,respondTime:180000,exploreUrl:[
 {title:"精选·最热",url:ROOT+"/api/v1/topic/lizhi-picked?tab=hot&page={{page}}&size=24"},
 {title:"精选·最新",url:ROOT+"/api/v1/topic/lizhi-picked?tab=new&page={{page}}&size=24"},
 {title:"原创·最热",url:ROOT+"/api/v1/topic/lizhi-original?tab=hot&page={{page}}&size=24"},
 {title:"原创·最新",url:ROOT+"/api/v1/topic/lizhi-original?tab=new&page={{page}}&size=24"},
 {title:"全部·最新",url:ROOT+"/api/v1/drama/list?sort=latest&page={{page}}&size=24"},
 {title:"全部·最热",url:ROOT+"/api/v1/drama/list?sort=hot&page={{page}}&size=24"},
 {title:"全部·收藏",url:ROOT+"/api/v1/drama/list?sort=fav&page={{page}}&size=24"},
 {title:"全部·点赞",url:ROOT+"/api/v1/drama/list?sort=like&page={{page}}&size=24"},
 {title:"全部·随机",url:ROOT+"/api/v1/drama/list?sort=random&page={{page}}&size=24"},
 {title:"7天内上新",url:ROOT+"/api/v1/drama/list?sort=latest&publishedWithinDays=7&page={{page}}&size=24"},
 {title:"14天内上新",url:ROOT+"/api/v1/drama/list?sort=latest&publishedWithinDays=14&page={{page}}&size=24"},
 {title:"30天内上新",url:ROOT+"/api/v1/drama/list?sort=latest&publishedWithinDays=30&page={{page}}&size=24"},
 {title:"日榜",url:ROOT+"/api/v1/rank?period=day"},
 {title:"周榜",url:ROOT+"/api/v1/rank?period=week"},
 {title:"月榜",url:ROOT+"/api/v1/rank?period=month"}
]};
function LZ_base(){var b="";try{b=String(source.get("lizhost")||"");}catch(e){}if(b.length<8||b.indexOf("http")!==0)b=ROOT;return b.replace(/\/+$/,"");}
function LZ_ua(){var u="";try{u=String(source.get("lizua")||"");}catch(e){}return u.length<20?DEFAULT_UA:u;}
function LZ_hdr(){return{"User-Agent":LZ_ua(),"Accept":"application/json, text/plain, */*","Referer":LZ_base()+"/"};}
function LZ_get(u,headers){var h=LZ_hdr();if(headers)for(var k in headers)h[k]=headers[k];try{return String(java.ajax(String(u)+","+JSON.stringify({headers:h}))||"");}catch(e){return"";}}
function LZ_json(t){try{return JSON.parse(String(t||""));}catch(e){return null;}}
function LZ_items(o){if(!o||!o.data)return[];var d=o.data;if(d.page&&d.page.items)return d.page.items;if(d.items)return d.items;if(d.result&&d.result.page&&d.result.page.items)return d.result.page.items;if(Array.isArray(d))return d;return[];}
function LZ_abs(u){if(!u)return"";var s=String(u);if(s.indexOf("//")===0)return"https:"+s;if(s.indexOf("http")===0)return s;if(s.charAt(0)==="/")return LZ_base()+s;return LZ_base()+"/"+s;}
function LZ_tags(tags){var a=[];if(tags)for(var i=0;i<tags.length;i++)if(tags[i]&&tags[i].name)a.push(String(tags[i].name));return a.join(" ");}
function LZ_id(u){var m=String(u||"").match(/\/drama\/(\d+)/);return m?m[1]:"";}
function LZ_list(raw){var o=LZ_json(raw),items=LZ_items(o),out=[];for(var i=0;i<items.length;i++){var x=items[i]||{};if(x.id==null)continue;out.push({name:String(x.title||""),author:"荔枝短剧",kind:LZ_tags(x.tags),wordCount:x.totalEpisodes?("全"+x.totalEpisodes+"集"):"",lastChapter:x.publishedEpisodeCount?("更新至"+x.publishedEpisodeCount+"集"):"",intro:String(x.description||""),coverUrl:LZ_abs(x.coverUrl),bookUrl:LZ_base()+"/drama/"+x.id+"/",type:4});}return out;}
function search(key,page){var u=LZ_base()+"/api/v1/search?keyword="+encodeURIComponent(String(key||""))+"&page="+Math.max(1,Number(page||1))+"&size=20";return LZ_list(LZ_get(u));}
function explore(url,page){var u=String(url||"").replace(/\{\{page\}\}/g,String(Math.max(1,Number(page||1))));return LZ_list(LZ_get(u));}
function getBookInfo(book){var id=LZ_id(book.bookUrl);if(!id)return null;var raw=LZ_get(LZ_base()+"/api/v1/drama/"+id),o=LZ_json(raw),d=o&&o.data;if(!d)return null;var tags=LZ_tags(d.tags),cat=String(d.categoryName||"");if(cat&&tags.indexOf(cat)<0)tags=(cat+" "+tags).trim();var intro=(d.partial?"连载中":"已完结")+(d.coverProgress?" · "+d.coverProgress:"")+(d.score?" · 评分 "+d.score:"")+"\n\n"+String(d.description||"");return{name:d.title||book.name,author:"荔枝短剧",kind:tags,lastChapter:d.publishedEpisodeCount?("更新至"+d.publishedEpisodeCount+"集"):"",wordCount:d.totalEpisodes?("全"+d.totalEpisodes+"集"):"",intro:intro,coverUrl:LZ_abs(d.coverUrl),tocUrl:LZ_base()+"/api/v1/drama/"+id+"/episodes",type:4};}
function getChapters(book){var id=LZ_id(book.tocUrl||book.bookUrl);if(!id)return[];var raw=LZ_get(LZ_base()+"/api/v1/drama/"+id+"/episodes"),o=LZ_json(raw),items=o&&Array.isArray(o.data)?o.data:[],out=[];for(var i=0;i<items.length;i++){var e=items[i]||{},no=e.epNo||(i+1),ok=e.available===true&&e.episodeId!=null;out.push({title:String(e.title||("第"+no+"集"))+(ok?"":"（未更新）"),url:LZ_base()+"/drama/"+id+"/ep-"+no+"/",isVip:!ok});}return out;}
function getContent(chapter,book,nextChapterUrl){var u=String(chapter.url||""),h=LZ_get(u,{"Accept":"text/html,application/xhtml+xml,*/*;q=0.8"});var i=h.indexOf("contentUrl");if(i<0)return"";i=h.indexOf(":",i);if(i<0)return"";i++;while(i<h.length&&h.charAt(i)!=='"'&&h.charAt(i)!=="'")i++;if(i>=h.length)return"";var q=h.charAt(i++),j=i;while(j<h.length&&h.charAt(j)!==q)j++;if(j<=i)return"";var url=h.substring(i,j).replace(/\\u002F/g,"/");return LZ_abs(url);}
