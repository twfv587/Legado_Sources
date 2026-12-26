/**
 * CosplayTele 纯 JavaScript 单文件书源
 * 由 Uploaded/CosplayTele.json 转换。
 * 保留站内搜索、9 个发现入口、作品卡片解析、详情字段及 Cossora iframe 播放页。
 * 原 JSON 文件保持不变。
 */
var ROOT = "https://cosplaytele.com";
var UA = "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36";

var config = {
  bookSourceUrl: ROOT + "/",
  bookSourceName: "CosplayTele（纯JS）",
  bookSourceType: 2,
  bookSourceGroup: "视频/纯JS",
  bookSourceComment: "CosplayTele 原 JSON 书源的纯 JS 版本。保留搜索、发现分类、作品详情与嵌入视频播放。",
  header: JSON.stringify({"User-Agent": UA, "Referer": ROOT + "/"}),
  enabledCookieJar: true,
  enabledExplore: true,
  respondTime: 180000,
  exploreUrl: [
    {title:"最新作品",url:ROOT+"/page/{{page}}/"},
    {title:"未知角色",url:ROOT+"/category/unknown-cosplayer/page/{{page}}/"},
    {title:"角色扮演",url:ROOT+"/category/cosplay/page/{{page}}/"},
    {title:"Cosplay全裸",url:ROOT+"/category/cosplay-nudee/page/{{page}}/"},
    {title:"CosplayEro",url:ROOT+"/category/cosplay-ero/page/{{page}}/"},
    {title:"Cosplay视频",url:ROOT+"/category/video-cosplayyy/page/{{page}}/"},
    {title:"今日排行",url:ROOT+"/24-hours/page/{{page}}/"},
    {title:"三日排行",url:ROOT+"/3-day/page/{{page}}/"},
    {title:"七日排行",url:ROOT+"/7-day/page/{{page}}/"}
  ]
};

var Jsoup = org.jsoup.Jsoup;

function abs(url, base) {
  var s = String(url || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (s.indexOf("//") === 0) return "https:" + s;
  try { return String(new java.net.URL(new java.net.URL(base || ROOT + "/"), s)); }
  catch (e) { return ROOT + (s.charAt(0) === "/" ? "" : "/") + s; }
}

function requestText(url) {
  var opt = JSON.stringify({headers:{"User-Agent":UA,"Referer":ROOT+"/"}});
  var response = java.ajax(String(url) + "," + opt);
  return String(response == null ? "" : response);
}

function documentOf(html, url) {
  return Jsoup.parse(String(html || ""), String(url || ROOT + "/"));
}

function text(el) {
  return el ? String(el.text() || "").trim() : "";
}

function firstText(el, selectors) {
  for (var i=0;i<selectors.length;i++) {
    var node = el.selectFirst(selectors[i]);
    if (node && text(node)) return text(node);
  }
  return "";
}

function firstAttr(el, selectors, attr) {
  for (var i=0;i<selectors.length;i++) {
    var node = el.selectFirst(selectors[i]);
    if (node) {
      var value = String(node.attr(attr) || "").trim();
      if (value) return value;
    }
  }
  return "";
}

function parseList(html, pageUrl) {
  var doc = documentOf(html, pageUrl);
  var nodes = doc.select(".box.box-blog-post");
  var out = [];
  var seen = {};
  for (var i=0;i<nodes.size();i++) {
    var node = nodes.get(i);
    var href = firstAttr(node, ["h5.post-title a","a[href]"], "href");
    var title = firstText(node, ["h5.post-title a","h5 a","a[title]"]);
    if (!href || !title) continue;
    var workUrl = abs(href, pageUrl);
    if (seen[workUrl]) continue;
    seen[workUrl] = true;
    var cover = firstAttr(node, [".box-image img"], "src") ||
                firstAttr(node, [".box-image img"], "data-src");
    if (!cover) cover = firstAttr(node, [".box-image img"], "data-lazy-src");
    out.push({
      name:title,
      bookUrl:workUrl,
      coverUrl:abs(cover,pageUrl),
      intro:firstText(node, [".post-excerpt",".box-text p"]),
      author:"",
      kind:"Cosplay",
      type:2
    });
  }
  return out;
}

function search(key, page) {
  var p = Math.max(1, Number(page || 1));
  var url = ROOT + "/?s=" + encodeURIComponent(String(key || "")) + (p > 1 ? "&paged=" + p : "");
  return parseList(requestText(url), url);
}

function explore(url, page) {
  var target = String(url || ROOT + "/");
  var p = Math.max(1, Number(page || 1));
  target = target.replace(/\{\{page\}\}/g, String(p));
  if (target.indexOf("{{page}}") >= 0) target = target.replace("{{page}}", String(p));
  return parseList(requestText(target), target);
}

function getBookInfo(book) {
  var url = String(book && book.bookUrl || "");
  if (!url) return null;
  var html = requestText(url);
  var doc = documentOf(html,url);
  var title = firstText(doc, ["h1.entry-title","h1.post-title","h1"]);
  var content = doc.selectFirst("article .entry-content");
  var author = "";
  var paragraphs = content ? content.select("p") : null;
  if (paragraphs) {
    for (var i=0;i<paragraphs.size();i++) {
      var line = String(paragraphs.get(i).text() || "");
      var m = line.match(/Cosplayer:\s*(.*?)\s*Character:/i);
      if (m) { author = m[1].trim(); break; }
    }
  }
  var cover = firstAttr(content || doc, ["img"], "data-src") || firstAttr(content || doc, ["img"], "src");
  var iframe = doc.selectFirst("iframe[src]");
  var intro = content ? String(content.html() || "") : "";
  if (iframe) {
    var embed = abs(iframe.attr("src"),url);
    intro = '<iframe src="' + embed.replace(/&/g,"&amp;").replace(/"/g,"&quot;") +
      '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen="allowfullscreen" scrolling="no" style="width:100%;height:70vh;border:0;background:#000"></iframe>';
  }
  return {
    name:title || String(book.name || ""),
    author:author || String(book.author || ""),
    coverUrl:cover ? abs(cover,url) : String(book.coverUrl || ""),
    intro:intro || String(book.intro || ""),
    tocUrl:url,
    type:2
  };
}

function getChapters(book) {
  var url = String(book && book.bookUrl || "");
  var html = requestText(url);
  var doc = documentOf(html,url);
  var title = firstText(doc,["h1.entry-title","h1.post-title","h1"]) || String(book.name || "在线播放");
  return [{title:"在线播放 · " + title,url:url}];
}

function getContent(chapter, book, nextChapterUrl) {
  var url = String(chapter && chapter.url || book && book.bookUrl || "");
  if (!url) return "";
  var html = requestText(url);
  var doc = documentOf(html,url);
  var iframe = doc.selectFirst("article .entry-content iframe[src], .entry-content iframe[src]");
  if (iframe) {
    var embed = abs(iframe.attr("src"),url);
    return '<iframe src="' + embed.replace(/&/g,"&amp;").replace(/"/g,"&quot;") +
      '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen="allowfullscreen" webkitallowfullscreen="webkitallowfullscreen" scrolling="no" style="width:100%;height:70vh;border:0;background:#000"></iframe>';
  }
  return doc.selectFirst("article .entry-content") ? String(doc.selectFirst("article .entry-content").html()) : "";
}
