/**
 * rou视频纯 JavaScript 单文件书源
 * 迁移原 R66 线路、目录、请求与日志辅助库；保留视频/剧集搜索发现及播放 API 选择。
 * 原 JSON 文件保持不变。
 */
var config={bookSourceUrl:"https://rou66.net/",bookSourceName:"rou视频（纯JS）",bookSourceType:4,bookSourceGroup:"视频/纯JS",bookSourceComment:"由 rou视频.json 转换；保留 rou66 线路变量、目录和播放接口选择逻辑。",header:JSON.stringify({"User-Agent":"Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36"}),enabledCookieJar:true,enabledExplore:true,respondTime:180000,exploreUrl:[
 {title:"─── 剧集库 ───",type:"text",style:{layout_flexBasisPercent:1}},
 {title:"全部剧集",url:"https://rou66.net/series?page={{page}}"},
 {title:"AI短剧",url:"https://rou66.net/series?tag=AI%E7%9F%AD%E5%8A%87&page={{page}}"},
 {title:"现代",url:"https://rou66.net/series?tag=%E7%8F%BE%E4%BB%A3&page={{page}}"},
 {title:"都市",url:"https://rou66.net/series?tag=%E9%83%BD%E5%B8%82&page={{page}}"},
 {title:"─── 视频库 ───",type:"text",style:{layout_flexBasisPercent:1}},
 {title:"全部视频",url:"https://rou66.net/v?page={{page}}"},
 {title:"自拍流出",url:"https://rou66.net/t/%E8%87%AA%E6%8B%8D%E6%B5%81%E5%87%BA?page={{page}}"},
 {title:"国产AV",url:"https://rou66.net/t/%E5%9C%8B%E7%94%A2AV?page={{page}}"},
 {title:"探花",url:"https://rou66.net/t/%E6%8E%A2%E8%8A%B1?page={{page}}"},
 {title:"日本",url:"https://rou66.net/t/%E6%97%A5%E6%9C%AC?page={{page}}"}
]};

/* ==========================================================
   rou66 视频书源 jsLib
   二进制响应能力测试版
   保留原有线路管理及目录逻辑
   ========================================================== */


/* ==========================================================
   基础变量及安全日志
   ========================================================== */

function R66LOG(msg){
    try{
        if(typeof java.log==='function'){
            java.log(String(msg));
        }
    }catch(e){}
}

function R66G(k){
    var v='';
    try{
        v=String(java.get(k)||'');
        if(v&&v!=='null'&&v!=='undefined')return v;
    }catch(e){}
    try{
        v=String(source.get(k)||'');
        if(v&&v!=='null'&&v!=='undefined')return v;
    }catch(e){}
    return '';
}

function R66P(k,v){
    v=String(v);
    try{java.put(k,v)}catch(e){}
    try{source.put(k,v)}catch(e){}
    return v;
}

function R66T(m){
    try{java.toast(String(m))}catch(e){}
}

function R66L(m){
    try{java.longToast(String(m))}catch(e){R66T(m)}
}

function R66ROOT(){
    var d=R66G('rou66_base');
    if(!d)d='https://rou66.net';
    d=String(d).trim();
    if(d.indexOf('http')!==0)d='https://'+d;
    return d.replace(/\/+$/,'');
}

