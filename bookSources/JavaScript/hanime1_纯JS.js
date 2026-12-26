/**
 * hanime1 纯 JavaScript 单文件书源
 * 从原 JSON 迁移 H1LIST/H1CUR/H1CHAP/H1CONTENT 解析核心。
 * 保留线路变量、搜索、作品发现、详情标签、播放列表和多清晰度视频解析。
 * 原 JSON 文件保持不变。
 */
var config={
 bookSourceUrl:"https://www.hanime1.life",bookSourceName:"hanime1（纯JS）",bookSourceType:4,
 bookSourceGroup:"视频/纯JS",bookSourceComment:"由 hanime1.json 转换；沿用原源解析库及线路变量。",
 header:JSON.stringify({"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36","Referer":"https://www.hanime1.life/"}),
 enabledCookieJar:true,enabledExplore:true,respondTime:180000,
 exploreUrl:[
  {title:"最新更新",url:"https://www.hanime1.life/search?sort=最新&page={{page}}"},
  {title:"热门作品",url:"https://www.hanime1.life/search?sort=热门&page={{page}}"},
  {title:"中文字幕",url:"https://www.hanime1.life/search?query=中文字幕&page={{page}}"}
 ]
};
var Jsoup=org.jsoup.Jsoup;
function H1G(k){try{var v=String(java.get(k)||source.get(k)||"");if(v&&v!=="null")return v;}catch(e){}try{var o=JSON.parse(source.getVariable()||"{}");if(o&&o[k])return String(o[k]);}catch(e){}return ""}
function H1P(k,v){try{java.put(k,String(v))}catch(e){}try{source.put(k,String(v))}catch(e){}try{var o={};try{o=JSON.parse(source.getVariable()||"{}")||{}}catch(e){o={}}o[k]=String(v);source.setVariable(JSON.stringify(o))}catch(e){}}
function H1DOM(){var d=H1G("h1dom");if(!d){return "https://www.hanime1.life"}if(d.indexOf("http")===0){return d.replace(/\/+$/,"")}return "https://"+d.replace(/\/+$/,"")}
function H1OPT(){return ""}
function H1LIST(java,source,result){
var d=org.jsoup.Jsoup.parse(String(result));
var out=[];
var seen={};
var cards=d.select('div.video-item-container[title]');
for(var i=0;i<cards.size();i++){
var card=cards.get(i);
var a=card.selectFirst("a.video-link");
if(!a){continue}
var u=String(a.attr("href"));
if(u.indexOf("http")!=0){if(u.charAt(0)=="/"){u=H1DOM()+u}else{u=H1DOM()+"/"+u}}
if(u.indexOf("watch?v=")<0){continue}
var tt=card.selectFirst("div.title");
var name=tt?tt.text().trim():"";
if(!name){continue}
var img=card.selectFirst("img.main-thumb");
var cover=img?String(img.attr("src")):"";
var dur=card.selectFirst("div.duration");
var du=dur?dur.text().trim():"";
var sub=card.selectFirst("div.subtitle");
var author="";
var date="";
if(sub){
var aa=sub.selectFirst("a");
author=aa?aa.text().trim():"";
var st=sub.selectFirst("span.subtitle-time");
date=st?st.text().trim():""
}
var st2=card.selectFirst("div.stats-container");
var views="";
if(st2){
var items=st2.select("div.stat-item");
if(items.size()>1){views=String(items.get(1).text()).trim()}
}
if(seen[u]){continue}
seen[u]=1;
out.push({name:name,u:u,cover:cover,author:author,date:date,du:du,views:views});
}
if(out.length>0){return out}
var as2=d.select('a[href*="watch?v="]');
for(var i=0;i<as2.size();i++){
var a2=as2.get(i);
var u2=String(a2.attr("href"));
if(u2.indexOf("http")!=0){if(u2.charAt(0)=="/"){u2=H1DOM()+u2}else{u2=H1DOM()+"/"+u2}}
if(seen[u2]){continue}
var inner=a2.selectFirst("div.home-rows-videos-div");
if(!inner){continue}
var tt2=a2.selectFirst("div.home-rows-videos-title");
var name2=tt2?tt2.text().trim():"";
if(!name2){continue}
var img2=a2.selectFirst("img");
var cover2=img2?String(img2.attr("src")):"";
seen[u2]=1;
out.push({name:name2,u:u2,cover:cover2,author:"",date:"",du:"",views:""});
}
return out;
}
function H1CUR(java,source,result,baseUrl){var d=org.jsoup.Jsoup.parse(String(result));var h3=d.selectFirst("h3#shareBtn-title");var name=h3?h3.text().trim():"";var h4s=d.select("div.video-details-wrapper h4");var author="";for(var i=0;i<h4s.size();i++){var t=h4s.get(i).text().trim();if(t){author=t;break}}if(!author){var vn=d.selectFirst("a#video-artist-name");author=vn?vn.text().trim():""}var tags=[];var tagEls=d.select("div.single-video-tag a");for(var i=0;i<tagEls.size();i++){var tt=tagEls.get(i).text().trim();tt=String(tt).replace(/^#\s*/,"").replace(/\s*\(\d+\)\s*$/,"").trim();if(tt&&tt!=="add"&&tt!=="remove"&&tt!=="new"&&tt!=="edit"&&tt.indexOf(".")<0&&tt.length<20&&tags.indexOf(tt)<0){tags.push(tt)}}var desc="";var panel=d.selectFirst("div.video-description-panel");if(panel){var cap=panel.selectFirst("div.video-caption-text");desc=cap?cap.text().trim():""}var views="";var date="";var vd=d.selectFirst("div.video-details-wrapper.hidden-sm");if(vd){var vt=String(vd.text());var vm=vt.match(/\u89c2\u770b\u6b21\u6570\uff1a([^\s&]+)/);if(vm){views=vm[1]}var dm=vt.match(/(20\d{2}-\d{2}-\d{2})/);if(dm){date=dm[1]}}var cover="";var pv=d.selectFirst("video#player");if(pv){cover=String(pv.attr("poster"))}var durSec="";var meta=d.selectFirst("meta[property=og:video:duration]");if(meta){durSec=String(meta.attr("content"))}var kindStr=tags.join(",");var introStr=desc;if(views){introStr=introStr?(introStr+"\n"+views):views}if(date){introStr=introStr?(introStr+"\n"+date):date}var durStr=durSec?("时长 "+durSec+" 秒"):"";var line="";try{line=String(java.get('h1dom')||source.get('h1dom')||"www.hanime1.life")}catch(e){}line=line.replace(/^https?:\/\//i,"").replace(/\/+$/,"");introStr="📡 当前线路: "+line+"\n\n"+String(introStr||"");return {name:name,author:author,tags:tags,desc:desc,views:views,date:date,cover:cover,durSec:durSec,kindStr:kindStr,introStr:introStr,durStr:durStr};}
function H1CHAP(java,source,book,result,baseUrl){
var d=org.jsoup.Jsoup.parse(String(result));
var links=d.select('#playlist-scroll a[href*="watch?v="]');
var out=[];
var seen={};
for(var i=links.size()-1;i>=0;i--){
var u=String(links.get(i).attr("href"));
if(u.indexOf("http")!=0){if(u.charAt(0)=="/"){u=H1DOM()+u}else{u=H1DOM()+"/"+u}}
if(seen[u]){continue}
seen[u]=1;
var title="";
var cell=null;
var p=links.get(i);
while(p!=null){
var cn=String(p.classNames?p.classNames():"");
if(cn.indexOf("playlist-hover-wrap")>=0){cell=p;break}
p=p.parent()
}
if(cell){
var h4=cell.selectFirst("h4.video-title");
title=h4?h4.text().trim():""
}
if(!title){title="P"+(out.length+1)}
out.push({n:title,u:u});
}
return out;
}
function 
H1CONTENT(java,source,result,baseUrl){
    try{
        var d=org.jsoup.Jsoup.parse(String(result||''));
        var vp=d.selectFirst("video#player");

        if(!vp){
            return "";
        }

        var srcs=vp.select("source");
        var qualities=[];
        var seen={};

        for(var i=0;i<srcs.size();i++){
            var item=srcs.get(i);

            var url=String(item.attr("src")||item.attr("data-src")||'');
            var size=String(item.attr("size")||'');

            if(!url){
                continue;
            }

            // 从 size 属性读取分辨率
            var q=parseInt(size,10);

            // size 缺失时尝试从文件名读取
            if(!q){
                var qm=url.match(/(?:-|\/)(\d{3,4})p(?:\.|\/|\?|$)/i);
                if(qm){
                    q=parseInt(qm[1],10);
                }
            }

            if(!q){
                continue;
            }

            if(seen[q]){
                continue;
            }

            seen[q]=true;

            qualities.push({
                label:q+'P',
                url:url,
                headers:{
                    "Referer":String(baseUrl||'').split('#')[0],
                    "User-Agent":"Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
                }
            });
        }

        if(qualities.length===0){
            var direct=String(vp.attr("src")||'');

            if(direct){
                return direct;
            }

            return "";
        }

        // 按分辨率从高到低排列
        qualities.sort(function(a,b){
            return parseInt(b.label,10)-parseInt(a.label,10);
        });

        var output={
            sources:qualities
        };

        return "LEGADO_VIDEO_QUALITY_V1:\n"+JSON.stringify(output);

    }catch(e){
        try{
            if(typeof java.log==='function'){
                java.log('[Hanime18画质解析] '+e);
            }
        }catch(ignore){}

        return "";
    }
}

function H1FIX(u){var s=String(u||"");if(!s){return ""}return s;}
function H1REQUEST(url){var h={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36","Referer":H1DOM()+"/"};return String(java.ajax(String(url)+","+JSON.stringify({headers:h}))||"");}
function H1WORKS(html){var rows=H1LIST(java,source,String(html||"")),out=[];for(var i=0;i<rows.length;i++){var x=rows[i];out.push({name:x.name,bookUrl:x.u,coverUrl:x.cover,author:x.author,intro:(x.views||"")+(x.date?" · "+x.date:""),kind:"",lastChapter:x.du,type:4});}return out;}
function search(key,page){var u=H1DOM()+"/search?query="+encodeURIComponent(String(key||""))+"&page="+Math.max(1,Number(page||1));return H1WORKS(H1REQUEST(u));}
function explore(url,page){var u=String(url||H1DOM()+"/").replace(/\{\{page\}\}/g,String(Math.max(1,Number(page||1))));if(u.indexOf("http")!==0)u=H1DOM()+u;return H1WORKS(H1REQUEST(u));}
function getBookInfo(book){var u=String(book.bookUrl||"");if(u.indexOf("http")!==0)u=H1DOM()+u;var h=H1REQUEST(u),d=H1CUR(java,source,h,u);return{name:d.name||book.name,author:d.author||book.author,coverUrl:d.cover||book.coverUrl,intro:d.introStr||d.desc||book.intro,kind:d.kindStr||"",wordCount:d.durStr||"",latestChapterTitle:d.date||"",tocUrl:u,type:4};}
function getChapters(book){var u=String(book.bookUrl||"");if(u.indexOf("http")!==0)u=H1DOM()+u;var h=H1REQUEST(u),rows=H1CHAP(java,source,book,h,u),out=[];for(var i=0;i<rows.length;i++)out.push({title:rows[i].n,url:rows[i].u});if(!out.length)out.push({title:"在线播放",url:u});return out;}
function getContent(chapter,book,nextChapterUrl){var u=String(chapter.url||book.bookUrl||"");if(u.indexOf("http")!==0)u=H1DOM()+u;var h=H1REQUEST(u);return H1CONTENT(java,source,h,u);}
