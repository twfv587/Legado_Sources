/**
 * 555电影纯 JavaScript 单文件书源
 * 保留搜索、电影/电视剧/综艺/动漫/短剧/福利发现、题材/语言/地区/年份/排序筛选、
 * 详情、播放线路目录及 player_aaaa 视频地址解析。原 JSON 保留不动。
 */
var DEFAULT_HOST="www.5k35.top";
var UA="Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 Chrome/125.0.0.0 Mobile Safari/537.36";
var config={
 bookSourceUrl:"https://55dy96.com/",bookSourceName:"555电影（纯JS）",bookSourceType:4,
 bookSourceGroup:"视频/纯JS",bookSourceComment:"由原 555电影.json 转换，支持动态主站线路、发现筛选、详情、播放线路和 HLS 地址提取。",
 header:JSON.stringify({"User-Agent":UA,"Referer":"https://"+DEFAULT_HOST+"/"}),
 enabledCookieJar:true,enabledExplore:true,respondTime:180000,
 exploreUrl:[
  {title:"电影",url:"https://"+DEFAULT_HOST+"/vodshow/1--------.html"},
  {title:"电视剧",url:"https://"+DEFAULT_HOST+"/vodshow/2--------.html"},
  {title:"综艺",url:"https://"+DEFAULT_HOST+"/vodshow/3--------.html"},
  {title:"动漫",url:"https://"+DEFAULT_HOST+"/vodshow/4--------.html"},
  {title:"短剧",url:"https://"+DEFAULT_HOST+"/vodshow/126--------.html"},
  {title:"福利",url:"https://555kp30.com/vodshow/124--------.html"}
 ]
};
var Jsoup=org.jsoup.Jsoup;
var TYPES={"电影":1,"电视剧":2,"综艺":3,"动漫":4,"短剧":126,"福利":124};
var GENRES=["全部","Netflix","仙侠","剧情","科幻","动作","喜剧","爱情","冒险","儿童","歌舞","音乐","奇幻","动画","恐怖","惊悚","丧尸","战争","传记","纪录","犯罪","悬疑","西部","灾难","古装","武侠","家庭","短片","校园","文艺","运动","青春","同性","励志","人性","美食","女性","治愈","历史","真人秀","脱口秀"];
var LANGS=["全部","国语","粤语","英语","日语","韩语","法语","德语","西班牙语","泰语","俄语","印度语","意大利语","无对白"];
var AREAS=["全部","大陆","香港","台湾","美国","日本","韩国","英国","法国","德国","印度","泰国","丹麦","瑞典","巴西","加拿大","俄罗斯","意大利","比利时","爱尔兰","西班牙","澳大利亚"];
var YEARS=["全部","2026","2025","2024","2023","2022","2021","2020","2019","2018","2017"];
var SORTS=["时间","人气","评分"];
function host(){var h="";try{h=String(source.get("555_base")||"");}catch(e){}h=h.replace(/^https?:\/\//i,"").replace(/\/.*$/,"").trim();return h||DEFAULT_HOST;}
function root(url){return String(url||"").indexOf("555kp30.com")>=0?"https://555kp30.com":"https://"+host();}
function abs(u,b){u=String(u||"").trim();if(!u)return"";if(/^https?:\/\//i.test(u))return u;if(u.indexOf("//")===0)return"https:"+u;try{return String(new java.net.URL(new java.net.URL(b||"https://"+host()+"/"),u));}catch(e){return(b||"https://"+host())+(u.charAt(0)==="/ "?"":"/")+u;}}
function req(u){var h={"User-Agent":UA,"Referer":root(u)+"/"};return String(java.ajax(String(u)+","+JSON.stringify({headers:h}))||"");}
function doc(h,u){return Jsoup.parse(String(h||""),String(u||"https://"+host()+"/"));}
function txt(n){return n?String(n.text()||"").trim():"";}
function at(n,s,a){var e=n.selectFirst(s);return e?String(e.attr(a)||"").trim():"";}
function first(n,ss){for(var i=0;i<ss.length;i++){var t=txt(n.selectFirst(ss[i]));if(t)return t;}return"";}
function parseList(html,url,selector){var d=doc(html,url),nodes=d.select(selector),out=[],seen={};for(var i=0;i<nodes.size();i++){var n=nodes.get(i),href="",a=n.select("a[href]");for(var j=0;j<a.size();j++){var x=String(a.get(j).attr("href")||"");if(x.indexOf("/voddetail/")>=0){href=x;break;}}if(!href)href=at(n,"a[href]","href");var name=first(n,[".module-card-item-title",".module-item-title","a[title]"]);if(!name)name=at(n,"a[title]","title");if(!href||!name)continue;var link=abs(href,root(url));if(seen[link])continue;seen[link]=1;var img=n.selectFirst("img"),cover=img?(img.attr("data-original")||img.attr("data-src")||img.attr("src")):"";out.push({name:name,bookUrl:link,coverUrl:abs(cover,root(url)),intro:first(n,[".module-item-note",".module-card-item-content"]),kind:first(n,[".module-item-caption",".module-item-text"]),type:4});}return out;}
function search(key,page){var u="https://"+host()+"/vodsearch/"+encodeURIComponent(String(key||""))+"-------------.html";return parseList(req(u),u,".module-items .module-card-item, .module-items .module-item");}
function getExploreCategories(){var b="https://"+host()+"/";return[
 {title:"主站影视",type:"text",style:{layout_flexBasisPercent:1}},
 {title:"电影",url:b+"vodshow/1--------.html"},{title:"电视剧",url:b+"vodshow/2--------.html"},{title:"综艺",url:b+"vodshow/3--------.html"},{title:"动漫",url:b+"vodshow/4--------.html"},{title:"短剧",url:b+"vodshow/126--------.html"},
 {title:"福利频道",type:"text",style:{layout_flexBasisPercent:1}},
 {title:"福利",url:"https://555kp30.com/vodshow/124--------.html"}
];}
function getExploreFilters(url){var welfare=String(url||"").indexOf("/124")>=0;return[
 {key:"genre",label:"题材",type:"select",values:GENRES},
 {key:"lang",label:"语言",type:"select",values:LANGS},
 {key:"area",label:"地区",type:"select",values:AREAS},
 {key:"year",label:"年份",type:"select",values:YEARS},
 {key:"sort",label:"排序",type:"select",values:SORTS}
];}
function explore(url,page,sortKey,filters){var u=String(url||""),b=root(u),p=Math.max(1,Number(page||1)),m=u.match(/\/vodshow\/(\d+)/),tid=m?Number(m[1]):1;filters=filters||{};var genre=String(filters.genre||"全部"),lang=String(filters.lang||"全部"),area=String(filters.area||"全部"),year=String(filters.year||"全部"),sort=String(filters.sort||"时间");var sortVal=sort==="人气"?"hits":sort==="评分"?"score":"time";if(tid===124){var w=b+"/vodshow/124--"+sortVal+"------"+p+"---.html";return parseList(req(w),w,".module-items.module-poster-items-base > a.module-poster-item.module-item");}var path="/vodshow/"+tid+"-"+(area==="全部"?"":encodeURIComponent(area))+"-"+(sort==="时间"?"":sortVal)+"-"+(genre==="全部"?"":encodeURIComponent(genre))+"-"+(lang==="全部"?"":encodeURIComponent(lang))+"----"+p+"---"+(year==="全部"?"":encodeURIComponent(year))+".html";var target=b+path;return parseList(req(target),target,".module-items.module-poster-items-base > a.module-poster-item.module-item");}
function getBookInfo(book){var u=String(book.bookUrl||""),h=req(u),d=doc(h,u),items=d.select(".module-info-item"),director="",actors=[];for(var i=0;i<items.size();i++){var it=items.get(i),label=txt(it.selectFirst(".module-info-item-title"));if(label.indexOf("导演")>=0)director=txt(it.selectFirst(".module-info-item-content"));if(label.indexOf("主演")>=0){var links=it.select(".module-info-item-content a");for(var j=0;j<links.size();j++){var n=txt(links.get(j));if(n&&actors.indexOf(n)<0)actors.push(n);}}}var cover=at(d,"meta[property='og:image']","content")||at(d,".module-item-pic img","data-original")||at(d,".module-item-pic img","src");var intro=txt(d.selectFirst(".module-info-introduction-content"));var tags=d.select(".module-info-tag-link a"),k=[];for(var q=0;q<tags.size();q++)k.push(txt(tags.get(q)));return{name:first(d,["h1","meta[property='og:title']"]),author:director||String(book.author||""),coverUrl:abs(cover,u),intro:intro,kind:(actors.length?"演员:"+actors.join(",")+"|":"")+k.join("|"),tocUrl:u,type:4};}
function getChapters(book){var u=String(book.bookUrl||""),h=req(u),d=doc(h,u),tabs=d.select(".module-tab-item[data-dropdown-value]"),lists=d.select(".module-play-list"),out=[];if(tabs.size()>0&&tabs.size()===lists.size()){for(var i=0;i<tabs.size();i++){var tab=tabs.get(i),label=tab.attr("data-dropdown-value")||txt(tab);out.push({title:"── "+label+" ──",url:u});var links=lists.get(i).select("a[href*='/vodplay/']");for(var j=0;j<links.size();j++)out.push({title:txt(links.get(j)),url:abs(links.get(j).attr("href"),root(u))});}}else{var all=d.select("a[href*='/vodplay/']");for(var k=0;k<all.size();k++)out.push({title:txt(all.get(k)),url:abs(all.get(k).attr("href"),root(u))});}return out;}
function getContent(chapter,book,nextChapterUrl){var u=String(chapter.url||""),h=req(u),m=h.match(/player_aaaa=(\{[\s\S]*?\})\s*<\/script>/),v="";if(m){try{v=JSON.parse(m[1]).url||"";}catch(e){}}if(!v)return"";if(v.indexOf("http")!==0&&v.indexOf("//")!==0)v=abs(v,root(u));return v;}
