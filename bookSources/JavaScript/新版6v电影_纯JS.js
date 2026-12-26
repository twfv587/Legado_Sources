/**
 * 新版6v电影纯 JavaScript 单文件书源
 * 迁移原 XB 解析库，保留分类发现、搜索 POST、列表/目录解析、播放器 iframe 与 m3u8 提取。
 * 原 JSON 文件保持不变。
 */
var ROOT="https://www.xb6v.com";
var UA="Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36";
var config={bookSourceUrl:ROOT,bookSourceName:"新版6v电影（纯JS）",bookSourceType:4,bookSourceGroup:"视频/纯JS",bookSourceComment:"由新版6v电影.json转换；复用 XB 列表、目录与播放器解析工具。",header:JSON.stringify({"User-Agent":UA,"Referer":ROOT+"/"}),enabledCookieJar:true,enabledExplore:true,respondTime:180000,exploreUrl:[
 {title:"喜剧片",url:ROOT+"/xijupian/index_{{page}}.html"},
 {title:"动作片",url:ROOT+"/dongzuopian/index_{{page}}.html"},
 {title:"爱情片",url:ROOT+"/aiqingpian/index_{{page}}.html"},
 {title:"科幻片",url:ROOT+"/kehuanpian/index_{{page}}.html"},
 {title:"恐怖片",url:ROOT+"/kongbupian/index_{{page}}.html"},
 {title:"剧情片",url:ROOT+"/juqingpian/index_{{page}}.html"},
 {title:"战争片",url:ROOT+"/zhanzhengpian/index_{{page}}.html"},
 {title:"纪录片",url:ROOT+"/jilupian/index_{{page}}.html"},
 {title:"动画片",url:ROOT+"/donghuapian/index_{{page}}.html"},
 {title:"电视剧",url:ROOT+"/dianshiju/index_{{page}}.html"},
 {title:"国剧",url:ROOT+"/dianshiju/guoju/index_{{page}}.html"},
 {title:"短剧",url:ROOT+"/dianshiju/duanju/index_{{page}}.html"},
 {title:"日韩剧",url:ROOT+"/dianshiju/rihanju/index_{{page}}.html"},
 {title:"欧美剧",url:ROOT+"/dianshiju/oumeiju/index_{{page}}.html"},
 {title:"综艺",url:ROOT+"/ZongYi/index_{{page}}.html"},
 {title:"最新50部",url:ROOT+"/qian50m.html"}
]};
var XB = {
  trim: function (s) { return String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''); },
  abs: function (u) {
    u = String(u || '');
    if (!u) return '';
    if (u.indexOf('//') === 0) return 'https:' + u;
    if (u.charAt(0) === '/') return 'https://www.xb6v.com' + u;
    return u;
  },
  listJson: function (html) {
    var doc = org.jsoup.Jsoup.parse(String(html || ''));
    var items = doc.select('li.post');
    var out = [], i, it, a, img, h2, dt, info, cov, href, nm, date, kind;
    for (i = 0; i < items.size(); i++) {
      it = items.get(i);
      a = it.select('div.thumbnail a.zoom');
      h2 = it.select('div.article h2 a');
      if (a.size() === 0 && h2.size() === 0) continue;
      href = '';
      nm = '';
      if (h2.size() > 0) { href = this.abs(h2.get(0).attr('href')); nm = this.trim(h2.get(0).text()); }
      if (!nm && a.size() > 0) nm = this.trim(a.get(0).attr('title'));
      if (!href && a.size() > 0) href = this.abs(a.get(0).attr('href'));
      if (!nm || !href) continue;
      cov = '';
      img = it.select('div.thumbnail img');
      if (img.size() > 0) cov = this.abs(img.get(0).attr('src') || img.get(0).attr('data-src'));
      date = '';
      dt = it.select('span.info_date');
      if (dt.size() > 0) date = this.trim(dt.get(0).text());
      info = it.select('div.entry_post');
      kind = '';
      if (info.size() > 0) {
        var txt = this.trim(info.get(0).text());
        var mk = txt.match(/类\s*别\s*([^◉]{1,30})/);
        if (mk) kind = this.trim(mk[1]);
      }
      out.push(JSON.stringify({ name: nm, author: '', kind: kind, lastChapter: date, coverUrl: cov, bookUrl: href, intro: kind }));
    }
    return out;
  },
  detail: function (html) {
    var raw = String(html || '');
    var doc = org.jsoup.Jsoup.parse(raw);
    var name = '';
    var mt = raw.match(/<title>([\s\S]{0,120}?)<\/title>/);
    if (mt) {
      name = this.trim(mt[1].replace(/<[^>]+>/g, ''));
      name = name.replace(/-新版6v电影.*$/, '').replace(/-新版6v.*$/, '').replace(/\s*-\s*$/, '');
    }
    var cov = '';
    var img = doc.select('#post_content img');
    if (img.size() > 0) cov = this.abs(img.get(0).attr('src') || img.get(0).attr('data-src'));
    var intro = '';
    var md = doc.select('meta[name=description]');
    if (md.size() > 0) intro = this.trim(md.get(0).attr('content'));
    var kind = '';
    var mk = intro.match(/类\s*别\s*([^◉]{1,30})/);
    if (mk) kind = this.trim(mk[1]);
    var eps = doc.select('a.lBtn');
    var last = '';
    if (eps.size() > 0) {
      var lt = this.trim(eps.get(eps.size() - 1).attr('title'));
      if (!lt) lt = this.trim(eps.get(eps.size() - 1).text());
      last = lt;
    }
    return { name: name, cover: cov, intro: intro, kind: kind, last: last };
  },
  epsJson: function (html) {
    var doc = org.jsoup.Jsoup.parse(String(html || ''));
    var blocks = doc.select('div.widget.box.row');
    var out = [], i, j, blk, h3, links, a, href, nm, prefix, groups = 0;
    for (i = 0; i < blocks.size(); i++) {
      blk = blocks.get(i);
      h3 = blk.select('h3');
      if (h3.size() === 0) continue;
      var ht = this.trim(h3.get(0).text());
      if (ht.indexOf('播放') < 0) continue;
      groups++;
      links = blk.select('a.lBtn');
      for (j = 0; j < links.size(); j++) {
        a = links.get(j);
        href = this.abs(a.attr('href'));
        nm = this.trim(a.attr('title') || a.text());
        if (!href || !nm) continue;
        prefix = groups > 1 ? ('线路' + groups + '·') : '';
        out.push(JSON.stringify({ name: prefix + nm, url: href }));
      }
    }
    return out;
  },
  player: function (html) {
    var t = String(html || '');
    var m = t.match(/<iframe[^>]+src=["']([^"']+)["']/);
    return m ? this.abs(m[1]) : '';
  },
  video: function (html) {
    var t = String(html || '');
    var m = t.match(/const\s+url\s*=\s*["']([^"']+)["']/);
    if (m) return m[1];
    m = t.match(/"url"\s*:\s*"([^"]+\.m3u8[^"]*)"/);
    if (m) return m[1];
    m = t.match(/(https?:[^"'\s]+\.m3u8[^"'\s]*)/);
    return m ? m[1] : '';
  },
  origin: function (u) { var m = String(u || '').match(/^(https?:\/\/[^\/]+)/); return m ? m[1] : ''; },
  media: function (u) { return /\.(m3u8|mp4|flv|mkv)(\?|$)/i.test(String(u || '')); }
};
function XB_REQ(u){return String(java.ajax(String(u)+","+JSON.stringify({headers:{"User-Agent":UA,"Referer":ROOT+"/"}}))||"");}
function XB_LIST(html){var a=XB.listJson(String(html||"")),out=[];for(var i=0;i<a.length;i++){try{var x=JSON.parse(a[i]);if(x&&x.name&&x.bookUrl)out.push(x);}catch(e){}}return out;}
function search(key,page){var kw=encodeURIComponent(String(key||"")),body="show=title&tempid=1&tbname=article&mid=1&dopost=search&keyboard="+kw,headers=JSON.stringify({"User-Agent":UA,"Content-Type":"application/x-www-form-urlencoded","Referer":ROOT+"/"}),html="",loc="";try{var r=java.post(ROOT+"/e/search/so.php",body,headers);if(typeof r==="string")html=r;else if(r){try{loc=String(r.headers().get("Location")||"");}catch(e){}}}catch(e){}if(loc){if(loc.charAt(0)==="/")loc=ROOT+loc;else if(loc.indexOf("http")!==0)loc=ROOT+"/e/search/"+loc;html=XB_REQ(loc);}if(html.indexOf('li class="post')<0){var sid=html.match(/searchid=(\d+)/);if(sid)html=XB_REQ(ROOT+"/e/search/result/?searchid="+sid[1]);}var out=XB_LIST(html);if(out.length)return out;var pages=[ROOT+"/qian50m.html",ROOT+"/juqingpian/index.html",ROOT+"/dongzuopian/index.html",ROOT+"/xijupian/index.html",ROOT+"/kehuanpian/index.html",ROOT+"/dianshiju/index.html",ROOT+"/donghuapian/index.html",ROOT+"/ZongYi/index.html"],hits=[],seen={};for(var p=0;p<pages.length;p++){var rows=XB_LIST(XB_REQ(pages[p]));for(var i=0;i<rows.length;i++)if(String(rows[i].name||"").indexOf(String(key||""))>=0&&!seen[rows[i].bookUrl]){seen[rows[i].bookUrl]=1;hits.push(rows[i]);}if(hits.length>=20)break;}return hits;}
function explore(url,page){var u=String(url||ROOT+"/").replace(/\{\{page\}\}/g,String(Math.max(1,Number(page||1))));return XB_LIST(XB_REQ(u));}
function getBookInfo(book){var u=String(book.bookUrl||""),h=XB_REQ(u),d=org.jsoup.Jsoup.parse(h,u),title=(h.match(/property="og:title" content="([^"]*)"/)||[])[1]||String(d.select("h1").text()||book.name||""),cover=(h.match(/property="og:image" content="([^"]*)"/)||[])[1]||"",intro=(h.match(/property="og:description" content="([^"]*)"/)||[])[1]||"",kind=(h.match(/name="keywords" content="([^"]*)"/)||[])[1]||"",author=String(d.select(".info-header h6").text()||"");return{name:title,author:author,coverUrl:XB.abs(cover),intro:intro,kind:kind,tocUrl:u,type:4};}
function getChapters(book){var u=String(book.bookUrl||""),html=XB_REQ(u),rows=XB.epsJson(html),out=[];for(var i=0;i<rows.length;i++){try{var x=JSON.parse(rows[i]);out.push({title:x.name||x.title||("线路"+(i+1)),url:x.url||u});}catch(e){}}if(!out.length){var d=org.jsoup.Jsoup.parse(html,u),a=d.select("a[href*='/vodplay/']");for(var j=0;j<a.size();j++)out.push({title:String(a.get(j).text()||"播放线路"+(j+1)),url:XB.abs(a.get(j).attr("href"))});}return out;}
function getContent(chapter,book,nextChapterUrl){var u=String(chapter.url||book.bookUrl||""),html=XB_REQ(u),src=XB.video(html);if(src&&XB.media(src))return XB.abs(src);var frame=XB.player(html);if(frame){var p=XB_REQ(frame),v=XB.video(p);if(v&&XB.media(v))return XB.abs(v);}return"";}
