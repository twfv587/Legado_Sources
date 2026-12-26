/**
 * KKAV 全站纯 JavaScript 单文件书源
 * 迁移原 TD_* API/解码/线路辅助库，支持视频、图集、小说三种作品类型。
 * 保留搜索、发现、详情、播放线路、图集分页及小说正文。原 JSON 不变。
 */
var config={bookSourceUrl:"https://www.78tdzj.com/",bookSourceName:"KKAV·全站书源（纯JS）",bookSourceType:0,bookSourceGroup:"多媒体/纯JS",bookSourceComment:"由 KKAV_全站书源.json 转换；复用原 TD 辅助库，支持视频/图集/小说多类型 API。",header:JSON.stringify({"User-Agent":"Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36"}),enabledCookieJar:true,enabledExplore:true,respondTime:180000,exploreUrl:[
 {title:"视频·最新",url:"{{TD_site(source)}}/api/movie/list?page={{page}}&pageSize=50&project=xs"},
 {title:"图集·最新",url:"{{TD_site(source)}}/api/image/list?page={{page}}&pageSize=30&project=xs"},
 {title:"小说·最新",url:"{{TD_site(source)}}/api/novel/list?page={{page}}&pageSize=30&project=xs"},
 {title:"视频·热门",url:"{{TD_site(source)}}/api/movie/list?page={{page}}&pageSize=50&project=xs&sort=hot"},
 {title:"图集·热门",url:"{{TD_site(source)}}/api/image/list?page={{page}}&pageSize=30&project=xs&sort=hot"}
]};
// ===== 78tdzj(KKAV) 全站书源 公共库 v1.0 =====
// ★jsLib 运行在 Legado 共享作用域，看不到 java/source 绑定 ⇒ 需要 java 的函数一律显式传入。
// ★接口响应统一 ENC3 信封 {"enc":3,"alg":"XOR2","n","d"}，解密见 TD_dec。
// ★book.type 位值两版一致（LT/E 源码核实）：video=4 / text=8 / image=64
var TD_DEF_SITE = 'https://www.78tdzj.com';
var TD_PUB_DEF = 'https://qqnn33.com';
var TD_TUPATH_DEF = 'https://sq.2277ww.com';
var TD_UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