function R66NORMAL(s){
    s=String(s||'').trim();
    if(!s||s==='null'||s==='undefined')return '';
    s=s.replace(/^https?:\/\//i,'').replace(/\/.*$/,'').replace(/\/+$/,'');
    return s.toLowerCase();
}

function R66ABS(u){
    u=String(u||'').trim();
    if(!u)return '';
    var root=R66ROOT();

    if(/^https?:\/\//i.test(u)){
        var host='';
        var hm=u.match(/^https?:\/\/([^\/?#]+)/i);
        if(hm)host=R66NORMAL(hm[1]);

        var lines=R66LINES();
        var current=R66NORMAL(root);
        var known=(host&&host===current);

        for(var i=0;i<lines.length&&!known;i++){
            if(host===R66NORMAL(lines[i]))known=true;
        }

        return known?u.replace(/^https?:\/\/[^\/?#]+/i,root):u;
    }

    if(u.charAt(0)==='/')return root+u;
    return root+'/'+u;
}

function R66BODY(r){
    if(!r)return '';
    try{
        if(typeof r.body==='function')return String(r.body()||'');
    }catch(e){}
    try{
        if(r.body!==undefined)return String(r.body||'');
    }catch(e){}
    return String(r||'');
}


/* ==========================================================
   线路数据
   ========================================================== */

function R66LINES(){
    try{
        var a=JSON.parse(R66G('rou66_lines')||'[]');
        return Array.isArray(a)?a:[];
    }catch(e){
        return [];
    }
}

function R66SAVE(a){
    var out=[];
    var seen={};
    for(var i=0;i<a.length;i++){
        var d=R66NORMAL(a[i]);
        if(d&&/^[a-z0-9.-]+(?::\d+)?$/i.test(d)&&!seen[d]){
            seen[d]=1;
            out.push(d);
        }
    }
    R66P('rou66_lines',JSON.stringify(out));
    R66P('rou66_line_count',out.length);
    for(var j=0;j<out.length;j++){
        R66P('rou66_dom_'+(j+1),out[j]);
    }
    for(var k=out.length+1;k<=200;k++){
        try{java.put('rou66_dom_'+k,'')}catch(e){}
        try{source.put('rou66_dom_'+k,'')}catch(e){}
    }
    return out;
}

function R66GETURLS(item){
    var out=[];
    if(!item)return out;

    function add(v){
        if(typeof v==='string'){
            out.push(v);
        }else if(v&&typeof v==='object'){
            if(v.url)out.push(v.url);
            else if(v.href)out.push(v.href);
            else if(v.domain)out.push(v.domain);
        }
    }

    add(item.url);
    var a=item.urls;

    if(Array.isArray(a)){
        for(var i=0;i<a.length;i++)add(a[i]);
    }else if(a){
        if(typeof a==='string')add(a);
        else if(typeof a==='object'){
            for(var k in a)add(a[k]);
        }
    }
    return out;
}


/* ==========================================================
   目录函数：保持原样
   ========================================================== */

function R66CHAP(java,source,book,result,baseUrl){
    var html=String(result||'');
    var page=String(baseUrl||'');

    try{
        if(book&&book.bookUrl)page=String(book.bookUrl);
    }catch(e){}

    if(!page)return [];

    page=R66ABS(page);

    var id=page.match(/\/v\/([a-zA-Z0-9]+)/);

    if(id){
        var doc=org.jsoup.Jsoup.parse(html);
        var h=doc.selectFirst('h1');
        var title=h?h.text().trim():'';

        if(!title){
            var mt=doc.selectFirst('meta[property=og:title]');
            title=mt?mt.attr('content'):'';
        }

        if(!title)title='在线播放';

        return [{n:title,u:page}];
    }

    var doc2=org.jsoup.Jsoup.parse(html);
    var scope=doc2.selectFirst('main');
    if(!scope)scope=doc2;

    var links=scope.select("a[href*='/v/']");
    if(!links||links.size()===0){
        links=doc2.select("a[href*='/v/']");
    }

    var out=[];
    var seen={};

    for(var i=0;i<links.size();i++){
        var a=links.get(i);
        var href=String(a.attr('href')||'');

        if(!/\/v\/[a-zA-Z0-9]+/.test(href))continue;

        var u=R66ABS(href);
        if(seen[u])continue;
        seen[u]=1;

        var name=String(a.text()||'').trim();

        if(!name){
            var h2=a.selectFirst('h1,h2,h3,h4');
            name=h2?h2.text().trim():'';
        }

        if(!name){
            var img=a.selectFirst('img[alt]');
            name=img?String(img.attr('alt')||'').trim():'';
        }

        if(!name)name='第'+(out.length+1)+'集';

        out.push({n:name,u:u});
    }

    return out;
}


/* ==========================================================
   登录及线路管理
   ========================================================== */

function R66NOOP(){
    R66T('提示行无需点击');
}

function R66FETCH(jv,form){
    R66T('🧭 正在获取 rou66 最新线路…');

    var pub='';
    try{
        if(form){
            pub=String(form['🌐 X99发布页地址']||form.pub||'').trim();
        }
    }catch(e){}

    if(!pub)pub=R66G('rou66_pub');
    if(!pub)pub='https://x99dh.github.io/';
    if(pub.indexOf('http')!==0)pub='https://'+pub;
    pub=pub.replace(/\/+$/,'');

    R66P('rou66_pub',pub);

    var navs=[
        pub,
        'https://x99dh.github.io',
        'https://x99dh.pages.dev'
    ];

    var data=null;

    for(var n=0;n<navs.length;n++){
        try{
            var r=java.connect(
                navs[n],
                JSON.stringify({
                    'User-Agent':'Mozilla/5.0',
                    'Accept-Language':'zh-CN,zh;q=0.9'
                }),
                15000
            );

            var html=R66BODY(r);

            if(!html||html.length<100){
                html=String(java.ajax(navs[n])||'');
            }

            var m=html.match(/encodedData\s*=\s*(['"])([^'"]+)\1/);
            if(!m)continue;

            var decoded=String(java.base64Decode(m[2])||'');

            try{
                decoded=decodeURIComponent(decoded);
            }catch(e){}

            data=JSON.parse(decoded);

            R66LOG('[rou66] 发布页读取成功：'+navs[n]);
            break;

        }catch(e){
            R66LOG('[rou66发布页异常] '+navs[n]+'：'+e);
        }
    }

    if(!data){
        R66L('❌ 发布页读取失败');
        return false;
    }

    var arr=data;

    if(!Array.isArray(arr)){
        if(data.data&&Array.isArray(data.data))arr=data.data;
        else if(data.sites&&Array.isArray(data.sites))arr=data.sites;
        else if(data.list&&Array.isArray(data.list))arr=data.list;
        else{
            R66L('❌ 发布页数据格式不正确');
            return false;
        }
    }

    R66LOG('[rou66] 发布页项目数量：'+arr.length);

    var target=null;

    for(var i=0;i<arr.length;i++){
        var item=arr[i];
        if(!item||typeof item!=='object')continue;

        if(String(item.name||'').trim()==='肉视频'){
            target=item;
            break;
        }
    }

    if(!target){
        R66L('❌ 没找到肉视频项目');
        return false;
    }

    var lines=[];

    function addLine(value){
        if(typeof value!=='string')return;

        var m=value.match(/^https?:\/\/[^\/?#\s"'<>]+/i);
        if(!m)return;

        var domain=R66NORMAL(m[0]);

        if(domain&&lines.indexOf(domain)<0){
            lines.push(domain);
        }
    }

    addLine(target.url);

    if(Array.isArray(target.urls)){
        for(var j=0;j<target.urls.length;j++){
            var line=target.urls[j];

            if(line&&typeof line==='object'){
                addLine(line.url);
            }else{
                addLine(line);
            }
        }
    }

    if(!lines.length){
        R66L('❌ 肉视频项目没有有效线路');
        return false;
    }

    lines=R66SAVE(lines);

    R66P('rou66_page','0');
    R66P('rou66_base','https://'+lines[0]);

    R66LOG('[rou66] 获取线路数量：'+lines.length);
    R66LOG('[rou66] 线路列表：'+JSON.stringify(lines));

    R66T('✅ 成功获取 '+lines.length+' 条线路');

    try{
        java.reLoginView(false);
    }catch(e){
        try{
            java.reLoginView();
        }catch(e2){
            R66LOG('[rou66] 登录界面刷新失败：'+e2);
        }
    }

    return true;
}

function R66SPEED(jv){
    var lines=R66LINES();

    if(!lines.length){
        R66L('请先获取线路');
        return;
    }

    R66T('⚡ 正在测速 '+lines.length+' 条线路');

    var ms=[];
    var ok=0;

    for(var i=0;i<lines.length;i++){
        var d=R66NORMAL(lines[i]);
        var elapsed=999999;
        var valid=false;
        var body='';

        if(!d){
            ms.push(999999);
            R66P('rou66_sp'+(i+1),'域名无效');
            continue;
        }

        var start=(new Date()).getTime();

        try{
            var r=java.ajax('https://'+d+'/enter');
            elapsed=(new Date()).getTime()-start;

            if(elapsed<1)elapsed=1;

            body=R66BODY(r);

            if(body.length>500&&
               !/service unavailable|bad gateway|gateway timeout|access denied|cloudflare challenge|attention required|just a moment/i.test(body)){
                valid=true;
            }

        }catch(e){
            elapsed=(new Date()).getTime()-start;
        }

        if(valid){
            ms.push(elapsed);
            ok++;
            R66P('rou66_sp'+(i+1),elapsed+'ms');
        }else{
            ms.push(999999);
            R66P('rou66_sp'+(i+1),'不可用');
        }

        R66LOG(
            '[rou66测速] '+d+' '+
            (valid?elapsed+'ms':'失败')+
            ' body='+body.length
        );
    }

    if(!ok){
        R66L('❌ 没有检测到可用线路');
        try{java.reLoginView(false)}catch(e){}
        return;
    }

    var best=-1;

    for(var k=0;k<ms.length;k++){
        if(ms[k]<999999&&(best<0||ms[k]<ms[best])){
            best=k;
        }
    }

    if(best>=0){
        R66P('rou66_base','https://'+R66NORMAL(lines[best]));
        R66L(
            '⚡ 最快线路：'+R66NORMAL(lines[best])+
            '，'+ms[best]+'ms，已切换'
        );
    }

    try{
        java.reLoginView(false);
        java.refreshExplore();
    }catch(e){}
}

function R66LINEBTN(i){
    var lines=R66LINES();
    var d=R66NORMAL(R66G('rou66_dom_'+i)||lines[i-1]||'');
    var cur=R66NORMAL(R66ROOT());
    var sp=R66G('rou66_sp'+i);

    return (d&&d===cur?'✅ ':'🔘 ')+
        '使用线路'+i+' '+d+
        (sp?' · '+sp:'');
}

function R66SETLINE(i,form){
    i=parseInt(i,10);

    var lines=R66LINES();

    if(isNaN(i)||i<1||i>lines.length){
        R66T('❌ 线路不存在');
        return;
    }

    var key='📌 线路'+i+' 域名';
    var d='';

    try{
        if(form&&form[key]!==undefined){
            d=String(form[key]).trim();
        }
    }catch(e){}

    if(!d)d=R66G('rou66_dom_'+i)||lines[i-1];

    d=R66NORMAL(d);

    if(!d||d.indexOf('.')<0){
        R66T('❌ 域名格式不正确');
        return;
    }

    lines[i-1]=d;
    R66SAVE(lines);

    R66P('rou66_base','https://'+d);

    R66T('✅ 已切换到线路'+i+'：'+d);

    try{
        java.reLoginView(false);
        java.refreshExplore();
    }catch(e){}
}

function R66PAGE(){
    var a=R66LINES();
    var p=parseInt(R66G('rou66_page')||'0',10);

    if(isNaN(p)||p<0)p=0;

    var max=Math.max(1,Math.ceil(a.length/12));

    if(p>=max)p=max-1;

    return '📄 第 '+(p+1)+'/'+max+' 页，共 '+a.length+' 条线路';
}

function R66NEXTPAGE(){
    var a=R66LINES();
    var max=Math.max(1,Math.ceil(a.length/12));
    var p=parseInt(R66G('rou66_page')||'0',10);

    if(isNaN(p)||p<0)p=0;

    R66P('rou66_page',(p+1)%max);

    try{java.reLoginView(false)}catch(e){}
}

function R66PREVPAGE(){
    var a=R66LINES();
    var max=Math.max(1,Math.ceil(a.length/12));
    var p=parseInt(R66G('rou66_page')||'0',10);

    if(isNaN(p)||p<0)p=0;

    p--;

    if(p<0)p=max-1;

    R66P('rou66_page',p);

    try{java.reLoginView(false)}catch(e){}
}

function R66OPEN(){
    try{
        java.openUrl(R66ROOT()+'/enter');
    }catch(e){}
}

function R66PREUPDATE(){
    var cur=R66ROOT();

    try{
        var old=String(book.bookUrl||'');

        if(old){
            book.bookUrl=old.replace(/^https?:\/\/[^\/]+/i,cur);
        }

        var t=String(book.tocUrl||'');

        if(t){
            book.tocUrl=t.replace(/^https?:\/\/[^\/]+/i,cur);
        }

        try{
            java.toast('已更新书籍线路：'+cur.replace(/^https?:\/\//i,''));
        }catch(e){}

        try{
            java.refreshTocUrl();
        }catch(e){}

    }catch(e){
        R66LOG('[rou66线路更新] '+e);
    }
}
function R66REQ(url){try{return R66BODY(java.connect(String(url),JSON.stringify({"User-Agent":"Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36"}),20000));}catch(e){return String(java.ajax(String(url))||"");}}
function R66LIST(html,url){var d=org.jsoup.Jsoup.parse(String(html||""),url),nodes=d.select("a.group.block[href^='/v/'],a.group.block[href^='/s/']"),out=[],seen={};for(var i=0;i<nodes.size();i++){var a=nodes.get(i),href=String(a.attr("href")||""),link=R66ABS(href);if(!link||seen[link])continue;seen[link]=1;var name=String(a.select("h3").text()||"").trim();if(!name){var img=a.selectFirst("img[alt]");name=img?String(img.attr("alt")||"").trim():"";}if(!name)continue;var im=a.selectFirst("img[alt]:not([alt='']),img:not([class*='blur'])"),cover=im?(im.attr("src")||im.attr("data-src")):"";var author=String(a.select("div.flex.items-center.gap-2 span:first-child").text()||"").trim();out.push({name:name,author:author,bookUrl:link,coverUrl:R66ABS(cover),intro:"",kind:"",type:4});}return out;}
function search(key,page){var u=R66ROOT()+"/search?q="+encodeURIComponent(String(key||""))+"&page="+Math.max(1,Number(page||1));return R66LIST(R66REQ(u),u);}
function explore(url,page){var u=String(url||R66ROOT()+"/").replace(/\{\{page\}\}/g,String(Math.max(1,Number(page||1))));return R66LIST(R66REQ(u),u);}
function getBookInfo(book){var u=R66ABS(book.bookUrl||""),h=R66REQ(u),d=org.jsoup.Jsoup.parse(h,u),name=String(d.select("h1").text()||d.select("meta[property=og:title]").attr("content")||book.name||""),cover=String(d.select("meta[property=og:image]").attr("content")||"");return{name:name,author:book.author||"",coverUrl:R66ABS(cover)||book.coverUrl,intro:String(d.select("meta[name=description]").attr("content")||""),tocUrl:u,type:4};}
function getChapters(book){var u=R66ABS(book.bookUrl||""),h=R66REQ(u),rows=R66CHAP(java,source,book,h,u),out=[];for(var i=0;i<rows.length;i++)out.push({title:rows[i].n,url:rows[i].u});return out;}
function getContent(chapter,book,nextChapterUrl){var page=R66ABS(chapter.url||book.bookUrl||""),m=page.match(/\/v\/([a-zA-Z0-9]+)/),id=m?m[1]:"";if(!id)return"无法获取视频ID";var root=page.replace(/\/v\/[a-zA-Z0-9]+.*$/,"").replace(/\/+$/,""),api=root+"/private-test/"+id+"/play";try{var raw=java.ajax(api),txt=R66BODY(raw),data=JSON.parse(txt),list=data.playlist||[],selected=null;for(var i=0;i<list.length;i++){var x=list[i];if(x&&x.url&&x.playMode==="fetchm3u8"&&x.native===true){selected=x;break;}}if(!selected)for(var j=0;j<list.length;j++){var y=list[j];if(y&&y.url&&y.playMode==="fetchm3u8"){selected=y;break;}}if(!selected)for(var k=0;k<list.length;k++){var z=list[k];if(z&&z.url&&(z.native===true||z.urlType==="m3u8")){selected=z;break;}}if(!selected)return"没有找到有效播放地址";var play=String(selected.url);if(/\/api\/hls\//i.test(play)&&!/\.m3u8(?:[?#]|$)/i.test(play))play+="?.m3u8";return play;}catch(e){R66LOG("[rou66播放异常] "+e);return"播放地址解析失败："+e;}}
