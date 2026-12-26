/**
 * hanime1 纯 JavaScript 单文件书源
 * 完整迁移原 JSON 的发现分类、排行榜、主分类、六组标签筛选、搜索及分页列表。
 * 详情、播放列表、画质解析和线路变量沿用原源 H1 系列解析逻辑。
 */
var config={
 bookSourceUrl:"https://www.hanime1.life",bookSourceName:"hanime1（纯JS）",bookSourceType:4,
 bookSourceGroup:"视频/纯JS",bookSourceComment:"按原 hanime1.json 完整恢复发现分类、排行榜、主分类及六组标签筛选。",
 header:JSON.stringify({"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36","Referer":"https://www.hanime1.life/"}),
 enabledCookieJar:true,enabledExplore:true,respondTime:180000,exploreUrl:[]
};
var Jsoup=org.jsoup.Jsoup;
function H1G(k){try{var v=String(java.get(k)||source.get(k)||"");if(v&&v!=="null")return v;}catch(e){}try{var o=JSON.parse(source.getVariable()||"{}");if(o&&o[k])return String(o[k]);}catch(e){}return"";}
function H1P(k,v){try{java.put(k,String(v));}catch(e){}try{source.put(k,String(v));}catch(e){}try{var o={};try{o=JSON.parse(source.getVariable()||"{}")||{};}catch(e){}o[k]=String(v);source.setVariable(JSON.stringify(o));}catch(e){}}
function H1DOM(){var d=H1G("h1dom");if(!d)return"https://www.hanime1.life";if(d.indexOf("http")===0)return d.replace(/\/+$/,"");return"https://"+d.replace(/\/+$/,"");}
var H1_GROUPS=[
{name:"影片属性",key:"tags_video",tags:["無碼","AI解碼","中文字幕","中文配音","同人作品","斷面圖","ASMR","1080p","60FPS"]},
{name:"人物关系",key:"tags_relation",tags:["近親","姐","妹","母","女兒","師生","情侶","青梅竹馬","同事"]},
{name:"角色设定",key:"tags_role",tags:["JK","處女","御姐","熟女","人妻","女教師","男教師","女醫生","女病人","護士","OL","女警","大小姐","偶像","女僕","巫女","魔女","修女","風俗娘","公主","女忍者","女戰士","女騎士","魔法少女","異種族","天使","妖精","魔物娘","魅魔","吸血鬼","女鬼","獸娘","福瑞","乳牛","機械娘","碧池","痴女","雌小鬼","不良少女","傲嬌","病嬌","無口","無表情","眼神死","正太","偽娘","扶他"]},
{name:"身材外貌",key:"tags_look",tags:["短髮","馬尾","雙馬尾","丸子頭","巨乳","乳環","舌環","貧乳","黑皮膚","曬痕","眼鏡娘","獸耳","尖耳朵","異色瞳","美人痣","肌肉女","白虎","陰毛","腋毛","大屌","黑屌","著衣","水手服","體操服","泳裝","比基尼","死庫水","和服","兔女郎","圍裙","啦啦隊","絲襪","吊襪帶","熱褲","迷你裙","性感內衣","緊身衣","丁字褲","高跟鞋","睡衣","婚紗","旗袍","古裝","哥德","口罩","刺青","淫紋","身體寫字"]},
{name:"情景场所",key:"tags_scene",tags:["校園","教室","圖書館","保健室","體育倉庫","游泳池","愛情賓館","醫院","辦公室","浴室","窗邊","公共廁所","公眾場合","戶外野戰","電車","車震","遊艇","露營帳篷","電影院","健身房","沙灘","溫泉","夜店","監獄","教堂"]},
{name:"故事剧情",key:"tags_story",tags:["純愛","戀愛喜劇","後宮","十指緊扣","開大車","NTR","精神控制","藥物","痴漢","阿嘿顏","哭泣","精神崩潰","獵奇","BDSM","綑綁","眼罩","項圈","調教","異物插入","尋歡洞","肉便器","性奴隸","胃凸","強制","輪姦","凌辱","性暴力","逆強制","女王樣","榨精","母女丼","姐妹丼","出軌","醉酒","攝影","睡眠姦","機械姦","蟲姦","性轉換","百合","耽美","時間停止","異世界","怪獸","哥布林","世界末日"]},
{name:"性交体位",key:"tags_action",tags:["手交","指交","玩乳頭","乳交","乳頭交","肛交","雙洞齊下","腳交","素股","拳交","3P","群交","口交","跪舔","深喉嚨","口爆","吞精","舔蛋蛋","舔穴","69","自慰","腋交","舔腋下","髮交","舔耳朵","舔腳","內射","外射","顏射","潮吹","懷孕","噴奶","放尿","排便","騎乘位","背後位","側面位","顏面騎乘","火車便當","一字馬","性玩具","飛機杯","跳蛋","毒龍鑽","觸手","獸交","頸手枷","扯頭髮","掐脖子","打屁股","肉棒打臉","陰道外翻","男乳首責","接吻","舌吻","POV"]}
];
var H1_GENRES=["全部分类","里番","泡面番","Motion Anime","3DCG","2.5D","2D动画","AI生成","MMD","Cosplay","新番预告"];
var H1_GENRE_MAP={"全部分类":"","里番":"裏番","泡面番":"泡麵番","Motion Anime":"Motion Anime","3DCG":"3DCG","2.5D":"2.5D","2D动画":"2D動畫","AI生成":"AI生成","MMD":"MMD","Cosplay":"Cosplay","新番预告":"新番預告"};
var H1_SORTS=[{key:"",label:"网站默认",default:true},{key:"最新上市",label:"最新上市"},{key:"最新上傳",label:"最新上传"},{key:"本日排行",label:"本日排行"},{key:"本週排行",label:"本周排行"},{key:"本月排行",label:"本月排行"},{key:"觀看次數",label:"观看次数"},{key:"讚好比例",label:"点赞比例"},{key:"時長最長",label:"时长最长"},{key:"他們在看",label:"他们在看"}];
function H1ENC(s){return encodeURIComponent(String(s==null?"":s));}
function H1MAKEURL(genre,tags,sort,page){var p=["query=","type="];if(genre)p.push("genre="+H1ENC(genre));for(var i=0;i<(tags||[]).length;i++)if(tags[i])p.push("tags%5B%5D="+H1ENC(tags[i]));if(sort)p.push("sort="+H1ENC(sort));p.push("page="+(page||"{{page}}"));return H1DOM()+"/search?"+p.join("&");}
function H1CATEGORYLIST(){
 var out=[];
 for(var i=0;i<H1_GENRES.length;i++)out.push({name:H1_GENRES[i],url:"H1CAT:"+H1ENC(H1_GENRE_MAP[H1_GENRES[i]]||"")});
 for(var j=1;j<H1_SORTS.length;j++)out.push({name:"🔥 "+H1_SORTS[j].label,url:"H1SORT:"+H1ENC(H1_SORTS[j].key)});
 out.push({name:"⚙️ 高级筛选",url:"H1FILTER"});
 return out;
}
function H1FILTERHTML(){
 var html=[];
 html.push('<div class="h1-filter"><h2>Hanime 筛选</h2>');
 html.push('<label>主分类</label><select id="h1genre"><option value="">全部分类</option>');
 for(var i=1;i<H1_GENRES.length;i++)html.push('<option value="'+H1ENC(H1_GENRE_MAP[H1_GENRES[i]])+'">'+H1_GENRES[i]+'</option>');
 html.push('</select><label>排序方式</label><select id="h1sort"><option value="">网站默认</option>');
 for(var j=1;j<H1_SORTS.length;j++)html.push('<option value="'+H1ENC(H1_SORTS[j].key)+'">'+H1_SORTS[j].label+'</option>');
 html.push('</select>');
 for(var g=0;g<H1_GROUPS.length;g++){var group=H1_GROUPS[g];html.push('<section><label>'+group.name+'（可多选）</label><select multiple size="5" data-h1group="'+group.key+'">');for(var t=0;t<group.tags.length;t++)html.push('<option value="'+H1ENC(group.tags[t])+'">'+group.tags[t]+'</option>');html.push('</select></section>');}
 html.push('<div class="h1-actions"><button onclick="h1Apply()">应用筛选</button><button class="secondary" onclick="h1Clear()">清空</button></div></div>');
 html.push('<style>.h1-filter{padding:16px;color:var(--color-text,inherit);font-size:14px}.h1-filter h2{font-size:20px;margin:4px 0 18px}.h1-filter label{display:block;font-weight:600;margin:14px 0 7px}.h1-filter select{box-sizing:border-box;width:100%;padding:10px;border-radius:9px;border:1px solid var(--color-border,#8886);background:var(--color-card,#8881);color:inherit}.h1-filter section{margin-top:8px}.h1-filter select[multiple]{height:auto;min-height:125px}.h1-actions{display:flex;gap:10px;margin:20px 0}.h1-actions button{flex:1;padding:12px;border:0;border-radius:9px;background:var(--color-primary,#4285f4);color:white;font-weight:600}.h1-actions .secondary{background:var(--color-card,#8883);color:inherit}</style>');
 html.push('<script>async function h1Apply(){try{var p=[];var g=document.getElementById("h1genre").value;var s=document.getElementById("h1sort").value;if(g)p.push("genre="+g);if(s)p.push("sort="+s);var groups=document.querySelectorAll("[data-h1group]");for(var i=0;i<groups.length;i++){var sel=groups[i];for(var j=0;j<sel.selectedOptions.length;j++)p.push("tags%5B%5D="+sel.selectedOptions[j].value);}await legado.explore("H1FILTER:"+encodeURIComponent(p.join("&")),1);}catch(e){legado.toast("筛选失败："+e,"error");}}async function h1Clear(){var sels=document.querySelectorAll("select[multiple]");for(var i=0;i<sels.length;i++)for(var j=0;j<sels[i].options.length;j++)sels[i].options[j].selected=false;document.getElementById("h1genre").selectedIndex=0;document.getElementById("h1sort").selectedIndex=0;await legado.explore("H1FILTER:",1);}</script>');
 return {type:"html",title:"Hanime 筛选",html:html.join("")};
}
function H1PARSEFILTER(raw){
 var out={genre:"",sort:"",tags:[]},parts=String(raw||"").split("&");
 for(var i=0;i<parts.length;i++){var z=parts[i].split("="),k=z[0]||"",v=z.slice(1).join("=")||"";try{v=decodeURIComponent(v);}catch(e){}if(k==="genre")out.genre=v;else if(k==="sort")out.sort=v;else if(k==="tags%5B%5D"||k==="tags[]")out.tags.push(v);}
 return out;
}
function explore(page,category){
 var c=String(category||"");
 if(c==="GETALL")return H1CATEGORYLIST();
 if(c==="H1FILTER")return H1FILTERHTML();
 var genre="",sort="",tags=[];
 if(c.indexOf("H1FILTER:")===0){var f=H1PARSEFILTER(decodeURIComponent(c.substring(9)));genre=f.genre;sort=f.sort;tags=f.tags;}
 else if(c.indexOf("H1CAT:")===0){try{genre=decodeURIComponent(c.substring(6));}catch(e){genre=c.substring(6);}}
 else if(c.indexOf("H1SORT:")===0){try{sort=decodeURIComponent(c.substring(7));}catch(e){sort=c.substring(7);}}
 else if(c.indexOf("http")===0){var q=c.substring(c.indexOf("?")+1).split("&");for(var i=0;i<q.length;i++){var z=q[i].split("="),k=z[0]||"",v=z.slice(1).join("=")||"";try{v=decodeURIComponent(v);}catch(e){}if(k==="genre")genre=v;else if(k==="sort")sort=v;else if(k==="tags%5B%5D"||k==="tags[]")tags.push(v);}}
 var u=H1MAKEURL(genre,tags,sort,Math.max(1,Number(page||1)));
 return H1WORKS(H1REQUEST(u));
}
function H1LIST(java,source,result){
 var d=Jsoup.parse(String(result||""),H1DOM()+"/"),out=[],seen={};
 function abs(u){u=String(u||"").trim();if(!u)return"";if(u.indexOf("http")===0)return u;if(u.indexOf("//")===0)return"https:"+u;return H1DOM()+(u.charAt(0)==="/"?u:"/"+u);}
 function add(a,card){
  if(!a)return;var u=abs(a.attr("href"));if(u.indexOf("watch?v=")<0||seen[u])return;
  var titleNode=card?card.selectFirst("div.title,div.home-rows-videos-title,.video-title,h3"):null;
  var name=titleNode?String(titleNode.text()||"").trim():"";
  if(!name&&card)name=String(card.attr("title")||"").trim();
  if(!name)name=String(a.attr("title")||"").trim();
  if(!name)return;
  var img=card?card.selectFirst("img.main-thumb,img"):null;
  var cover=img?String(img.attr("data-src")||img.attr("data-original")||img.attr("src")||img.attr("data-lazy-src")||""):"";
  var durNode=card?card.selectFirst("div.duration,.duration"):null,du=durNode?String(durNode.text()||"").trim():"";
  var sub=card?card.selectFirst("div.subtitle,.subtitle"):null,author="",date="";
  if(sub){var aa=sub.selectFirst("a");author=aa?String(aa.text()||"").trim():"";var st=sub.selectFirst("span.subtitle-time");date=st?String(st.text()||"").trim():"";}
  var stats=card?card.selectFirst("div.stats-container"):null,views="";
  if(stats){var it=stats.select("div.stat-item");if(it.size()>1)views=String(it.get(1).text()||"").trim();}
  seen[u]=1;out.push({name:name,u:u,cover:abs(cover),author:author,date:date,du:du,views:views});
 }
 var cards=d.select("div.video-item-container[title],div.video-item-container");
 for(var i=0;i<cards.size();i++){var c=cards.get(i);add(c.selectFirst("a.video-link,a[href*='watch?v=']"),c);}
 if(!out.length){var as=d.select("a[href*='watch?v=']");for(var j=0;j<as.size();j++){var a=as.get(j),p=a;while(p&&!p.selectFirst("div.home-rows-videos-div"))p=p.parent();add(a,p||a);}}
 return out;
}
function H1CUR(java,source,result,baseUrl){var d=Jsoup.parse(String(result));var h3=d.selectFirst("h3#shareBtn-title");var name=h3?h3.text().trim():"";var h4s=d.select("div.video-details-wrapper h4");var author="";for(var i=0;i<h4s.size();i++){var t=h4s.get(i).text().trim();if(t){author=t;break}}if(!author){var vn=d.selectFirst("a#video-artist-name");author=vn?vn.text().trim():""}var tags=[];var tagEls=d.select("div.single-video-tag a");for(var i=0;i<tagEls.size();i++){var tt=tagEls.get(i).text().trim();tt=String(tt).replace(/^#\s*/,"").replace(/\s*\(\d+\)\s*$/,"").trim();if(tt&&tt!=="add"&&tt!=="remove"&&tt!=="new"&&tt!=="edit"&&tt.indexOf(".")<0&&tt.length<20&&tags.indexOf(tt)<0)tags.push(tt)}var desc="";var panel=d.selectFirst("div.video-description-panel");if(panel){var cap=panel.selectFirst("div.video-caption-text");desc=cap?cap.text().trim():""}var views="",date="",vd=d.selectFirst("div.video-details-wrapper.hidden-sm");if(vd){var vt=String(vd.text());var vm=vt.match(/觀看次數：([^\s&]+)/);if(vm)views=vm[1];var dm=vt.match(/(20\d{2}-\d{2}-\d{2})/);if(dm)date=dm[1]}var cover="",pv=d.selectFirst("video#player");if(pv)cover=String(pv.attr("poster"));var durSec="",meta=d.selectFirst("meta[property=og:video:duration]");if(meta)durSec=String(meta.attr("content"));var kindStr=tags.join(","),introStr=desc;if(views)introStr=introStr?(introStr+"\n"+views):views;if(date)introStr=introStr?(introStr+"\n"+date):date;var durStr=durSec?("时长 "+durSec+" 秒"):"",line="";try{line=String(java.get("h1dom")||source.get("h1dom")||"www.hanime1.life")}catch(e){}line=line.replace(/^https?:\/\//i,"").replace(/\/+$/,"");introStr="📡 当前线路: "+line+"\n\n"+String(introStr||"");return{name:name,author:author,tags:tags,desc:desc,views:views,date:date,cover:cover,durSec:durSec,kindStr:kindStr,introStr:introStr,durStr:durStr};}
function H1CHAP(java,source,book,result,baseUrl){var d=Jsoup.parse(String(result));var links=d.select('#playlist-scroll a[href*="watch?v="]'),out=[],seen={};for(var i=links.size()-1;i>=0;i--){var u=String(links.get(i).attr("href"));if(u.indexOf("http")!==0)u=H1DOM()+(u.charAt(0)==="/"?u:"/"+u);if(seen[u])continue;seen[u]=1;var title="",cell=null,p=links.get(i);while(p!=null){var cn=String(p.classNames?p.classNames():"");if(cn.indexOf("playlist-hover-wrap")>=0){cell=p;break;}p=p.parent();}if(cell){var h4=cell.selectFirst("h4.video-title");title=h4?h4.text().trim():"";}if(!title)title="P"+(out.length+1);out.push({n:title,u:u});}return out;}
function H1CONTENT(java,source,result,baseUrl){try{var d=Jsoup.parse(String(result||"")),vp=d.selectFirst("video#player");if(!vp)return"";var srcs=vp.select("source"),qualities=[],seen={};for(var i=0;i<srcs.size();i++){var item=srcs.get(i),url=String(item.attr("src")||item.attr("data-src")||""),size=String(item.attr("size")||"");if(!url)continue;var q=parseInt(size,10);if(!q){var qm=url.match(/(?:-|\/)(\d{3,4})p(?:\.|\/|\?|$)/i);if(qm)q=parseInt(qm[1],10);}if(!q||seen[q])continue;seen[q]=true;qualities.push({label:q+"P",url:url,headers:{"Referer":String(baseUrl||"").split("#")[0],"User-Agent":"Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"}});}if(!qualities.length)return String(vp.attr("src")||"");qualities.sort(function(a,b){return parseInt(b.label,10)-parseInt(a.label,10);});return"LEGADO_VIDEO_QUALITY_V1:\n"+JSON.stringify({sources:qualities});}catch(e){try{if(typeof java.log==="function")java.log("[Hanime画质解析] "+e);}catch(ignore){}return"";}}
function H1REQUEST(url){var h={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36","Referer":H1DOM()+"/"};return String(java.ajax(String(url)+","+JSON.stringify({headers:h}))||"");}
function H1WORKS(html){var rows=H1LIST(java,source,String(html||"")),out=[];for(var i=0;i<rows.length;i++){var x=rows[i];out.push({name:x.name,bookUrl:x.u,coverUrl:x.cover,author:x.author,intro:(x.views||"")+(x.date?" · "+x.date:""),kind:"",lastChapter:x.du,type:4});}return out;}
function search(key,page){var u=H1DOM()+"/search?query="+encodeURIComponent(String(key||""))+"&page="+Math.max(1,Number(page||1));return H1WORKS(H1REQUEST(u));}
function getBookInfo(book){var u=String(book.bookUrl||"");if(u.indexOf("http")!==0)u=H1DOM()+u;var h=H1REQUEST(u),d=H1CUR(java,source,h,u);return{name:d.name||book.name,author:d.author||book.author,coverUrl:d.cover||book.coverUrl,intro:d.introStr||d.desc||book.intro,kind:d.kindStr||"",wordCount:d.durStr||"",latestChapterTitle:d.date||"",tocUrl:u,type:4};}
function getChapters(book){var u=String(book.bookUrl||"");if(u.indexOf("http")!==0)u=H1DOM()+u;var h=H1REQUEST(u),rows=H1CHAP(java,source,book,h,u),out=[];for(var i=0;i<rows.length;i++)out.push({title:rows[i].n,url:rows[i].u});if(!out.length)out.push({title:"在线播放",url:u});return out;}
function getContent(chapter,book,nextChapterUrl){var u=String(chapter.url||book.bookUrl||"");if(u.indexOf("http")!==0)u=H1DOM()+u;var h=H1REQUEST(u);return H1CONTENT(java,source,h,u);}