function TD_trim(u) { return String(u == null ? '' : u).replace(/^\s+|\s+$/g, '').replace(/\/+$/, ''); }
function TD_host(u) { return String(u == null ? '' : u).replace(/^https?:\/\//i, '').replace(/\/.*$/, ''); }
function TD_short(x, n) { x = String(x == null ? '' : x); n = n || 16; return x.length > n ? x.substring(0, n) + '…' : x; }
function TD_esc(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function TD_txt(x) {
    try { if (x && typeof x.html === 'function') return String(x.html()); } catch (e) {}
    try { if (x && typeof x.body === 'function') return String(x.body()); } catch (e2) {}
    return String(x == null ? '' : x);
}
function TD_q(s) { return '"' + String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'; }

function TD_site(source) {
    var v = '';
    try { v = String(source.get('bkSite') || ''); } catch (e) {}
    if (!/^https?:\/\//i.test(v)) v = TD_DEF_SITE;
    return TD_trim(v);
}

function TD_mul32(a, b) {
    var ah = (a >>> 16) & 0xffff, al = a & 0xffff;
    return ((((ah * b) & 0xffff) * 65536) + (al * b)) >>> 0;
}
function TD_fnv(java, s) {
    var bs = java.strToBytes(String(s), 'UTF-8');
    var h = 2166136261;
    for (var i = 0; i < bs.length; i++) {
        h = (h ^ ((bs[i] + 256) & 255)) >>> 0;
        h = TD_mul32(h, 16777619);
    }
    return h || 2166136261;
}
function TD_xs(t) {
    t = t >>> 0;
    t = (t ^ ((t << 13) >>> 0)) >>> 0;
    t = (t ^ (t >>> 17)) >>> 0;
    t = (t ^ ((t << 5) >>> 0)) >>> 0;
    return t >>> 0;
}
function TD_dec(java, raw) {
    try {
        var t = String(raw == null ? '' : raw).replace(/^\s+|\s+$/g, '');
        if (!t || t.charAt(0) !== '{') return null;
        var o = JSON.parse(t);
        if (!o || o.enc !== 3 || !o.n || !o.d) return o;
        var n = String(o.n), d = String(o.d);
        var bytes = null;
        try { bytes = java.base64DecodeToByteArray(d, 11); } catch (e1) {}
        if (!bytes) {
            var p = d.replace(/-/g, '+').replace(/_/g, '/');
            while (p.length % 4 !== 0) p += '=';
            try { bytes = java.base64DecodeToByteArray(p, 0); } catch (e3) {}
        }
        if (!bytes) return null;
        var seed = TD_fnv(java, 'Mumu2026#|' + n);
        var buf = [], r = 0;
        for (var i = 0; i < bytes.length; i++) {
            var m = i & 3;
            if (m === 0) { seed = TD_xs(seed); r = seed; }
            var k = (r >>> (8 * m)) & 255;
            buf.push(String.fromCharCode((((bytes[i] + 256) & 255) ^ k) & 255));
        }
        var txt = java.bytesToStr(java.strToBytes(buf.join(''), 'ISO-8859-1'), 'UTF-8');
        return JSON.parse(txt);
    } catch (e) { return null; }
}
function TD_api(java, source, path) { return String(java.ajax(TD_site(source) + path)); }
function TD_obj(java, source, path) {
    try { return TD_dec(java, TD_api(java, source, path)); } catch (e) { return null; }
}

// 图床：默认跟随站点配置(tupath)，可在登录面板切到备用(fengmian 绝对地址 imgUrls)
function TD_tupath(java, source) {
    var v = '';
    try { v = String(source.get('bkTu') || ''); } catch (e) {}
    if (/^https?:\/\//i.test(v)) return TD_trim(v);
    try {
        var j = TD_dec(java, TD_api(java, source, '/api/config/ini?project=xs'));
        var t = j && j.data && j.data.system && j.data.system.tupath;
        if (t && /^https?:\/\//i.test(t)) {
            try { source.put('bkTu', TD_trim(t)); } catch (e2) {}
            return TD_trim(t);
        }
    } catch (e3) {}
    return TD_TUPATH_DEF;
}
function TD_imgMode(source) {
    try { return String(source.get('bkImgMode') || '') === 'alt' ? 'alt' : 'tu'; } catch (e) { return 'tu'; }
}

// ---- 类型与 ID ----
function TD_kind(u) {
    var s = String(u == null ? '' : u);
    if (s.indexOf('/pages/image/') >= 0 || s.indexOf('/api/image') >= 0) return 'image';
    if (s.indexOf('/pages/novel/') >= 0 || s.indexOf('/api/novel') >= 0) return 'novel';
    return 'movie';
}
function TD_id(u) {
    var s = String(u == null ? '' : u);
    var m = s.match(/[?&]id=(\d+)/) || s.match(/\/(\d+)(?:[/?#]|$)/);
    return m ? m[1] : '';
}
function TD_bookType(u) {
    var k = TD_kind(u);
    return k === 'image' ? 64 : (k === 'novel' ? 8 : 4);
}
function TD_setBookType(book, u) {
    try { book.type = TD_bookType(u); } catch (e) {}
}

// ---- 详情 ----
function TD_info(java, source, kind, id) {
    if (!id) return null;
    var p = kind === 'movie' ? ('/api/movie/' + id + '?project=xs')
        : (kind === 'image' ? ('/api/image/details?id=' + id + '&project=xs')
            : ('/api/novel/' + id + '?project=xs'));
    var j = TD_obj(java, source, p);
    return (j && j.data) ? j.data : null;
}
function TD_firstUrl(arr) {
    for (var i = 0; i < arr.length; i++) {
        var u = String(arr[i] == null ? '' : arr[i]);
        if (/^https?:\/\//i.test(u)) return u;
    }
    return '';
}
function TD_cover(d, kind) {
    if (!d) return '';
    if (kind === 'movie') return String(d.smallpic || '');
    if (kind === 'image') {
        try { if (d.imgUrls && d.imgUrls.length) return String(d.imgUrls[0] || ''); } catch (e) {}
        return String(d.coverUrl || '');
    }
    return '';
}
function TD_picCount(d) {
    try {
        if (d && d.imgUrls && d.imgUrls.length) return d.imgUrls.length;
        var body = String((d && d.Content1) || '');
        var m = body.match(/<img/gi);
        return m ? m.length : 0;
    } catch (e) { return 0; }
}
function TD_imgUrls(java, source, d) {
    var out = [];
    if (!d) return out;
    var mode = TD_imgMode(source);
    var body = String(d.Content1 || '');
    if (mode === 'tu') {
        try {
            var tu = TD_tupath(java, source);
            var re = /<img[^>]+src=["']([^"']+)["']/gi, m;
            while ((m = re.exec(body)) !== null) {
                var u = m[1];
                if (!/^https?:\/\//i.test(u)) u = tu + '/' + u.replace(/^\/+/, '');
                out.push(u);
            }
        } catch (e) {}
        if (out.length) return out;
    }
    try {
        if (d.imgUrls && d.imgUrls.length) {
            for (var i = 0; i < d.imgUrls.length; i++) {
                var u2 = String(d.imgUrls[i] || '');
                if (/^https?:\/\//i.test(u2)) out.push(u2);
            }
        }
    } catch (e2) {}
    return out;
}

// ---- 文本 ----
function TD_text(html) {
    var s = String(html == null ? '' : html);
    s = s.replace(/<\s*br\s*\/?>/gi, '\n').replace(/<\/\s*p\s*>/gi, '\n').replace(/<\/\s*div\s*>/gi, '\n');
    s = s.replace(/<[^>]+>/g, '');
    s = s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”')
        .replace(/&hellip;/g, '…').replace(/&mdash;/g, '—');
    var lines = s.split('\n'), out = [];
    for (var i = 0; i < lines.length; i++) {
        var x = String(lines[i] == null ? '' : lines[i]).replace(/^\s+|\s+$/g, '');
        if (x) out.push(x);
    }
    return out.join('\n');
}
function TD_fmtDur(sec) {
    var n = parseInt(String(sec == null ? 0 : sec), 10) || 0;
    if (n <= 0) return '';
    var h = Math.floor(n / 3600), m = Math.floor((n % 3600) / 60), s2 = n % 60;
    function p2(x) { return x < 10 ? ('0' + x) : String(x); }
    return (h > 0 ? (h + ':' + p2(m)) : String(m)) + ':' + p2(s2);
}
function TD_infoMap(m, k, d) {
    try { if (m && m.get) { var v = m.get(k); if (v != null && String(v) !== '') return String(v); } } catch (e) {}
    try { if (m && m[k] != null && String(m[k]) !== '') return String(m[k]); } catch (e2) {}
    return d;
}

function TD_REQ(url){return String(java.ajax(String(url))||"");}
function TD_ITEMS(raw){var j=TD_dec(java,TD_txt(raw));return j&&Array.isArray(j.data)?j.data:[];}
function TD_WORKS(raw){var rows=TD_ITEMS(raw),out=[],site=TD_site(source);for(var i=0;i<rows.length;i++){var m=rows[i]||{},o={name:"",author:"KKAV",kind:"",intro:"",coverUrl:"",lastChapter:"",bookUrl:"",type:4};if(m.movieid!=null){var dur=TD_fmtDur(m.timesize)||String(m.formatted_timesize||"");o.name=String(m.Topic||"").trim();o.kind="🎬 视频"+(dur?" · "+dur:"");o.coverUrl=String(m.smallpic||"");o.lastChapter=String(m.UpdateTime||m.time1||"");o.bookUrl=site+"/pages/movie/detail?id="+m.movieid;o.type=4;}else if(m.picid!=null){var cnt=(String(m.picurl||"").match(/<img/gi)||[]).length;o.name=String(m.title||"").trim();o.kind="🖼 图集"+(cnt?" · "+cnt+"P":"");o.coverUrl=String(m.coverUrl||"");o.bookUrl=site+"/pages/image/detail?id="+m.picid;o.type=64;}else if(m.novelid!=null){o.name=String(m.title||"").trim();o.kind="📖 小说";o.bookUrl=site+"/pages/novel/detail?id="+m.novelid;o.type=8;}if(o.name&&o.bookUrl)out.push(o);}return out;}
function search(key,page){var site=TD_site(source),u=site+"/api/movie/list?page="+Math.max(1,Number(page||1))+"&pageSize=50&project=xs&keyword="+encodeURIComponent(String(key||""));return TD_WORKS(TD_REQ(u));}
function explore(url,page){var u=String(url||"").replace(/\{\{TD_site\(source\)\}\}/g,TD_site(source)).replace(/\{\{page\}\}/g,String(Math.max(1,Number(page||1))));return TD_WORKS(TD_REQ(u));}
function getBookInfo(book){var u=String(book.bookUrl||""),kind=TD_kind(u),id=TD_id(u);TD_setBookType(book,u);var d=TD_info(java,source,kind,id);if(!d)return null;var name=kind==="movie"?String(d.Topic||""):String(d.topic||d.title||"");var cover=TD_cover(d,kind),kindText="",intro="",last="";if(kind==="movie"){var dur=TD_fmtDur(d.timesize);kindText="🎬 视频"+(dur?" · "+dur:"")+(d.tagname?" · "+d.tagname:"");intro=[d.tagname,d.release_date,dur].filter(function(x){return x;}).join(" · ");last=String(d.UpdateTime||"");}else if(kind==="image"){var n=TD_picCount(d);kindText="🖼 图集"+(n?" · "+n+"P":"")+(d.Classname?" · "+d.Classname:"");intro=(d.Classname?d.Classname+" · ":"")+(n?n+" 张":"")+(d.Time1?" · "+d.Time1:"");last=n?n+"P":"";}else{kindText="📖 小说"+(d.Classname?" · "+d.Classname:"");var t=TD_text(d.Content1||"");intro=(d.Classname?d.Classname+" · ":"")+(t.length>120?t.substring(0,120)+"…":t);last=String(d.Time1||"");}return{name:name||book.name,author:"KKAV",coverUrl:cover||book.coverUrl,kind:kindText,intro:intro,lastChapterTitle:last,tocUrl:u,type:kind==="movie"?4:kind==="image"?64:8};}
function getChapters(book){var u=String(book.bookUrl||""),kind=TD_kind(u),id=TD_id(u),site=TD_site(source),d=TD_info(java,source,kind,id),out=[];TD_setBookType(book,u);if(!id)return[];var detail=site+"/pages/"+kind+"/detail?id="+id;if(kind==="movie"){var mp4=TD_firstUrl([d?d.h264mp4url2:"",d?d.h264mp4url:""]),hls=TD_firstUrl([d?d.h264m3u8url2:"",d?d.h264m3u8url:""]);if(mp4)out.push({title:"▶ 正片 · MP4直连",url:detail+"&tdl=mp4"});if(hls)out.push({title:"▶ 正片 · HLS流",url:detail+"&tdl=hls"});if(!out.length)out.push({title:"▶ 正片（地址待解析）",url:detail+"&tdl=auto"});}else if(kind==="image"){var imgs=TD_imgUrls(java,source,d),n=imgs.length||TD_picCount(d),pages=Math.max(1,Math.ceil(n/30));for(var p=1;p<=pages;p++)out.push({title:"🖼 "+((p-1)*30+1)+"-"+Math.min(p*30,n)+" / "+n+"P",url:detail+"&p="+p});}else out.push({title:"📖 全文",url:detail});return out;}
function getContent(chapter,book,nextChapterUrl){var u=String(chapter.url||book.bookUrl||""),kind=TD_kind(u),id=TD_id(u);if(!id)return"缺少作品ID";var d=TD_info(java,source,kind,id);if(!d)return"作品数据获取失败";if(kind==="movie"){var line=(u.match(/[?&]tdl=([a-zA-Z0-9]+)/)||[])[1]||"",mp4=TD_firstUrl([d.h264mp4url2,d.h264mp4url]),hls=TD_firstUrl([d.h264m3u8url2,d.h264m3u8url]);return line==="mp4"?mp4:line==="hls"?hls:(mp4||hls)||"暂无可用播放地址";}if(kind==="image"){var imgs=TD_imgUrls(java,source,d),p=parseInt((u.match(/[?&]p=(\d+)/)||[])[1]||"1",10),st=(p-1)*30,en=Math.min(p*30,imgs.length),out=[];for(var i=st;i<en;i++)out.push('<img src="'+TD_esc(imgs[i])+'">');return out.length?out.join("\n"):"本页暂无图片";}var txt=TD_text(d.Content1||"");return txt||"该作品暂无正文";}
