/**
 * Pornhub 纯 JavaScript 单文件书源
 * 已迁移动态线路、搜索、发现、详情、目录和多清晰度播放；演员目录已接入 legado.profile v1 独立人物模型。
 * 演员与频道列表、人物资料和人物作品统一使用 legado.profile v1；频道作为人物实体呈现；演员/频道目录单次最多聚合 10 页；热门分类从 /categories 页面侧边菜单解析；搜索收藏和完整发现页交互仍待后续迁移。
 * 原 Pornhub.json 保留不动；本文件初始禁用，避免误替换正式源。
 */
var config = {
  "bookSourceUrl": "https://cn.pornhub365.com/",
  "bookSourceName": "Pornhub（纯JS迁移测试）",
  "bookSourceType": 4,
  "bookSourceGroup": "视频/纯JS",
  "bookSourceComment": "由 Pornhub.json 迁移。已迁移动态线路、搜索、发现、详情、目录、多清晰度 HLS 播放及原线路管理面板；演员列表、人物资料和人物作品使用 legado.profile v1 独立人物接口；/categories 页面可解析侧边菜单热门分类。演员/频道目录单次最多聚合 10 页；搜索收藏等交互尚未迁移，因此保持禁用，不替代原 JSON 源。",
  "header": "@js:\nvar raw='';\ntry{raw=String(java.get('ph_base')||source.get('ph_base')||'').trim();}catch(e){}\nif(raw && raw.indexOf('http://')!==0 && raw.indexOf('https://')!==0)raw='https://'+raw;\nvar m=raw.match(/^(https?:\\/\\/[^\\/]+)/i);\nvar b=m?m[1]:'';\nJSON.stringify({'User-Agent':'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36','Accept':'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8','Accept-Language':'zh-CN,zh;q=0.9,en;q=0.8','Referer':b?String(b+'/').toString():''});",
  "enabled": false,
  "enabledCookieJar": true,
  "enabledExplore": true,
  "respondTime": 180000,
  "customButton": false,
  "eventListener": false,
  "jsLib": "\n/* =====================================================\n * Pornhub 动态线路核心\n * 线路来源：phLines / ph_lines\n * 当前线路：ph_base\n * 不使用任何固定旧线路\n * ===================================================== */\n\n/* 安全读取持久化变量 */\nfunction PH_getStore(key){\n    var v = '';\n    try{\n        if(typeof java !== 'undefined' && java && typeof java.get === 'function'){\n            v = java.get(key);\n        }\n    }catch(e){}\n    if(v === null || typeof v === 'undefined' || String(v) === ''){\n        try{\n            if(typeof source !== 'undefined' && source && typeof source.get === 'function'){\n                v = source.get(key);\n            }\n        }catch(e){}\n    }\n    return v;\n}\n\n/* 解析动态线路池 */\nfunction PH_dynamicLines(){\n    var raw = null;\n    var arr = [];\n    var i;\n\n    try{\n        if(typeof phLines !== 'undefined' && phLines){\n            raw = phLines;\n        }\n    }catch(e){}\n\n    if(!raw){\n        try{\n            if(typeof ph_lines !== 'undefined' && ph_lines){\n                raw = ph_lines;\n            }\n        }catch(e){}\n    }\n\n    if(!raw) raw = PH_getStore('phLines');\n    if(!raw) raw = PH_getStore('ph_lines');\n\n    if(!raw) return arr;\n\n    /* JSON 字符串 */\n    if(typeof raw === 'string'){\n        var s = String(raw).trim();\n        if(!s) return arr;\n\n        try{\n            raw = JSON.parse(s);\n        }catch(e){\n            raw = s.split(/[\\r\\n,;，；]+/);\n        }\n    }\n\n    /* 对象包装 */\n    if(raw && !Array.isArray(raw) && typeof raw === 'object'){\n        try{\n            raw = raw.urls || raw.lines || raw.data ||\n                  raw.list || raw.items || [];\n        }catch(e){\n            raw = [];\n        }\n    }\n\n    /* Java List / JS Array */\n    try{\n        for(i = 0; i < raw.length; i++){\n            var item = raw[i];\n            var u = '';\n\n            if(typeof item === 'string'){\n                u = item;\n            }else if(item){\n                u = item.url || item.domain || item.host ||\n                    item.baseUrl || item.base || '';\n            }\n\n            u = String(u || '').trim();\n            if(!u) continue;\n\n            if(!/^https?:\\/\\//i.test(u)){\n                u = 'https://' + u;\n            }\n\n            var m = u.match(/^(https?:\\/\\/[^\\/?#]+)/i);\n            if(!m) continue;\n\n            u = m[1].replace(/\\/+$/,'');\n            var exists = false;\n\n            for(var j = 0; j < arr.length; j++){\n                if(arr[j].toLowerCase() === u.toLowerCase()){\n                    exists = true;\n                    break;\n                }\n            }\n\n            if(!exists) arr.push(u);\n        }\n    }catch(e){}\n\n    return arr;\n}\n\n/* 统一当前线路 */\nfunction phBase(){\n    var b = '';\n\n    try{\n        b = String(PH_getStore('ph_base') || '').trim();\n    }catch(e){}\n\n    if(b){\n        if(!/^https?:\\/\\//i.test(b)) b = 'https://' + b;\n        var m = b.match(/^(https?:\\/\\/[^\\/?#]+)/i);\n        if(m) return m[1].replace(/\\/+$/,'');\n    }\n\n    var lines = PH_dynamicLines();\n    if(lines.length > 0) return lines[0];\n\n    /* 不再回退到旧的硬编码线路 */\n    return '';\n}\n\n/* 判断域名是否属于动态线路池 */\nfunction PH_isDynamicHost(host){\n    host = String(host || '').toLowerCase().replace(/:\\d+$/,'');\n    if(!host) return false;\n\n    var lines = PH_dynamicLines();\n\n    for(var i = 0; i < lines.length; i++){\n        var m = String(lines[i]).match(/^https?:\\/\\/([^\\/?#]+)/i);\n        if(!m) continue;\n\n        var h = String(m[1]).toLowerCase().replace(/:\\d+$/,'');\n        if(h === host) return true;\n    }\n\n    return false;\n}\n\n/* URL 修正：仅映射动态线路池内的域名 */\nfunction phAbsUrl(u){\n    u = String(u || '').trim();\n    if(!u) return '';\n\n    var root = phBase();\n\n    if(/^https?:\\/\\//i.test(u)){\n        var m = u.match(/^(https?:\\/\\/)([^\\/?#]+)([\\s\\S]*)$/i);\n        if(!m) return u;\n\n        var host = String(m[2]).toLowerCase().replace(/:\\d+$/,'');\n\n        if(PH_isDynamicHost(host) && root){\n            return root + (m[3] || '');\n        }\n\n        /* 外部 CDN、图片和其他外链保持原样 */\n        return u;\n    }\n\n    if(/^\\/\\//.test(u)){\n        return 'https:' + u;\n    }\n\n    if(!root) return u;\n\n    if(u.charAt(0) !== '/') u = '/' + u;\n    return root + u;\n}\n\n/* Cloudflare / 访问验证页识别 */\n\n/* =====================================================\n * Pornhub 页面验证分类\n * 访问确认页与 Cloudflare 挑战页分开识别\n * ===================================================== */\n\n/* 识别 Pornhub 自身的访问确认页 */\nfunction PH_isEnterPage(html){\n    var s=String(html||'');\n\n    if(!s)return false;\n\n    return (\n        /请点击.{0,12}继续.{0,12}访问/i.test(s) ||\n        /Please click.{0,30}Continue/i.test(s) ||\n        /bookmark the site or visit.{0,30}\\/enter/i.test(s) ||\n        /[\"']\\/enter[\"']/i.test(s) ||\n        /继续访问[\\s\\S]{0,300}Continue/i.test(s)\n    );\n}\n\n/* Pornhub KEY 验证页：需要浏览器执行 JavaScript 设置会话 Cookie */\nfunction PH_isKeyChallenge(html){\n    var s=String(html||'');\n    if(!s)return false;\n    return (\n        /leastFactor\\s*\\(/i.test(s) ||\n        /document\\.cookie\\s*=\\s*[\"']KEY=/i.test(s) ||\n        /(?:^|[;\\s])KEY=|KEY\\s*\\+/i.test(s) && /Loading\\.\\.\\.|document\\.location\\.reload/i.test(s)\n    );\n}\n\n/* 只识别 Cloudflare 挑战页面 */\nfunction PH_isCloudflare(html){\n    var s=String(html||'');\n\n    if(!s)return false;\n\n    /* KEY 验证有独立识别函数，不能误归类为 Cloudflare */\n    return (\n        /cf-chl-|challenge-platform/i.test(s) ||\n        /Just a moment/i.test(s) ||\n        /Checking your browser/i.test(s) ||\n        /Enable JavaScript and cookies/i.test(s) ||\n        /__cf_chl_tk|cf_clearance/i.test(s)\n    );\n}\n\n/* 站点维护页不是验证页，单独分类 */\nfunction PH_isMaintenance(html){return /站点维护中|请访问其他站点或者线路/i.test(String(html||''));}\n\n/* 统一返回验证类型，便于日志和用户提示 */\nfunction PH_challengeType(html){\n    var s=String(html||'');\n    if(!s)return 'empty';\n    if(PH_isMaintenance(s))return 'Maintenance';\n    if(PH_isKeyChallenge(s))return 'KEY';\n    if(PH_isCloudflare(s))return 'Cloudflare';\n    if(/x-index-auth/i.test(s))return '站内访问验证';\n    if(PH_isEnterPage(s))return '站内继续访问页';\n    return '';\n}\n\nfunction PH_isChallenge(html){\n    var s=String(html||'');\n    if(!s)return true;\n    var type=PH_challengeType(s);\n    return !!type && type !== '站内继续访问页' && type !== 'Maintenance';\n}\n\nfunction phDecode(s){\n    return String(s||'')\n        .replace(/&nbsp;|&#160;/gi,' ')\n        .replace(/&amp;/gi,'&')\n        .replace(/&quot;/gi,'\"')\n        .replace(/&#39;|&apos;/gi,\"'\")\n        .replace(/&lt;/gi,String.fromCharCode(60))\n        .replace(/&gt;/gi,String.fromCharCode(62))\n        .replace(/&#(\\d+);/g,function(a,n){\n            return String.fromCharCode(parseInt(n,10));\n        })\n        .replace(/&#x([0-9a-f]+);/gi,function(a,n){\n            return String.fromCharCode(parseInt(n,16));\n        });\n}\n\nfunction phText(s){\n    return phDecode(\n        String(s||'')\n        .replace(/<script\\b[^>]*>[\\s\\S]*?<\\/script>/gi,'')\n        .replace(/<style\\b[^>]*>[\\s\\S]*?<\\/style>/gi,'')\n        .replace(/<!--[\\s\\S]*?-->/g,'')\n        .replace(/<br\\s*\\/?>/gi,' ')\n        .replace(/<[^>]*>/g,' ')\n    ).replace(/[\\r\\n\\t]+/g,' ').replace(/\\s+/g,' ').trim();\n}\n\nfunction phEsc(s){\n    return String(s==null?'':s)\n        .replace(/&/g,'&amp;')\n        .replace(/\"/g,'&quot;')\n        .replace(/</g,'&lt;')\n        .replace(/>/g,'&gt;')\n        .replace(/'/g,'&#39;');\n}\n\nfunction phAttr(tag,key){\n    var re=new RegExp(\n        '(?:^|\\\\s)'+key+'\\\\s*=\\\\s*(?:\"([^\"]*)\"|\\'([^\\']*)\\'|([^\\\\s>]+))',\n        'i'\n    );\n    var m=String(tag||'').match(re);\n    return m?phDecode(m[1]||m[2]||m[3]||''):'';\n}\n\nfunction phHasClass(tag,cls){\n    var c=phAttr(tag,'class');\n    return new RegExp('(^|\\\\s)'+cls+'(\\\\s|$)','i').test(c);\n}\n\nfunction phBlocks(html,tag,cls){\n    html=String(html||'');\n    var out=[];\n    var re=new RegExp('<'+tag+'\\\\b[^>]*>','ig');\n    var m;\n\n    while((m=re.exec(html))!==null){\n        if(!phHasClass(m[0],cls))continue;\n\n        var start=m.index;\n        var token=new RegExp('<\\\\/?'+tag+'\\\\b[^>]*>','ig');\n        token.lastIndex=re.lastIndex;\n\n        var depth=1,x,end=-1;\n\n        while((x=token.exec(html))!==null){\n            if(/^<\\//.test(x[0]))depth--;\n            else if(!/\\/>$/.test(x[0]))depth++;\n\n            if(depth===0){\n                end=token.lastIndex;\n                break;\n            }\n        }\n\n        if(end>start){\n            out.push(html.substring(start,end));\n            re.lastIndex=end;\n        }\n    }\n\n    return out;\n}\n\nfunction phAnchor(block,pattern){\n    var re=/<a\\b[^>]*>/ig,m;\n\n    while((m=re.exec(String(block||'')))!==null){\n        var h=phAttr(m[0],'href');\n\n        if(h&&(!pattern||pattern.test(h))){\n            return {\n                tag:m[0],\n                href:h,\n                title:phAttr(m[0],'title'),\n                pos:m.index\n            };\n        }\n    }\n\n    return null;\n}\n\n/* ==========================================================\n   图片封面提取\n   ========================================================== */\n\nfunction phImage(block){\n    var h=String(block||'');\n    var imgs=[];\n    var re=/<img\\b[^>]*>/ig;\n    var m;\n\n    while((m=re.exec(h))!==null){\n        imgs.push(m[0]);\n    }\n\n    function validImage(url){\n        url=String(url||'').trim();\n\n        if(!url)return false;\n        if(/^data:image\\//i.test(url))return false;\n        if(/^javascript:/i.test(url))return false;\n        if(/^about:/i.test(url))return false;\n        if(/^blob:/i.test(url))return false;\n\n        return true;\n    }\n\n    function getImage(tag,keys){\n        for(var k=0;k<keys.length;k++){\n            var value=phAttr(tag,keys[k]);\n\n            if(validImage(value)){\n                return phAbsUrl(value);\n            }\n        }\n\n        return '';\n    }\n\n    var videoThumb=null;\n    var pornstarThumb=null;\n    var firstImg=null;\n\n    for(var i=0;i<imgs.length;i++){\n        var tag=imgs[i];\n\n        if(!firstImg)firstImg=tag;\n\n        if(!videoThumb&&phHasClass(tag,'videoThumb')){\n            videoThumb=tag;\n        }\n\n        if(!pornstarThumb&&phHasClass(tag,'pornstarThumb')){\n            pornstarThumb=tag;\n        }\n    }\n\n    if(videoThumb){\n        var videoCover=getImage(videoThumb,[\n            'src',\n            'data-path',\n            'data-src',\n            'data-lazy-src',\n            'data-original',\n            'data-mediumthumb',\n            'data-thumb_url',\n            'data-thumb_url_small',\n            'data-thumb'\n        ]);\n\n        if(videoCover)return videoCover;\n    }\n\n    var linkRe=/<a\\b[^>]*>/ig;\n    var linkMatch;\n\n    while((linkMatch=linkRe.exec(h))!==null){\n        var linkTag=linkMatch[0];\n\n        if(!phHasClass(linkTag,'imageLink'))continue;\n\n        var poster=phAttr(linkTag,'data-poster');\n\n        if(validImage(poster)){\n            return phAbsUrl(poster);\n        }\n\n        poster=phAttr(linkTag,'data-src');\n\n        if(validImage(poster)){\n            return phAbsUrl(poster);\n        }\n    }\n\n    if(pornstarThumb){\n        var pornstarCover=getImage(pornstarThumb,[\n            'data-thumb_url',\n            'data-src',\n            'src',\n            'data-path',\n            'data-original',\n            'data-lazy-src'\n        ]);\n\n        if(pornstarCover)return pornstarCover;\n    }\n\n    if(firstImg){\n        var oldCover=getImage(firstImg,[\n            'data-mediumthumb',\n            'data-thumb_url',\n            'data-thumb_url_small',\n            'data-path',\n            'data-lazy-src',\n            'data-original',\n            'data-src',\n            'data-thumb',\n            'src'\n        ]);\n\n        if(oldCover)return oldCover;\n    }\n\n    return '';\n}\n\nfunction phClassHtml(block,cls){\n    var re=/<([a-z0-9]+)\\b[^>]*>/ig,m;\n\n    while((m=re.exec(String(block||'')))!==null){\n        if(!phHasClass(m[0],cls))continue;\n\n        var tag=m[1];\n        var start=m.index;\n        var tok=new RegExp('<\\\\/?'+tag+'\\\\b[^>]*>','ig');\n        tok.lastIndex=re.lastIndex;\n\n        var d=1,x;\n\n        while((x=tok.exec(block))!==null){\n            if(/^<\\//.test(x[0]))d--;\n            else if(!/\\/>$/.test(x[0]))d++;\n\n            if(d===0){\n                return block.substring(start,tok.lastIndex);\n            }\n        }\n    }\n\n    return '';\n}\n\nfunction phClassText(block,cls){\n    return phText(phClassHtml(block,cls));\n}\n\nfunction phFirstClassText(block,cls){\n    var x=phClassHtml(block,cls);\n    return x?phText(x):'';\n}\n\n/* ==========================================================\n   新版视频列表\n   ========================================================== */\n\nfunction phMobileVideoItems(html){\n    var blocks=phBlocks(html,'div','videoWrapper');\n    var out=[],seen={};\n\n    for(var i=0;i<blocks.length;i++){\n        var b=blocks[i];\n\n        if(!/js-video-element/i.test(b))continue;\n\n        var a=phAnchor(b,/view_video\\.php\\?viewkey=/i);\n        if(!a)continue;\n\n        var url=phAbsUrl(a.href);\n        if(!url||seen[url])continue;\n\n        var title='';\n        var titleAnchor=/<a\\b[^>]*class=[\"'][^\"']*thumbnailTitle[^\"']*[\"'][^>]*>[\\s\\S]*?<\\/a>/i.exec(b);\n\n        if(titleAnchor)title=phText(titleAnchor[0]);\n        if(!title)title=phFirstClassText(b,'vidTitleWrapper');\n        if(!title)title=phFirstClassText(b,'title');\n        if(!title)title=a.title;\n\n        if(!title){\n            var im=b.match(/<img\\b[^>]*>/i);\n            if(im)title=phAttr(im[0],'alt');\n        }\n\n        title=phText(title);\n        if(!title)continue;\n\n        seen[url]=1;\n\n        var duration=phClassText(b,'time');\n\n        if(!duration){\n            duration=phClassText(b,'duration');\n        }\n\n        var views=phClassText(b,'videoViews');\n\n        if(!views){\n            views=phClassText(b,'views');\n        }\n\n        var author=phClassText(b,'uploaderLink');\n\n        if(!author){\n            author=phClassText(b,'performerNameInfo');\n        }\n\n        var intro=[author,duration,views]\n            .filter(function(x){return !!x;})\n            .join(' · ');\n\n        var cover=phImage(b);\n\n        if(!cover){\n            java.log('[PH封面] 新版视频卡片没有提取到封面：'+url);\n        }\n\n        out.push({\n            name:title,\n            url:url,\n            cover:cover,\n            intro:intro\n        });\n    }\n\n    return out;\n}\n\nfunction phVideoItems(html){\n    html=String(html||'');\n\n    var all=phMobileVideoItems(html);\n    var out=[],seen={};\n\n    for(var i=0;i<all.length;i++){\n        var x=all[i];\n\n        if(!x.url||seen[x.url])continue;\n\n        seen[x.url]=1;\n        out.push(x);\n    }\n\n    return out;\n}\n\n/* ==========================================================\n   新版演员列表\n   ========================================================== */\n\nfunction phMobileModelItems(html){\n    var blocks=phBlocks(html,'div','pornstarWrap');\n    var out=[],seen={};\n\n    for(var i=0;i<blocks.length;i++){\n        var b=blocks[i];\n\n        if(!/performerCard/i.test(b))continue;\n\n        var a=phAnchor(b,/\\/(?:model|pornstar)\\//i);\n        if(!a)continue;\n\n        var url=phAbsUrl(a.href);\n        if(!url||seen[url])continue;\n\n        var name=phClassText(b,'performerNameInfo');\n\n        if(!name)name=phClassText(b,'performerCardName');\n        if(!name)name=phText(a.title);\n\n        name=phText(name);\n        if(!name)continue;\n\n        var img='';\n        var im=b.match(/<img\\b[^>]*class=[\"'][^\"']*pornstarThumb[^\"']*[\"'][^>]*>/i);\n\n        if(im){\n            img=phAttr(im[0],'data-thumb_url')||\n                phAttr(im[0],'data-src')||\n                phAttr(im[0],'src');\n        }\n\n        if(!img)img=phImage(b);\n\n        var intro=phClassText(b,'performerVideosViewsCount');\n\n        seen[url]=1;\n\n        out.push({\n            name:name,\n            url:url,\n            cover:phAbsUrl(img),\n            intro:intro\n        });\n    }\n\n    return out;\n}\n\n/* ==========================================================\n   旧版演员列表\n   ========================================================== */\n\nfunction phOldModelItems(html){\n    var blocks=phBlocks(html,'div','wrap');\n    var out=[],seen={};\n\n    for(var i=0;i<blocks.length;i++){\n        var b=blocks[i];\n\n        if(!/performerCardName|modelName/i.test(b))continue;\n\n        var a=phAnchor(b,/\\/(?:model|pornstar)\\//i);\n        if(!a)continue;\n\n        var url=phAbsUrl(a.href);\n        if(!url||seen[url])continue;\n\n        var name=phClassText(b,'modelName')||\n            phClassText(b,'performerCardName');\n\n        if(!name)name=phText(a.title);\n\n        name=phText(name);\n        if(!name)continue;\n\n        seen[url]=1;\n\n        var intro=[\n            phClassText(b,'videosNumber'),\n            phClassText(b,'viewsNumber')\n        ].filter(function(x){return !!x;}).join(' · ');\n\n        out.push({\n            name:name,\n            url:url,\n            cover:phAbsUrl(phImage(b)),\n            intro:intro\n        });\n    }\n\n    return out;\n}\n\nfunction phModelItems(html){\n    html=String(html||'');\n\n    var all=phMobileModelItems(html).concat(phOldModelItems(html));\n    var out=[],seen={};\n\n    for(var i=0;i<all.length;i++){\n        var x=all[i];\n\n        if(!x.url||seen[x.url])continue;\n\n        seen[x.url]=1;\n        out.push(x);\n    }\n\n    return out;\n}\n\n/* ==========================================================\n   频道列表解析\n   ========================================================== */\n\nfunction phChannelItems(html){\n    var blocks=phBlocks(html,'div','channelsListWrapper');\n    var out=[],seen={};\n\n    for(var i=0;i<blocks.length;i++){\n        var b=blocks[i];\n        var a=phAnchor(b,/\\/channels\\/[^\\/?#]+/i);\n\n        if(!a)continue;\n\n        var url=phAbsUrl(a.href).replace(/\\/+$/,'');\n        if(!url||seen[url])continue;\n\n        var name=phClassText(b,'channelNameWrapper');\n\n        if(!name)name=phClassText(b,'usernameLink');\n        if(!name)name=phAttr(a.tag,'title');\n\n        if(!name){\n            var im=b.match(/<img\\b[^>]*>/i);\n            if(im)name=phAttr(im[0],'alt');\n        }\n\n        name=phText(name);\n        if(!name)continue;\n\n        var info=phBlocks(b,'li','info');\n        var stats={subscribe:'',videos:'',views:''};\n\n        for(var j=0;j<info.length;j++){\n            var item=info[j];\n            var span=item.match(/<span\\b[^>]*>([\\s\\S]*?)<\\/span>/i);\n            var value=span?phText(span[1]):'';\n            var label=span?phText(item.replace(span[0],'')):phText(item);\n\n            if(/订阅者|subscribers?/i.test(label)){\n                stats.subscribe=value;\n            }else if(/视频播放量|video\\s*views|views/i.test(label)){\n                stats.views=value;\n            }else if(/视频|videos?/i.test(label)){\n                stats.videos=value;\n            }\n        }\n\n        seen[url]=1;\n\n        out.push({\n            name:name,\n            url:url,\n            cover:phAbsUrl(phImage(b)),\n            stats:stats\n        });\n    }\n\n    return out;\n}\n\n/* ==========================================================\n   频道主页名称\n   ========================================================== */\n\nfunction phChannelName(html){\n    html=String(html||'');\n\n    var name=phClassText(html,'channelName');\n\n    if(!name)name=phClassText(html,'usernameLink');\n\n    if(!name){\n        var m=html.match(/<h1\\b[^>]*>([\\s\\S]*?)<\\/h1>/i);\n        if(m)name=phText(m[1]);\n    }\n\n    if(!name){\n        var m2=html.match(/<title\\b[^>]*>([\\s\\S]*?)<\\/title>/i);\n\n        if(m2)name=phText(m2[1]).replace(/\\s*[-|].*$/,'');\n    }\n\n    return phText(name);\n}\n\n/* ==========================================================\n   频道主页头像\n   ========================================================== */\n\nfunction phChannelCover(html){\n    html=String(html||'');\n\n    var avatar=phClassHtml(html,'avatar');\n    var img=avatar?phImage(avatar):'';\n\n    if(!img){\n        var m=html.match(/<img\\b[^>]*(?:class=[\"'][^\"']*(?:channel|avatar)[^\"']*[\"']|alt=[\"'][^\"']*[\"'])[^>]*>/i);\n\n        if(m){\n            img=phAttr(m[0],'data-src')||phAttr(m[0],'src');\n        }\n    }\n\n    if(!img)img=phGetMeta(html,'og:image');\n\n    return img?phAbsUrl(img):'';\n}\n\n/* ==========================================================\n   通用列表输出\n   ========================================================== */\n\nfunction phToList(items){\n    if(!items||!items.length)return '';\n\n    var s='<ul>';\n\n    for(var i=0;i<items.length;i++){\n        var x=items[i];\n        var itemUrl=phAbsUrl(x.url);\n\n        s+='<li><a href=\"'+phEsc(itemUrl)+'\">';\n\n        if(x.cover){\n            s+='<img src=\"'+phEsc(x.cover)+'\"/>';\n        }\n\n        s+='<span>'+phEsc(x.name)+'</span>';\n        s+='<small>'+phEsc(x.intro||'')+'</small>';\n        s+='</a></li>';\n    }\n\n    return s+'</ul>';\n}\n\nfunction phParseVideos(html){\n    return phToList(phVideoItems(html));\n}\n\nfunction phParseModels(html){\n    return phToList(phModelItems(html));\n}\n\n/* ==========================================================\n   频道列表输出\n   ========================================================== */\n\nfunction phParseChannels(html){\n    var items=phChannelItems(html);\n\n    if(!items||items.length===0){\n        return '';\n    }\n\n    var s='<ul>';\n\n    for(var i=0;i<items.length;i++){\n        var x=items[i];\n        var st=x.stats||{};\n\n        s+='<li>';\n        s+='<a href=\"'+phEsc(x.url)+'\">';\n\n        if(x.cover){\n            s+='<img src=\"'+phEsc(x.cover)+'\"/>';\n        }\n\n        s+='<span>'+phEsc(x.name)+'</span>';\n        s+='</a>';\n\n        var subscribe=String(st.subscribe||'').trim();\n        var videos=String(st.videos||'').trim();\n\n        if(subscribe||videos){\n            var info='';\n\n            if(subscribe){\n                info+=subscribe+' 订阅者';\n            }\n\n            if(videos){\n                if(info)info+=' · ';\n                info+=videos+' 视频';\n            }\n\n            s+='<small class=\"ph-kind\">'+phEsc(info)+'</small>';\n        }\n\n        s+='</li>';\n    }\n\n    s+='</ul>';\n\n    return s;\n}\n\n/* ==========================================================\n   演员作品地址备用生成\n   ========================================================== */\n\nfunction phGetModelVideosUrl(url){\n    var u=phAbsUrl(url).replace(/\\/+$/,'');\n\n    u=u.split('?')[0].split('#')[0].replace(/\\/+$/,'');\n\n    if(!u)return '';\n\n    if(/\\/(?:model|pornstar)\\/[^\\/]+\\/videos(?:\\/upload)?$/i.test(u)){\n        return u;\n    }\n\n    var pornstarMatch=u.match(/^(.*\\/pornstar\\/[^\\/]+)$/i);\n\n    if(pornstarMatch){\n        var pornstarBase=pornstarMatch[1];\n\n        if(/\\/ksu-colt$/i.test(pornstarBase)){\n            return pornstarBase+'/videos/upload';\n        }\n\n        return pornstarBase+'/videos';\n    }\n\n    var modelMatch=u.match(/^(.*\\/model\\/[^\\/]+)$/i);\n\n    if(modelMatch){\n        return modelMatch[1]+'/videos';\n    }\n\n    return u+'/videos';\n}\n\n/* ==========================================================\n   页面元信息\n   ========================================================== */\n\nfunction phGetMeta(html,key){\n    var re=/<meta\\b[^>]*>/ig,m;\n\n    while((m=re.exec(String(html||'')))!==null){\n        var t=m[0];\n        var k=phAttr(t,'property')||phAttr(t,'name');\n\n        if(k.toLowerCase()===String(key).toLowerCase()){\n            return phAttr(t,'content');\n        }\n    }\n\n    return '';\n}\n\nfunction phModelName(html){\n    return phClassText(html,'performerNameInfo')||\n        phClassText(html,'modelName')||\n        phClassText(html,'performerCardName');\n}\n\nfunction phPageTitle(html){\n    var m=String(html||'').match(/<title\\b[^>]*>([\\s\\S]*?)<\\/title>/i);\n\n    return m?phText(m[1]):'';\n}\n\n/* ==========================================================\nPornhub 动态线路测速\n线路来源：PH_dynamicLines()\n验证识别：PH_isChallenge()\n当前线路：ph_base\n不使用固定旧线路\n========================================================== */\n\nfunction PHSPEED(jv){\n\nfunction log(msg){\n    try{\n        if(typeof java.log==='function'){\n            java.log('[PH动态测速] '+String(msg));\n        }\n    }catch(e){}\n}\n\nfunction toast(msg){\n    try{\n        java.toast(String(msg));\n    }catch(e){}\n}\n\nfunction put(key,value){\n    value=String(value);\n\n    try{\n        java.put(key,value);\n    }catch(e){}\n\n    try{\n        source.put(key,value);\n    }catch(e){}\n}\n\nfunction get(key){\n    var v='';\n\n    try{\n        v=java.get(key);\n    }catch(e){}\n\n    if(v===null||typeof v==='undefined'||String(v)===''){\n        try{\n            v=source.get(key);\n        }catch(e){}\n    }\n\n    return v==null?'':String(v);\n}\n\nfunction getBody(response){\n    if(!response)return '';\n\n    try{\n        if(typeof response.body==='function'){\n            return String(response.body()||'');\n        }\n    }catch(e){}\n\n    try{\n        return String(response.body||response||'');\n    }catch(e){}\n\n    return '';\n}\n\n/* 只读取发布页保存的动态线路 */\nvar lines=[];\n\ntry{\n    lines=PH_dynamicLines();\n}catch(e){\n    log('读取动态线路失败：'+e);\n}\n\nif(!lines||!lines.length){\n    toast('⚠️ 动态线路池为空，请先获取发布页线路');\n    log('没有读取到 ph_lines');\n    return;\n}\n\n/* 再次标准化和去重 */\nvar ds=[];\n\nfor(var i=0;i<lines.length;i++){\n\n    var d=String(lines[i]||'').trim();\n\n    if(!d)continue;\n\n    if(!/^https?:\\/\\//i.test(d)){\n        d='https://'+d;\n    }\n\n    var m=d.match(/^(https?:\\/\\/[^\\/?#]+)/i);\n\n    if(!m)continue;\n\n    d=m[1].replace(/\\/+$/,'');\n\n    var exists=false;\n\n    for(var j=0;j<ds.length;j++){\n        if(ds[j].toLowerCase()===d.toLowerCase()){\n            exists=true;\n            break;\n        }\n    }\n\n    if(!exists){\n        ds.push(d);\n    }\n}\n\nif(!ds.length){\n    toast('❌ 动态线路格式无效');\n    return;\n}\n\ntoast('⚡ 开始测试 '+ds.length+' 条动态线路…');\n\nlog('动态线路数量：'+ds.length);\n\nvar ms=[];\nvar okCount=0;\n\n/* 逐条测速 */\nfor(var k=0;k<ds.length;k++){\n\n    var url=ds[k]+'/enter';\n    var begin=new Date().getTime();\n    var elapsed=999999;\n    var body='';\n    var valid=false;\n    var reason='';\n\n    try{\n\n        var response=java.ajax(url);\n\n        elapsed=new Date().getTime()-begin;\n\n        if(elapsed<1)elapsed=1;\n\n        body=getBody(response);\n\n        /* 空响应不能视为有效页面 */\n        if(!body){\n            reason='响应为空';\n        }\n\n        /* 调用 jsLib 已有的验证页识别函数 */\n        else if(PH_isChallenge(body)){\n            reason='检测到验证页';\n        }\n\n        /* 排除常见错误页面 */\n        else if(\n            /service unavailable|bad gateway|gateway timeout|access denied|cloudflare challenge|error 52[0-9]|error 403/i.test(body)\n        ){\n            reason='错误页面';\n        }\n\n        /* 页面内容过短不能作为有效线路 */\n        else if(body.length<=1000){\n            reason='响应内容过短';\n        }\n\n        else{\n            valid=true;\n        }\n\n    }catch(e){\n\n        elapsed=new Date().getTime()-begin;\n        reason='请求异常：'+String(e).substring(0,100);\n    }\n\n    if(valid){\n\n        ms.push(elapsed);\n        okCount++;\n\n        put('ph_sp'+(k+1),elapsed+'ms');\n\n        log(\n            '线路'+(k+1)+' '+ds[k]+\n            ' 有效，耗时：'+elapsed+\n            'ms，响应长度：'+body.length\n        );\n\n    }else{\n\n        ms.push(999999);\n\n        put('ph_sp'+(k+1),'不可用');\n\n        log(\n            '线路'+(k+1)+' '+ds[k]+\n            ' 不可用：'+reason+\n            '，响应长度：'+body.length\n        );\n    }\n}\n\n/* 选择有效线路中响应最快的一条 */\nif(okCount>0){\n\n    var best=-1;\n\n    for(var n=0;n<ms.length;n++){\n\n        if(\n            ms[n]<999999&&\n            (best<0||ms[n]<ms[best])\n        ){\n            best=n;\n        }\n    }\n\n    if(best>=0){\n\n        put('ph_base',ds[best]);\n\n        toast(\n            '⚡ 最快线路：'+\n            ds[best].replace(/^https?:\\/\\//i,'')+\n            '，耗时 '+ms[best]+'ms'\n        );\n\n        log('已切换当前线路：'+ds[best]);\n\n    }\n\n}else{\n\n    toast('✘ 所有动态线路均未通过检测，保留当前线路');\n\n    log('全部线路测试失败，没有修改 ph_base');\n}\n\ntry{\n    java.reLoginView(false);\n}catch(e){}\n\ntry{\n    java.refreshExplore();\n}catch(e){}\n\n}",
  "loginUi": "@js:\n\nvar list = [];\n\nvar pubDefault = String(\n    java.get('pub') ||\n    source.get('pub') ||\n    'https://x99dh.github.io/'\n);\n\nlist.push({\n    \"name\": \"pub\",\n    \"type\": \"text\",\n    \"default\": pubDefault,\n    \"helpText\": \"Pornhub 发布页地址\"\n});\n\nlist.push({\n    \"name\": \"fetchBtn\",\n    \"type\": \"button\",\n    \"action\": \"PHFETCH(java,result)\",\n    \"viewName\": \"\\\"🧭 一键获取最新动态线路\\\"\"\n});\n\nlist.push({\n    \"name\": \"speedBtn\",\n    \"type\": \"button\",\n    \"action\": \"PHSPEED(java)\",\n    \"viewName\": \"\\\"⏱ 测速全部线路并自动切换最快\\\"\"\n});\n\nvar phLines = [];\ntry {\n    phLines = PH_LINES();\n} catch(e) {\n    phLines = [];\n}\n\nif (!phLines.length) {\n    list.push({\n        \"name\": \"emptyLines\",\n        \"type\": \"button\",\n        \"action\": \"PHNOOP()\",\n        \"viewName\": \"\\\"⚠️ 暂无线路，请先获取动态线路\\\"\"\n    });\n}\n\n/* 动态线路全部显示，不再分页 */\nfor (var i = 1; i <= phLines.length; i++) {\n    list.push({\n        \"name\": \"line\" + i,\n        \"type\": \"button\",\n        \"action\": \"PHSETLINE(\" + i + \")\",\n        \"viewName\": \"PHLINEBTN(\" + i + \")\"\n    });\n}\n\nlist.push({\n    \"name\": \"openBtn\",\n    \"type\": \"button\",\n    \"action\": \"var u=String(java.get('ph_base')||source.get('ph_base')||'').trim();if(!u){java.toast('请先获取并选择线路');}else{if(u.indexOf('http://')!==0&&u.indexOf('https://')!==0)u='https://'+u;while(u.charAt(u.length-1)==='/')u=u.substring(0,u.length-1);var v=u+'/recommended?page=1';try{java.log('[PH浏览器] 打开当前线路KEY验证页面：'+v);java.startBrowser(v,'Pornhub KEY验证');java.toast('请等待验证页面执行并自动刷新，确认正常显示后再返回书源');}catch(e){java.log('[PH浏览器] 打开失败：'+e);java.toast('打开内置浏览器失败：'+e);}}\",\n    \"viewName\": \"\\\"🌐 打开当前线路KEY验证页\\\"\"\n});\n\nJSON.stringify(list);\n",
  "loginUrl": "\n/* =====================================================\n   Pornhub 动态线路管理\n   X99发布页获取 + 自定义域名 + 动态线路 + 测速\n   ===================================================== */\n\n/* ---------- Toast ---------- */\n\nfunction PH_TOAST(msg) {\n    try {\n        java.toast(String(msg));\n    } catch(e) {}\n}\n\n/* ---------- 变量读写 ---------- */\n\nfunction PHGET(k) {\n    var v = '';\n\n    try {\n        v = java.get(k);\n    } catch(e) {}\n\n    if (v !== null && v !== undefined && String(v) !== '') {\n        return v;\n    }\n\n    try {\n        v = source.get(k);\n    } catch(e) {}\n\n    return (v === null || v === undefined) ? '' : v;\n}\n\nfunction PHPUT(k, v) {\n    v = String(v);\n\n    try {\n        java.put(k, v);\n    } catch(e) {}\n\n    try {\n        source.put(k, v);\n    } catch(e) {}\n\n    return v;\n}\n\n/* ---------- 域名标准化 ---------- */\n\nfunction PHROOT(value) {\n    var d = String(value || '').trim();\n\n    if (!d) return '';\n\n    if (!/^https?:\\/\\//i.test(d)) {\n        d = 'https://' + d;\n    }\n\n    var m = d.match(/^https?:\\/\\/[^\\/?#]+/i);\n\n    return m ? m[0].replace(/\\/+$/, '').toLowerCase() : '';\n}\n\n/* ---------- 线路池 ---------- */\n\nfunction PH_LINES() {\n    var raw = PHGET('ph_lines');\n\n    if (!raw) return [];\n\n    try {\n        var arr = JSON.parse(String(raw));\n        if (!Array.isArray(arr)) return [];\n\n        var out = [];\n        var seen = {};\n\n        for (var i = 0; i < arr.length; i++) {\n            var root = PHROOT(arr[i]);\n            if (!root) continue;\n\n            var key = root.toLowerCase();\n            if (seen[key]) continue;\n\n            seen[key] = true;\n            out.push(root);\n        }\n\n        if (JSON.stringify(out) !== JSON.stringify(arr)) {\n            PH_SAVE_LINES(out);\n        }\n\n        return out;\n    } catch(e) {\n        return [];\n    }\n}\n\nfunction PH_SAVE_LINES(a) {\n    PHPUT('ph_lines', JSON.stringify(a));\n}\n\n/* ---------- 提示按钮 ---------- */\n\nfunction PHNOOP() {\n    PH_TOAST('提示行无需点击');\n}\n\n/* ---------- 响应正文 ---------- */\n\nfunction PH_BODY(response) {\n    if (!response) return '';\n\n    try {\n        if (typeof response.body === 'function') {\n            return String(response.body() || '');\n        }\n    } catch(e) {}\n\n    try {\n        return String(response.body || response || '');\n    } catch(e) {}\n\n    return '';\n}\n\n/* ---------- 发布页获取 ---------- */\n\nfunction PHFETCH(jv, form) {\n\n    PH_TOAST('🧭 正在获取 Pornhub 最新线路…');\n\n    var pub = '';\n\n    try {\n        if (form && form.pub) {\n            pub = String(form.pub).trim();\n        }\n    } catch(e) {}\n\n    if (!pub) {\n        pub = String(PHGET('pub') || '').trim();\n    }\n\n    if (!pub) {\n        pub = 'https://x99dh.github.io/';\n    }\n\n    if (!/^https?:\\/\\//i.test(pub)) {\n        pub = 'https://' + pub;\n    }\n\n    pub = pub.replace(/\\/+$/, '');\n\n    PHPUT('pub', pub);\n\n    var navs = [pub];\n\n    /* 上次成功的发布页镜像优先，少走弯路 */\n    var lastOkNav = String(PHGET('ph_pub_ok') || '').trim();\n    if (lastOkNav && navs.indexOf(lastOkNav) < 0) {\n        navs.unshift(lastOkNav);\n    }\n\n    if (\n        pub !== 'https://x99dh.github.io' &&\n        pub !== 'https://x99dh.github.io/'\n    ) {\n        navs.push('https://x99dh.github.io');\n    }\n\n    navs.push('https://x99dh.pages.dev');\n\n    var headers = JSON.stringify({\n        'User-Agent':\n            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',\n        'Accept-Language': 'zh-CN,zh;q=0.9'\n    });\n\n    var data = null;\n    var errors = [];\n\n    for (var n = 0; n < navs.length; n++) {\n\n        try {\n            var response = java.connect(\n                navs[n],\n                headers,\n                8000\n            );\n\n            var html = PH_BODY(response);\n\n            var m = html.match(\n                /encodedData\\s*=\\s*(['\"])([^'\"]+)\\1/\n            );\n\n            if (!m) {\n                errors.push('未找到encodedData');\n                continue;\n            }\n\n            var decoded = String(\n                java.base64Decode(m[2])\n            );\n\n            try {\n                decoded = decodeURIComponent(decoded);\n            } catch(e) {}\n\n            var arr = JSON.parse(decoded);\n\n            if (!Array.isArray(arr)) {\n                errors.push('JSON格式错误');\n                continue;\n            }\n\n            data = arr;\n            PHPUT('ph_pub_ok', navs[n]);\n            break;\n\n        } catch(e) {\n\n            errors.push(String(e).substring(0, 80));\n\n            try {\n                java.log('[PH线路] 发布页请求失败：' + e);\n            } catch(e2) {}\n        }\n    }\n\n    if (!data) {\n        PH_TOAST(\n            '❌ 发布页解析失败：' +\n            errors.join('; ').substring(0, 100)\n        );\n        return;\n    }\n\n    /* 查找Pornhub项目 */\n\n    var item = null;\n    var names = [];\n\n    for (var i = 0; i < data.length; i++) {\n\n        var name = String(data[i].name || '');\n\n        names.push(name);\n\n        if (/porn[\\s_-]*hub/i.test(name)) {\n            item = data[i];\n            break;\n        }\n    }\n\n    if (!item) {\n\n        PH_TOAST('❌ 发布页没有找到 Pornhub 项目');\n\n        try {\n            java.log(\n                '[PH线路] 发布页项目名称：' +\n                names.join(', ')\n            );\n        } catch(e) {}\n\n        return;\n    }\n\n    /* 提取主域名和备用域名 */\n\n    var lines = [];\n    var entries = item.urls || [];\n\n    if (!Array.isArray(entries)) {\n        entries = [entries];\n    }\n\n    for (var k = 0; k < entries.length; k++) {\n\n        var u = '';\n\n        if (typeof entries[k] === 'string') {\n            u = entries[k];\n        } else if (entries[k] && entries[k].url) {\n            u = entries[k].url;\n        } else if (entries[k] && entries[k].domain) {\n            u = entries[k].domain;\n        }\n\n        var root = PHROOT(u);\n\n        if (root) {\n            var exists = false;\n            for (var q = 0; q < lines.length; q++) {\n                if (String(lines[q]).toLowerCase() === root.toLowerCase()) {\n                    exists = true;\n                    break;\n                }\n            }\n            if (!exists) lines.push(root);\n        }\n    }\n\n    var def = PHROOT(item.url || '');\n\n    if (def) {\n        var hasDefault = false;\n        for (var z = 0; z < lines.length; z++) {\n            if (String(lines[z]).toLowerCase() === def.toLowerCase()) {\n                hasDefault = true;\n                break;\n            }\n        }\n        if (!hasDefault) lines.unshift(def);\n    }\n\n    if (!lines.length) {\n        PH_TOAST('❌ 没有提取到有效 Pornhub 域名');\n        return;\n    }\n\n    /* 保存线路池 */\n\n    PH_SAVE_LINES(lines);\n\n    PHPUT('ph_page', '0');\n\n    for (var x = 0; x < lines.length; x++) {\n\n        var domain = lines[x].replace(/^https?:\\/\\//i, '');\n\n        PHPUT('ph_dom_' + (x + 1), domain);\n        PHPUT('ph_sp' + (x + 1), '未测速');\n    }\n\n    /* 清除本次线路数量之外的旧缓存，避免残留旧线路（只清到上次数量） */\n    var prevCount = parseInt(PHGET('ph_lines_count') || '0', 10) || 0;\n    for (var stale = lines.length + 1; stale <= prevCount; stale++) {\n        PHPUT('ph_dom_' + stale, '');\n        PHPUT('ph_sp' + stale, '');\n    }\n    PHPUT('ph_lines_count', lines.length);\n\n    /* 使用主域名作为测速前的默认线路 */\n\n    PHPUT('ph_base', def || lines[0]);\n\n    PH_TOAST(\n        '✅ 获取成功！共 ' + lines.length +\n        ' 条线路，开始测速…'\n    );\n\n    /* 先完成测速，最后统一刷新登录面板 */\n    PHSPEED(java);\n}\n\n/* ---------- 全部线路测速 ---------- */\n\nfunction PHSPEED(jv) {\n\n    var lines = PH_LINES();\n\n    if (!lines.length) {\n        PH_TOAST('⚠️ 请先获取 Pornhub 线路');\n        return;\n    }\n\n    PH_TOAST('⚡ 开始测试 ' + lines.length + ' 条线路…');\n\n    var ds = [];\n    var ms = [];\n    var okCount = 0;\n\n    for (var i = 0; i < lines.length; i++) {\n\n        var d = PHROOT(lines[i]);\n\n        if (!d) {\n            d = '';\n        }\n\n        ds.push(d);\n\n        if (d) {\n            PHPUT(\n                'ph_dom_' + (i + 1),\n                d.replace(/^https?:\\/\\//i, '')\n            );\n        }\n    }\n\n    /*\n     * 并行测速：java.ajaxTestAll 同时测全部线路，单条超时 6 秒，\n     * 总耗时约等于最慢一条（上限 6 秒），不再串行逐条等。\n     * 带上缓存的 KEY cookie，避免需验证的线路被误判不可用；\n     * 旧版 App 无 ajaxTestAll 时回退 java.connect 短超时串行。\n     */\n    var testUrls = [];\n    var testIdx = [];\n\n    for (var t = 0; t < ds.length; t++) {\n        if (!ds[t]) continue;\n        var host = ds[t].replace(/^https?:\\/\\//i, '');\n        var keyCookie = String(PHGET('ph_key_cookie_' + host) || '');\n        var testUrl = ds[t] + '/enter';\n        if (keyCookie) {\n            testUrl += ',{\"headers\":{\"Cookie\":' +\n                JSON.stringify(keyCookie) + '}}';\n        }\n        testUrls.push(testUrl);\n        testIdx.push(t);\n    }\n\n    var testResponses = null;\n    if (testUrls.length && typeof java.ajaxTestAll === 'function') {\n        try {\n            testResponses = java.ajaxTestAll(testUrls, 6000, true);\n        } catch (allError) {\n            testResponses = null;\n            try {\n                java.log('[PH测速] 并行测速失败，回退串行：' + allError);\n            } catch (ignored) {}\n        }\n    }\n\n    for (var j = 0; j < ds.length; j++) {\n\n        var elapsed = 999999;\n        var body = '';\n        var valid = false;\n\n        if (!ds[j]) {\n            ms.push(999999);\n            PHPUT('ph_sp' + (j + 1), '域名无效');\n            continue;\n        }\n\n        var begin = (new Date()).getTime();\n\n        try {\n\n            var response = null;\n            var pos = testIdx.indexOf(j);\n\n            if (testResponses && pos >= 0) {\n                response = testResponses[pos];\n                /* callTime：负数是错误码（超时/域名/连接等），正数是响应毫秒 */\n                try {\n                    var ct = parseInt(response.callTime(), 10);\n                    if (!isNaN(ct)) elapsed = ct > 0 ? ct : 999999;\n                } catch (ctError) {}\n                if (elapsed >= 999999) {\n                    throw '并行测速无响应';\n                }\n            } else {\n                var host2 = ds[j].replace(/^https?:\\/\\//i, '');\n                var keyCookie2 = String(PHGET('ph_key_cookie_' + host2) || '');\n                var speedHeaders = {\n                    'User-Agent': 'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'\n                };\n                if (keyCookie2) speedHeaders['Cookie'] = keyCookie2;\n                response = java.connect(\n                    ds[j] + '/enter',\n                    JSON.stringify(speedHeaders),\n                    6000\n                );\n                elapsed = (new Date()).getTime() - begin;\n            }\n\n            if (elapsed < 1) elapsed = 1;\n\n            body = PH_BODY(response);\n\n            /*\n             * 与 jsLib 的挑战页规则保持一致：\n             * - 空响应、Cloudflare 挑战页、x-index-auth 验证页不能算可用线路\n             * - /enter 访问确认页不是 Cloudflare 挑战页，不在这里误杀\n             */\n            var challenge = false;\n            try {\n                challenge = PH_isChallenge(body);\n            } catch(checkError) {\n                challenge = !body ||\n                    /x-index-auth|leastFactor|cf-chl-|challenge-platform|Just a moment|Checking your browser|Enable JavaScript and cookies/i.test(body);\n            }\n\n            var serverError =\n                /service unavailable|bad gateway|gateway timeout|access denied|cloudflare challenge|attention required/i.test(body);\n\n            if (body.length > 1000 && !challenge && !serverError) {\n                valid = true;\n            }\n\n        } catch(e) {\n\n            elapsed = (new Date()).getTime() - begin;\n\n            try {\n                java.log(\n                    '[PH测速] 线路' + (j + 1) +\n                    ' 请求异常：' + e\n                );\n            } catch(e2) {}\n        }\n\n        if (valid) {\n\n            ms.push(elapsed);\n            okCount++;\n\n            PHPUT('ph_sp' + (j + 1), elapsed + 'ms');\n\n            try {\n                java.log(\n                    '[PH测速] 线路' + (j + 1) +\n                    ' ' + ds[j] +\n                    '：' + elapsed +\n                    'ms，响应长度：' + body.length\n                );\n            } catch(e) {}\n\n        } else {\n\n            ms.push(999999);\n\n            PHPUT('ph_sp' + (j + 1), '不可用');\n\n            try {\n                java.log(\n                    '[PH测速] 线路' + (j + 1) +\n                    ' ' + ds[j] +\n                    ' 测试失败，响应长度：' + body.length\n                );\n            } catch(e) {}\n        }\n    }\n\n    /* 选择最快有效线路 */\n\n    if (okCount > 0) {\n\n        var best = -1;\n\n        for (var k = 0; k < ms.length; k++) {\n\n            if (\n                ms[k] < 999999 &&\n                (best < 0 || ms[k] < ms[best])\n            ) {\n                best = k;\n            }\n        }\n\n        if (best >= 0) {\n\n            PHPUT('ph_base', ds[best]);\n\n            PH_TOAST(\n                '⚡ 最快线路：' +\n                ds[best].replace(/^https?:\\/\\//i, '') +\n                '，耗时 ' + ms[best] +\n                'ms，已自动切换'\n            );\n\n        }\n\n    } else {\n\n        PH_TOAST('✘ 全部线路测试失败，保留当前线路');\n    }\n\n    try {\n        java.reLoginView(false);\n    } catch(e) {}\n\n    try {\n        java.refreshExplore();\n    } catch(e) {}\n}\n\n/* ---------- 线路按钮 ---------- */\n\nfunction PHLINEBTN(i) {\n\n    var lines = PH_LINES();\n    var idx = parseInt(i, 10) - 1;\n\n    if (isNaN(idx) || idx < 0 || idx >= lines.length) {\n        return '（空）';\n    }\n\n    var d = String(lines[idx] || '')\n        .replace(/^https?:\\/\\//i, '')\n        .replace(/\\/+$/, '');\n\n    var current = PHROOT(PHGET('ph_base') || '');\n    var selected = PHROOT(lines[idx]);\n    var mark = current && selected && current.toLowerCase() === selected.toLowerCase()\n        ? '▶ ' : '　';\n\n    var status = String(PHGET('ph_sp' + (idx + 1)) || '');\n\n    return mark + '线路' + i + ' ' + d +\n        (status ? ' · ' + status : '');\n}\n\n/* ---------- 翻页 ---------- */\n\nfunction PHPAGELABEL() {\n\n    var lines = PH_LINES();\n\n    var page = parseInt(PHGET('ph_page') || '0', 10);\n\n    if (isNaN(page) || page < 0) page = 0;\n\n    var max = Math.max(1, Math.ceil(lines.length / 12));\n\n    return '📄 第 ' + (page + 1) +\n        '/' + max + ' 页，共 ' + lines.length + ' 条线路';\n}\n\nfunction PHNEXTPAGE() {\n\n    var lines = PH_LINES();\n\n    var max = Math.max(1, Math.ceil(lines.length / 12));\n\n    var page = parseInt(PHGET('ph_page') || '0', 10);\n\n    if (isNaN(page) || page < 0) page = 0;\n\n    page = (page + 1) % max;\n\n    PHPUT('ph_page', page);\n\n    try {\n        java.reLoginView(false);\n    } catch(e) {}\n}\n\nfunction PHPREVPAGE() {\n\n    var lines = PH_LINES();\n\n    var max = Math.max(1, Math.ceil(lines.length / 12));\n\n    var page = parseInt(PHGET('ph_page') || '0', 10);\n\n    if (isNaN(page) || page < 0) page = 0;\n\n    page--;\n\n    if (page < 0) page = max - 1;\n\n    PHPUT('ph_page', page);\n\n    try {\n        java.reLoginView(false);\n    } catch(e) {}\n}\n\n/* ---------- 编辑并切换线路 ---------- */\n\nfunction PHSETLINE(i) {\n\n    i = parseInt(i, 10);\n\n    var lines = PH_LINES();\n\n    if (isNaN(i) || i < 1 || i > lines.length) {\n        PH_TOAST('⚠️ 该位置没有线路');\n        return;\n    }\n\n    var root = PHROOT(lines[i - 1]);\n\n    if (!root) {\n        PH_TOAST('❌ 线路域名无效');\n        return;\n    }\n\n    PHPUT('ph_base', root);\n\n    PH_TOAST('✅ 已切换到线路' + i + '：' +\n        root.replace(/^https?:\\/\\//i, ''));\n\n    try {\n        java.reLoginView(false);\n    } catch(e) {}\n\n    try {\n        java.refreshExplore();\n    } catch(e) {}\n}\n\n/* ---------- 登录 ---------- */\n\nfunction login() {\n    return 'ok';\n}\n",
  "exploreUrl": [
    {
      "title": "─── 快捷入口 ───",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 1
      }
    },
    {
      "title": "🌎 网站首页",
      "url": "/enter",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.5
      }
    },
    {
      "title": "💡 推荐视频",
      "url": "/recommended",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.5
      }
    },
    {
      "title": "🎬 视频列表",
      "url": "/video",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.5
      }
    },
    {
      "title": "👤 人物列表",
      "url": "/channels?o=rk",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.5
      }
    },
    {
      "title": "📂 全部类别",
      "url": "/categories",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.5
      }
    },
    {
      "title": "─── 🌐 视频内语言 ───",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 1
      }
    },
    {
      "title": "法语",
      "url": "/language/french",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "西班牙语",
      "url": "/language/spanish",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "德语",
      "url": "/language/german",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "意大利语",
      "url": "/language/italian",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "俄语",
      "url": "/language/russian",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "日语",
      "url": "/language/japanese",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "阿拉伯语",
      "url": "/language/arabic",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "葡萄牙语",
      "url": "/language/portuguese",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "捷克语",
      "url": "/language/czech",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "菲律宾语",
      "url": "/language/filipino",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "泰语",
      "url": "/language/thai",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "乌克兰语",
      "url": "/language/ukrainian",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "波兰语",
      "url": "/language/polish",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "荷兰语",
      "url": "/language/dutch",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "印地语",
      "url": "/language/hindi",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "中文",
      "url": "/language/chinese",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    },
    {
      "title": "波斯语",
      "url": "/language/persian",
      "style": {
        "layout_flexGrow": 1,
        "layout_flexBasisPercent": 0.3
      }
    }
  ],
  "lastUpdateTime": 1798102316974
};

var PH_UA = "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

function PH_readBody(response) {
    if (!response) return "";
    try {
        if (typeof response.body === "function") return String(response.body() || "");
        if (typeof response.body === "string") return String(response.body || "");
    } catch (e) {}
    return String(response || "");
}

function PH_resolveUrl(value) {
    var u = String(value || "").trim();
    if (!u) return "";
    if (u.indexOf("//") === 0) u = "https:" + u;
    var root = phBase();
    if (/^https?:\/\//i.test(u)) {
        var m = u.match(/^(https?:\/\/)([^\/?#]+)([\s\S]*)$/i);
        if (!m) return u;
        var host = String(m[2] || "").toLowerCase().replace(/:\d+$/, "");
        var sourceHost = "";
        try {
            var original = String(config.bookSourceUrl || "").match(/^https?:\/\/([^\/?#]+)/i);
            if (original) sourceHost = original[1].toLowerCase().replace(/:\d+$/, "");
        } catch (ignored) {}
        if (root && (host === sourceHost || PH_isDynamicHost(host))) return root + (m[3] || "/");
        return u;
    }
    if (!root) return u;
    return root + (u.charAt(0) === "/" ? u : "/" + u);
}


/* KEY 验证页自动解题：沙箱执行验证脚本，捕获 document.cookie 里的 KEY */
function PH_solveKeyChallenge(html) {
    var scripts = [];
    var re = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
    var m;
    while ((m = re.exec(String(html || ""))) !== null) {
        if (/leastFactor|KEY=/.test(m[1])) scripts.push(m[1]);
    }
    if (!scripts.length) return "";
    var code = scripts.join("\n")
        .replace(/<!--/g, "")
        .replace(/\/\/-->/g, "");
    var captured = { cookie: "" };
    var loc = { href: "", reload: function () {} };
    var doc = { cookie: "", location: loc };
    // document.cookie 赋值捕获：普通对象赋值后直接读取
    var win = { document: doc, location: loc, navigator: { userAgent: PH_UA } };
    try {
        // 影子参数遮蔽 java/source/config 等宿主对象，验证脚本只能碰到伪造的 document/location
        var fn = new Function(
            "document", "window", "location", "navigator", "self",
            "java", "source", "config", "module", "phantom", "require", "process",
            code + "\n;if (typeof go === 'function') go();"
        );
        fn(doc, win, loc, win.navigator, win,
           undefined, undefined, undefined, undefined, undefined, undefined, undefined);
    } catch (e) {
        try { java.log("[Pornhub纯JS] KEY验证解题失败：" + e); } catch (ignored) {}
        return "";
    }
    var km = String(doc.cookie || "").match(/(?:^|;\s*)(KEY=[^;]+)/);
    return km ? km[1] : "";
}

function PH_keyCookieStoreKey(url) {
    var m = String(url || "").match(/^https?:\/\/([^\/\?#]+)/i);
    return "ph_key_cookie_" + (m ? m[1].toLowerCase() : "default");
}

function PH_getKeyCookie(url) {
    try { return String(PH_getStore(PH_keyCookieStoreKey(url)) || ""); } catch (e) { return ""; }
}

function PH_setKeyCookie(url, cookie) {
    var k = PH_keyCookieStoreKey(url);
    try { java.put(k, String(cookie)); } catch (e) {}
    try { source.put(k, String(cookie)); } catch (e) {}
}

function PH_requestHtml(url) {
    url = PH_resolveUrl(String(url || "").trim());
    if (!/^https?:\/\//i.test(url)) throw "Pornhub：当前没有可用的动态线路";
    var root = phBase();
    var headers = {
        "User-Agent": PH_UA,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        "Referer": root ? root + "/" : url
    };
    var html = "";
    var code = 0;
    var cachedKey = PH_getKeyCookie(url);
    if (cachedKey) headers["Cookie"] = cachedKey;
    function doGet() {
        var requestUrl = String(url);
        var requestHeaders = JSON.parse(JSON.stringify(headers));
        var response = java.get(requestUrl, requestHeaders);
        var body = PH_readBody(response);
        try {
            if (response && typeof response.statusCode === "function") code = parseInt(response.statusCode(),10) || 0;
            else if (response && typeof response.code === "function") code = parseInt(response.code(),10) || 0;
        } catch (ignored) {}
        return body;
    }
    try {
        // Rhino/HtmlUnit 的字符串拼接可能产生 ConsString；Java 桥接参数必须显式转为原生 JavaScript String。
        html = doGet();
    } catch (e) {
        java.log("[Pornhub纯JS] java.get失败，尝试兼容请求：" + e);
        try { html = PH_readBody(java.ajax(url)); } catch (ignored2) { html = ""; }
    }
    // KEY 验证页：自动解题拿 cookie，缓存后带 cookie 重试（最多两轮，应对 cookie 失效换新题）
    for (var attempt = 0; attempt < 2 && PH_isKeyChallenge(html); attempt++) {
        var solved = PH_solveKeyChallenge(html);
        if (!solved) break;
        PH_setKeyCookie(url, solved);
        headers["Cookie"] = solved;
        try { java.log("[Pornhub纯JS] KEY验证已自动解题，带cookie重试"); } catch (ignored3) {}
        try { html = doGet(); } catch (e2) { break; }
    }
    if (code >= 400 || /502 Bad Gateway|503 Service Unavailable|504 Gateway Timeout/i.test(html)) {
        throw "Pornhub：HTTP错误响应 " + (code || "Gateway");
    }
    if (!html) throw "Pornhub：页面响应为空";
    if (PH_isMaintenance(html)) throw "Pornhub：当前线路处于维护页，请切换线路";
    if (PH_isChallenge(html)) throw "Pornhub：检测到 " + (PH_challengeType(html) || "访问验证") + "，请先通过登录面板完成浏览器验证";
    return html;
}

function PH_pageUrl(url, page) {
    var u = String(url || "");
    var p = Math.max(1, parseInt(page || 1, 10) || 1);
    u = u.replace(/([?&])page=\d+/i, "$1").replace(/[?&]$/, "");
    var sep = u.indexOf("?") >= 0 ? "&" : "?";
    return u + (p > 1 ? sep + "page=" + p : "");
}

function PH_searchUrl(key, page, sortKey) {
    var root = phBase();
    if (!root) throw "Pornhub：请先在登录面板获取动态线路";
    var u = root + "/video/search?search=" + encodeURIComponent(String(key || "").trim());
    if (sortKey) u += "&o=" + encodeURIComponent(String(sortKey));
    return PH_pageUrl(u, page);
}

function PH_toBooks(items, kind) {
    var out = [];
    var seen = {};
    for (var i = 0; i < (items || []).length; i++) {
        var x = items[i] || {};
        var url = phAbsUrl(x.url || "");
        var name = String(x.name || "").trim();
        if (!url || !name || seen[url]) continue;
        seen[url] = true;
        out.push({
            name: name,
            bookUrl: url,
            coverUrl: phAbsUrl(x.cover || ""),
            intro: String(x.intro || ""),
            author: String(x.author || ""),
            kind: kind || (x.stats ? "频道" : "视频"),
            type: 4
        });
    }
    return out;
}

/* ==========================================================
 * Pornhub 侧边菜单热门分类解析
 * 通过已实装的 explore(url,page) 返回分类入口，不依赖
 * 尚未实装的 getExploreCategories()。
 * ========================================================== */
function PH_categoryItems(html) {
    var menu = phClassHtml(String(html || ""), "categoriesMenu");
    if (!menu) return [];

    var out = [];
    var seen = {};
    var re = /<a\b[^>]*>([\s\S]*?)<\/a>/ig;
    var m;

    while ((m = re.exec(menu)) !== null) {
        var tag = m[0].substring(0, m[0].indexOf(">") + 1);
        var cls = phAttr(tag, "class");
        var href = phAttr(tag, "href");
        var name = phText(m[1]);

        if (!href || !name) continue;
        if (!/(^|\s)js-menuAnalytics(\s|$)/i.test(cls)) continue;
        if (/categoryDefault|catLink/i.test(cls)) continue;

        /* 仅收录分类/专题入口，排除“所有分类”总入口 */
        if (!/^\/(?:video\?c=|categories\/|popularwithwomen(?:[/?#]|$))/i.test(href)) continue;

        var url = phAbsUrl(href);
        if (!url || seen[url]) continue;
        seen[url] = true;

        out.push({
            name: name,
            url: url,
            cover: "",
            intro: "Pornhub 热门分类"
        });
    }

    return out;
}

function PH_parseListing(html, url) {
    var u = String(url || "");
    var path = u.replace(/[?#][\s\S]*$/, "");

    if (/\/categories\/?$/i.test(path)) {
        return PH_toBooks(PH_categoryItems(html), "分类");
    }
    /* 演员目录由 legado.profile v1 的 getProfileList() 独立提供。 */
    if (/\/pornstars(?:\/|\?|$)|\/(?:model|pornstar)\//i.test(u)) return [];
    /* 频道统一由 legado.profile v1 作为人物实体提供，不再输出为 SearchBook。 */
    if (/\/channels(?:\/|\?|$)/i.test(u)) return [];
    return PH_toBooks(phVideoItems(html), "视频");
}

/* ==========================================================
 * Pornhub 人物能力（legado.profile v1）
 * 演员与频道统一作为独立 Profile，不包装成 SearchBook。
 * ========================================================== */
function getProfileCapabilities() {
    return {
        protocol: "legado.profile",
        version: 1,
        capabilities: {
            profileList: true,
            profileDetail: true,
            profileWorks: true,
            profileWorkSorts: true,
            profileWorkFilters: false
        },
        directories: [
            {
                id: "pornstars",
                title: "演员列表",
                url: "/pornstars",
                itemType: "profile",
                filters: getExploreFilters("/pornstars")
            },
            {
                id: "channels",
                title: "人物列表",
                url: "/channels",
                itemType: "profile",
                filters: getProfileFilters("/channels")
            }
        ]
    };
}

function PH_profileId(url) {
    var u = String(url || "").replace(/[?#].*$/, "").replace(/\/+$/, "");
    var channel = u.match(/\/channels\/([^\/]+)$/i);
    if (channel) return "channel:" + decodeURIComponent(channel[1]);
    var m = u.match(/\/(?:model|pornstar)\/([^\/]+)$/i);
    return m ? decodeURIComponent(m[1]) : "";
}

function getProfileList(url, page, filters, cursor) {
    var currentPage = Math.max(1, parseInt(page || 1, 10) || 1);
    var base = PH_resolveUrl(url || "/pornstars");
    var target = cursor ? PH_resolveUrl(cursor) : base;
    var isChannelDirectory = /\/channels(?:\/|\?|$)/i.test(target);

    /* 首次请求拼接筛选；翻页沿用 nextPageUrl，避免重复追加参数。 */
    if (!cursor) {
        var params = PH_filterParams(filters || {}, isChannelDirectory);
        if (params.length) {
            target += (target.indexOf("?") >= 0 ? "&" : "?") + params.join("&");
        }
    }
    target = PH_pageUrl(target, currentPage);
    var html = PH_requestHtml(target);
    var raw = isChannelDirectory ? phChannelItems(html) : phModelItems(html);
    var items = [];

    for (var i = 0; i < raw.length; i++) {
        var x = raw[i] || {};
        if (!x.name || !x.url) continue;
        var channelStats = x.stats || {};
        var channelIntro = [
            channelStats.subscribe ? String(channelStats.subscribe) + " 订阅者" : "",
            channelStats.videos ? String(channelStats.videos) + " 视频" : "",
            channelStats.views ? String(channelStats.views) + " 播放量" : ""
        ].filter(function(v) { return !!v; }).join(" · ");
        items.push({
            sourceProfileId: PH_profileId(x.url),
            name: String(x.name),
            profileUrl: PH_resolveUrl(x.url),
            avatarUrl: phAbsUrl(x.cover || ""),
            intro: String(x.intro || channelIntro)
        });
    }

    var hasNext = items.length > 0 && PH_hasNextPage(html, currentPage);
    return {
        items: items,
        page: currentPage,
        nextPageUrl: hasNext ? PH_pageUrl(target, currentPage + 1) : null,
        hasNext: hasNext
    };
}

function PH_getProfileAvatar(html) {
    var sourceHtml = String(html || "");

    function imageUrl(tag) {
        var keys = ["data-src", "data-original", "data-lazy-src", "src"];
        for (var i = 0; i < keys.length; i++) {
            var value = phAttr(tag, keys[i]);
            if (value && !/^data:image\//i.test(value) &&
                !/^(?:javascript|about|blob):/i.test(value)) {
                return phAbsUrl(value);
            }
        }

        var srcset = phAttr(tag, "srcset");
        if (srcset) {
            var first = srcset.split(",")[0].trim().split(/\s+/)[0];
            if (first && !/^data:image\//i.test(first)) return phAbsUrl(first);
        }
        return "";
    }

    // 人物主页头像有稳定标识，优先精确匹配，避免误取作品缩略图。
    var imageTags = sourceHtml.match(/<img\b[^>]*>/ig) || [];
    for (var i = 0; i < imageTags.length; i++) {
        if (String(phAttr(imageTags[i], "id")).toLowerCase() === "getavatar") {
            var exactAvatar = imageUrl(imageTags[i]);
            if (exactAvatar) {
                java.log("[Pornhub人物头像解析] 命中=getAvatar");
                return exactAvatar;
            }
        }
    }

    // 兼容没有 getAvatar ID 的旧版页面结构。
    var avatarBlocks = phBlocks(sourceHtml, "div", "avatarWrapper");
    for (var j = 0; j < avatarBlocks.length; j++) {
        var wrapperImages = avatarBlocks[j].match(/<img\b[^>]*>/ig) || [];
        for (var k = 0; k < wrapperImages.length; k++) {
            var wrapperAvatar = imageUrl(wrapperImages[k]);
            if (wrapperAvatar) {
                java.log("[Pornhub人物头像解析] 命中=avatarWrapper img");
                return wrapperAvatar;
            }
        }
    }

    return "";
}

function getProfile(profile, profileUrl) {
    var p = profile || {};
    var url = PH_resolveUrl(profileUrl || p.profileUrl || "");
    if (!url) throw "Pornhub：人物主页地址为空";
    var html = PH_requestHtml(url);
    var challengeType = PH_challengeType(html);
    java.log("[Pornhub人物资料请求] profile=" + url +
        " htmlLength=" + String(html || "").length +
        " challenge=" + (challengeType || "无"));

    var isChannel = /\/channels\/[^\/?#]+/i.test(url);
    var name = (isChannel ? phChannelName(html) : phModelName(html)) || String(p.name || "");
    var avatar = (isChannel ? phChannelCover(html) : PH_getProfileAvatar(html)) ||
        phGetMeta(html, "og:image") ||
        phGetMeta(html, "twitter:image") ||
        phImage(html);

    // 新版人物主页简介位于 readMoreDrawerContentText，而不是 performerDescription。
    var intro = (isChannel ? (phClassText(html, "channelDescription") || phClassText(html, "description")) : "") ||
        phClassText(html, "readMoreDrawerContentText") ||
        phGetMeta(html, "og:description") ||
        phGetMeta(html, "description") ||
        phClassText(html, "performerDescription") ||
        phClassText(html, "description");
    var introSource = phClassText(html, "readMoreDrawerContentText") ? "readMoreDrawerContentText" :
        (phGetMeta(html, "og:description") ? "og:description" :
        (phGetMeta(html, "description") ? "description" :
        (phClassText(html, "performerDescription") ? "performerDescription" :
        (phClassText(html, "description") ? "description" : "无"))));
    var countText = (isChannel ? (phClassText(html, "videosNumber") || phClassText(html, "videoCount")) : "") ||
        phClassText(html, "performerVideosViewsCount") ||
        phClassText(html, "videosNumber");
    var countMatch = String(countText || "").replace(/,/g, "").match(/\d+/);
    var avatarUrl = phAbsUrl(avatar || p.avatarUrl || "");
    java.log("[Pornhub人物头像] profile=" + url +
        " avatar=" + (avatarUrl || "无"));
    java.log("[Pornhub人物简介] profile=" + url +
        " source=" + introSource +
        " introLength=" + String(intro || "").length);

    return {
        sourceProfileId: PH_profileId(url) || p.sourceProfileId || "",
        name: phText(name),
        profileUrl: url,
        avatarUrl: avatarUrl,
        intro: phText(intro || p.intro || ""),
        workCount: countMatch ? parseInt(countMatch[0], 10) : null,
        extraInfo: {}
    };
}

function getProfileWorkSorts(profile, profileUrl) {
    var url = PH_resolveUrl(profileUrl || (profile && profile.profileUrl) || "");
    if (/\/channels\/[^\/?#]+/i.test(url)) {
        return [
            {key: "ra", label: "最高分"},
            {key: "da", label: "最新", default: true},
            {key: "vi", label: "最多次观看"}
        ];
    }
    return [
        {key: "", label: "最新", default: true},
        {key: "mv", label: "最多次观看"},
        {key: "tr", label: "最高分"},
        {key: "lg", label: "最长"}
    ];
}

function getProfileWorks(profile, page, cursor, profileUrl, sortKey, filters) {
    var currentPage = Math.max(1, parseInt(page || 1, 10) || 1);
    var resolvedProfileUrl = PH_resolveUrl(profileUrl || (profile && profile.profileUrl) || "");
    var base = /\/channels\/[^\/?#]+$/i.test(resolvedProfileUrl)
        ? resolvedProfileUrl.replace(/\/+$/, "") + "/videos"
        : phGetModelVideosUrl(resolvedProfileUrl);
    if (!base) throw "Pornhub：无法确定人物作品地址";

    /* 翻页优先沿用游标；排序参数统一由 sortKey 管理。 */
    var target = cursor ? PH_resolveUrl(cursor) : PH_pageUrl(base, currentPage);

    /* 清除游标中可能残留的旧排序，再按当前选择追加排序。 */
    target = target.replace(/([?&])o=[^&#]*/i, "$1").replace(/[?&]$/, "");
    var isChannelProfile = /\/channels\/[^\/?#]+/i.test(resolvedProfileUrl);
    var effectiveSortKey = sortKey || (isChannelProfile ? "da" : "");
    if (effectiveSortKey) {
        target += (target.indexOf("?") >= 0 ? "&" : "?") +
            "o=" + encodeURIComponent(String(effectiveSortKey));
    }

    var html = PH_requestHtml(target);
    var items = PH_toBooks(phVideoItems(html), "视频");
    var hasNext = items.length > 0 && PH_hasNextPage(html, currentPage);

    return {
        items: items,
        page: currentPage,
        /* sortKey 由 App 在后续分页调用中继续传入。 */
        nextPageUrl: hasNext ? PH_pageUrl(base, currentPage + 1) : null,
        hasNext: hasNext
    };
}

function getSearchSorts(key) {
    return [
        {key:"",label:"最相关",default:true},
        {key:"mr",label:"最新"},
        {key:"mv",label:"最多次观看"},
        {key:"tr",label:"最高分"},
        {key:"lg",label:"最长"}
    ];
}

function getSearchFilters(key) { return []; }

function search(key, page, sortKey, filters) {
    var url = PH_searchUrl(key, page, sortKey);
    var html = PH_requestHtml(url);
    /* 搜索结果只解析视频作品；演员实体由人物目录接口提供。 */
    return PH_toBooks(phVideoItems(html), "视频");
}

function getExploreSorts(url) {
    return [
        {key:"",label:"默认",default:true},
        {key:"mr",label:"最新"},
        {key:"mv",label:"最多次观看"},
        {key:"tr",label:"最高分"},
        {key:"lg",label:"最长"}
    ];
}

function getExploreFilters(url) {
    if (!/\/pornstars(?:\/|\?|$)/i.test(String(url || ""))) return [];
    return [
        {key:"performerType",label:"演员类型",type:"single",values:["全部演员","色情明星","素人模特"]},
        {key:"mp",label:"时间区段",type:"single",values:["每月","每周","每年"]},
        {key:"gender",label:"性别",type:"single",values:["全部","男性","女性","变性女","变性男"]},
        {key:"ethnicity",label:"种族",type:"single",values:["全部","亚洲","黑人","印度裔","拉丁裔","中东裔","混血","白人","其他"]},
        {key:"tattoos",label:"纹身",type:"single",values:["全部","有纹身","无纹身"]},
        {key:"hair",label:"发色",type:"single",values:["全部","赤褐色","光头","黑色","金色","棕色","灰色","红色","多种颜色","其他"]},
        {key:"piercings",label:"穿环",type:"single",values:["全部","有穿环","无穿环"]},
        {key:"cup",label:"罩杯",type:"single",values:["全部","A","B","C","D","E","F-Z"]},
        {key:"breasttype",label:"胸型",type:"single",values:["全部","Natural","Fake"]}
    ];
}

function getProfileFilters(url) {
    if (!/\/channels(?:\/|\?|$)/i.test(String(url || ""))) return [];
    return [
        {key:"channelOrder",label:"排序",type:"single",values:["所有频道","最受欢迎","热门","最新","A-Z"]}
    ];
}

function PH_filterParams(filters, isChannelDirectory) {
    var f = filters || {};
    var out = [];
    var typeMap = {"色情明星":"pornstar","素人模特":"amateur"};
    var genderMap = {"男性":"male","女性":"female","变性女":"m2f","变性男":"f2m"};
    var ethnicityMap = {"亚洲":"asian","黑人":"black","印度裔":"indian","拉丁裔":"latin","中东裔":"middle eastern","混血":"mixed","白人":"white","其他":"other"};
    var hairMap = {"赤褐色":"auburn","光头":"bald","黑色":"black","金色":"blonde","棕色":"brunette","灰色":"grey","红色":"red","多种颜色":"various","其他":"other"};
    var tattooMap = {"有纹身":"yes","无纹身":"no"};
    var piercingMap = {"有穿环":"yes","无穿环":"no"};
    function val(k) { return String(f[k] == null ? "" : f[k]).trim(); }
    var v = val("performerType"); if (v && v !== "全部演员") out.push("performerType=" + encodeURIComponent(typeMap[v] || v));
    v = val("mp"); if (v && v !== "每月") out.push("mp=" + encodeURIComponent(v === "每周" ? "w" : v === "每年" ? "a" : v));
    v = val("gender"); if (v && v !== "全部") out.push("gender=" + encodeURIComponent(genderMap[v] || v));
    v = val("ethnicity"); if (v && v !== "全部") out.push("ethnicity=" + encodeURIComponent(ethnicityMap[v] || v.toLowerCase()));
    v = val("tattoos"); if (v && v !== "全部") out.push("tattoos=" + encodeURIComponent(tattooMap[v] || v));
    v = val("hair"); if (v && v !== "全部") out.push("hair=" + encodeURIComponent(hairMap[v] || v.toLowerCase()));
    v = val("piercings"); if (v && v !== "全部") out.push("piercings=" + encodeURIComponent(piercingMap[v] || v));
    v = val("cup"); if (v && v !== "全部") out.push("cup=" + encodeURIComponent(v.toLowerCase()));
    v = val("breasttype"); if (v && v !== "全部") out.push("breasttype=" + encodeURIComponent(v.toLowerCase()));

    if (isChannelDirectory) {
        var channelOrderMap = {"所有频道":"", "最受欢迎":"rk", "热门":"tr", "最新":"mr", "A-Z":"al"};
        var channelOrder = val("channelOrder");
        var orderValue = channelOrder ? channelOrderMap[channelOrder] : "rk";
        if (typeof orderValue === "undefined") orderValue = channelOrder;
        if (orderValue) out.push("o=" + encodeURIComponent(orderValue));
    }
    return out;
}

function explore(url, page, sortKey, filters) {
    var root = phBase();
    if (!root) throw "Pornhub：请先在登录面板获取动态线路";
    var raw = String(url || "/recommended");
    var target = PH_resolveUrl(raw);
    if (!/^https?:\/\//i.test(target)) target = root + (raw.charAt(0) === "/" ? raw : "/" + raw);
    if (sortKey) {
        target = target.replace(/([?&])o=[^&#]*/i, "$1").replace(/[?&]$/, "");
        target += (target.indexOf("?") >= 0 ? "&" : "?") + "o=" + encodeURIComponent(String(sortKey));
    }
    var params = PH_filterParams(filters);
    if (params.length) target += (target.indexOf("?") >= 0 ? "&" : "?") + params.join("&");
    target = PH_pageUrl(target, page);
    var html = PH_requestHtml(target);
    return PH_parseListing(html, target);
}


/* ==========================================================
 * 第二阶段：作品详情、目录与多清晰度播放
 * 演员与频道统一使用 legado.profile v1；频道作为人物实体呈现。
 * ========================================================== */

function PH_profileOrChannelName(html, url) {
    if (/\/channels\/[^\/?#]+/i.test(url)) {
        var channel = phChannelName(html);
        if (channel) return channel;
    }
    if (/\/(?:model|pornstar)\//i.test(url)) {
        var model = phModelName(html);
        if (model) return model;
    }
    var title = phGetMeta(html, "og:title") || phPageTitle(html);
    return phText(title);
}

function PH_getModelAvatar(html) {
    html = String(html || "");

    // 人物主页优先使用页面明确标记的头像，而不是 og:image 等通用图片。
    var avatarTag = "";
    var imgRe = /<img\b[^>]*>/ig;
    var match;

    while ((match = imgRe.exec(html)) !== null) {
        if (/^getAvatar$/i.test(phAttr(match[0], "id"))) {
            avatarTag = match[0];
            break;
        }
    }

    // 兼容头像 id 缺失、但仍保留 avatarWrapper 容器的页面结构。
    if (!avatarTag) {
        var wrapper = phClassHtml(html, "avatarWrapper");
        if (wrapper) {
            var wrapperMatch = wrapper.match(/<img\b[^>]*>/i);
            if (wrapperMatch) avatarTag = wrapperMatch[0];
        }
    }

    if (!avatarTag) return "";

    var keys = [
        "src",
        "data-src",
        "data-original",
        "data-lazy-src",
        "data-thumb_url"
    ];

    for (var i = 0; i < keys.length; i++) {
        var imageUrl = phAttr(avatarTag, keys[i]);
        if (imageUrl && !/^data:image\//i.test(imageUrl)) {
            return phAbsUrl(imageUrl);
        }
    }

    return "";
}

function PH_getBookCover(html, url) {
    // 演员人物主页：优先提取 getAvatar / avatarWrapper 中的真实头像。
    if (/\/(?:model|pornstar)\//i.test(String(url || ""))) {
        var modelAvatar = PH_getModelAvatar(html);
        if (modelAvatar) return modelAvatar;
    }

    if (/\/channels\/[^\/?#]+/i.test(url)) {
        var channelCover = phChannelCover(html);
        if (channelCover) return phAbsUrl(channelCover);
    }

    // 其他页面继续沿用原有封面提取逻辑。
    var cover = phGetMeta(html, "og:image") || phGetMeta(html, "twitter:image") || "";
    if (!cover) cover = phImage(html);
    return cover ? phAbsUrl(cover) : "";
}

function PH_getBookIntro(html) {
    var intro = phGetMeta(html, "og:description") ||
        phGetMeta(html, "description") ||
        phClassText(html, "description") ||
        phClassText(html, "videoDescription");
    return phText(intro);
}

function PH_extractProfileLinks(html) {
    var sourceHtml = String(html || "");
    var names = [];
    var actorNames = [];
    var uploaderName = "";
    var variables = {};
    var seenProfiles = {};
    var seenActors = {};

    function addProfile(href, name, role) {
        href = phAbsUrl(phDecode(href || ""));
        name = phText(name || "");
        if (!href || !name) return;
        var key = href.toLowerCase();

        if (!seenProfiles[key]) {
            seenProfiles[key] = true;
            names.push(name);
        }
        variables["profileUrl:" + name] = href;

        if (role === "uploader" && !uploaderName) {
            uploaderName = name;
            variables.profileUrl = href;
        } else if (role === "actor" && !seenActors[key]) {
            seenActors[key] = true;
            actorNames.push(name);
        }
    }

    /*
     * 作者区实际结构：
     * div.userContainer > div.fromRow > span.usernameWrapper > a
     * 不使用 phBlocks/phClassHtml，避免嵌套容器截取失败。
     */
    var usernameRe = /<span\b(?=[^>]*\bclass\s*=\s*["'][^"']*\busernameWrapper\b[^"']*["'])[^>]*>([\s\S]*?)<\/span>/ig;
    var usernameBlockMatch;
    var usernameBlockCount = 0;

    while ((usernameBlockMatch = usernameRe.exec(sourceHtml)) !== null) {
        usernameBlockCount++;
        var usernameLinks = /<a\b[^>]*href=["']([^"']*(?:\/model\/|\/pornstar\/)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/ig;
        var usernameMatch;

        while ((usernameMatch = usernameLinks.exec(usernameBlockMatch[1])) !== null) {
            var uploaderText = phText(usernameMatch[2]);
            if (uploaderText) {
                addProfile(usernameMatch[1], uploaderText, "uploader");
                break;
            }
        }
        if (uploaderName) break;
    }

    /* 兼容站点变体：usernameWrapper 不存在时，限定在 fromRow 内找有文字的人物链接。 */
    if (!uploaderName) {
        var fromRowRe = /<div\b(?=[^>]*\bclass\s*=\s*["'][^"']*\bfromRow\b[^"']*["'])[^>]*>([\s\S]*?)<\/div>/ig;
        var fromRowMatch;
        while ((fromRowMatch = fromRowRe.exec(sourceHtml)) !== null) {
            var fallbackLinks = /<a\b[^>]*href=["']([^"']*(?:\/model\/|\/pornstar\/)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/ig;
            var fallbackMatch;
            while ((fallbackMatch = fallbackLinks.exec(fromRowMatch[1])) !== null) {
                var fallbackName = phText(fallbackMatch[2]);
                if (fallbackName) {
                    addProfile(fallbackMatch[1], fallbackName, "uploader");
                    break;
                }
            }
            if (uploaderName) break;
        }
    }

    /*
     * 演员链接直接从带 pornstarsWrapper class 的容器后续 HTML 中提取。
     * 使用 class 标记定位起点，再按链接逐个扫描，不依赖 div 嵌套计数。
     */
    var actorContainerRe = /<div\b(?=[^>]*\bclass\s*=\s*["'][^"']*\bpornstarsWrapper\b[^"']*["'])[^>]*>/ig;
    var actorContainerMatch;
    while ((actorContainerMatch = actorContainerRe.exec(sourceHtml)) !== null) {
        var actorStart = actorContainerMatch.index;
        var actorTail = sourceHtml.substring(actorStart);
        var actorLinks = /<a\b[^>]*href=["']([^"']*(?:\/model\/|\/pornstar\/)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/ig;
        var actorMatch;
        var actorCountBefore = actorNames.length;

        while ((actorMatch = actorLinks.exec(actorTail)) !== null) {
            var actorName = phText(actorMatch[2]);
            if (!actorName) {
                var actorTag = actorMatch[0].substring(0, actorMatch[0].indexOf(">") + 1);
                actorName = phText(phAttr(actorTag, "title"));
            }
            if (actorName) addProfile(actorMatch[1], actorName, "actor");

            /* 防止扫描到演员容器之后的其它页面链接。 */
            if (actorMatch.index > 30000) break;
        }
        if (actorNames.length > actorCountBefore) break;
    }

    if (!variables.profileUrl && actorNames.length) {
        variables.profileUrl = variables["profileUrl:" + actorNames[0]] || "";
    }

    try {
        java.log("[Pornhub人物解析] usernameWrapper=" + usernameBlockCount +
            " uploader=" + (uploaderName || "无") +
            " actors=" + actorNames.length + " actorNames=" + actorNames.join(", "));
    } catch (ignored) {}

    return {uploaderName:uploaderName, actorNames:actorNames, names:names, variables:variables};
}
function PH_getBookAuthor(html, url) {
    if (/\/(?:model|pornstar)\//i.test(url)) return "";
    var links = PH_extractProfileLinks(html);
    return links.names.length ? links.names[0] :
        (phClassText(html, "usernameWrapper") ||
         phClassText(html, "usernameWrap") ||
         phClassText(html, "usernameLink"));
}

function PH_getTocUrl(url) {
    var u = PH_resolveUrl(url);
    if (/\/channels\/[^\/?#]+$/i.test(u)) return u.replace(/\/$/, "") + "/videos";
    if (/\/(?:model|pornstar)\/[^\/?#]+$/i.test(u)) return phGetModelVideosUrl(u);
    return u;
}

function getBookInfo(book) {
    var originalUrl = String(book && book.bookUrl || "");
    var url = PH_resolveUrl(originalUrl);
    if (!url) throw "Pornhub：作品地址为空";
    var html = PH_requestHtml(url);
    var isActor = /\/(?:model|pornstar)\//i.test(url);
    var isChannel = /\/channels\//i.test(url);
    var name = PH_profileOrChannelName(html, url) || String(book.name || "");
    var cover = PH_getBookCover(html, url) || String(book.coverUrl || "");
    var intro = PH_getBookIntro(html) || String(book.intro || "");
    var profileLinks = isActor
        ? {uploaderName: "", actorNames: [], names: [], variables: {}}
        : PH_extractProfileLinks(html);
    /* 与 MissAV 测试源保持字段分工：author 只放上传者，演员名单独放入 kind。 */
    var author = profileLinks.uploaderName ||
        (PH_getBookAuthor(html, url) || String(book.author || ""));
    var existingKind = String(book.kind || (isActor ? "演员主页" : isChannel ? "频道主页" : "视频")).trim();
    var actorKind = profileLinks.actorNames.length
        ? "演员: " + profileLinks.actorNames.join(", ")
        : "";
    var kind = [actorKind, existingKind].filter(function(value) { return !!value; }).join(" | ");
    try {
        java.log("[Pornhub作品详情] author=" + (author || "无") +
            " actors=" + profileLinks.actorNames.length +
            " kind=" + kind);
    } catch (ignored) {}
    var tocUrl = PH_getTocUrl(url);
    if (!name) name = isActor ? "演员主页" : isChannel ? "频道主页" : "Pornhub 视频";
    return {
        name: name,
        author: author,
        coverUrl: cover,
        intro: intro,
        kind: kind,
        variable: profileLinks.variables,
        tocUrl: tocUrl
    };
}

function PH_hasNextPage(html, currentPage) {
    var nextPage = (parseInt(currentPage, 10) || 1) + 1;
    var escaped = String(nextPage);
    var re = new RegExp("[?&]page=" + escaped + "(?:&|[\"'<>#]|$)", "i");
    return re.test(String(html || "")) || /rel=[\\\"']next[\\\"']/i.test(String(html || ""));
}

function getChapters(book) {
    var bookUrl = PH_resolveUrl(String(book && book.bookUrl || ""));
    var tocUrl = PH_resolveUrl(String(book && book.tocUrl || bookUrl));
    if (!tocUrl) throw "Pornhub：目录地址为空";

    if (/view_video\.php\?viewkey=/i.test(bookUrl)) {
        return [{
            title: String(book.name || "在线播放"),
            url: bookUrl
        }];
    }

    tocUrl = PH_getTocUrl(tocUrl);
    var chapters = [];
    var seen = {};
    var maxPages = 10;
    var isActorOrChannel = /\/(?:model|pornstar)\/|\/channels\//i.test(tocUrl);

    for (var pageNo = 1; pageNo <= (isActorOrChannel ? maxPages : 1); pageNo++) {
        var pageUrl = PH_pageUrl(tocUrl, pageNo);
        var html = PH_requestHtml(pageUrl);
        var videos = phVideoItems(html);
        var added = 0;

        for (var i = 0; i < videos.length; i++) {
            var item = videos[i];
            var chapterUrl = PH_resolveUrl(item.url);
            if (!chapterUrl || seen[chapterUrl]) continue;
            seen[chapterUrl] = true;
            chapters.push({
                title: String(item.name || "视频 " + (chapters.length + 1)),
                url: chapterUrl
            });
            added++;
        }

        java.log("[Pornhub纯JS目录] page=" + pageNo + " added=" + added);
        if (!isActorOrChannel || !added || !PH_hasNextPage(html, pageNo)) break;
        if (pageNo === maxPages) java.log("[Pornhub纯JS目录] 达到单次目录抓取上限 " + maxPages + " 页");
    }

    if (!chapters.length) throw "Pornhub：当前页面没有解析到视频目录";
    return chapters;
}

function PH_findVideoValue(block, key) {
    var token = '"' + key + '"';
    var pos = block.indexOf(token);
    if (pos < 0) {
        token = "'" + key + "'";
        pos = block.indexOf(token);
    }
    if (pos < 0) return "";
    pos = block.indexOf(":", pos + token.length);
    if (pos < 0) return "";
    pos++;
    while (pos < block.length && block.charAt(pos) <= " ") pos++;
    var quote = block.charAt(pos);
    if (quote !== '"' && quote !== "'") return "";
    var start = pos + 1;
    var end = start;
    while (end < block.length) {
        if (block.charAt(end) === quote && block.charAt(end - 1) !== "\\") break;
        end++;
    }
    return end < block.length ? block.substring(start, end) : "";
}

function PH_findVideoNumber(block, key) {
    var token = '"' + key + '"';
    var pos = block.indexOf(token);
    if (pos < 0) {
        token = "'" + key + "'";
        pos = block.indexOf(token);
    }
    if (pos < 0) return "";
    pos = block.indexOf(":", pos + token.length);
    if (pos < 0) return "";
    var match = block.substring(pos + 1).match(/^\s*(-?\d+(?:\.\d+)?)/);
    return match ? match[1] : "";
}

function PH_cleanVideoUrl(url) {
    return String(url || "").split("\\/").join("/").split("&amp;").join("&").split("\\u0026").join("&");
}

function PH_videoQuality(video) {
    var height = parseInt(video.height || "0", 10) || 0;
    var quality = String(video.quality || "");
    if (!height) {
        var urlMatch = String(video.url || "").match(/(?:^|[/_])(\d{3,4})P(?:[_/.?]|$)/i);
        if (urlMatch) height = parseInt(urlMatch[1], 10) || 0;
    }
    if (!height) {
        var qualityMatch = quality.match(/(\d{3,4})\s*P?/i);
        if (qualityMatch) height = parseInt(qualityMatch[1], 10) || 0;
    }
    if (height >= 2160) return "4K";
    if (height >= 1000) return "1080P";
    if (height >= 700) return "720P";
    if (height >= 450) return "480P";
    if (height >= 200) return "240P";
    return "";
}

function PH_extractVideoDefinitions(html) {
    var out = [];
    var pos = Math.max(0, String(html || "").indexOf("mediaDefinitions"));
    var count = 0;
    while (pos < html.length && count < 100) {
        var marker = html.indexOf("videoUrl", pos);
        if (marker < 0) break;
        var left = Math.max(0, marker - 500);
        var right = Math.min(html.length, marker + 1000);
        var block = html.substring(left, right);
        var url = PH_cleanVideoUrl(PH_findVideoValue(block, "videoUrl"));
        if (url) {
            var format = String(PH_findVideoValue(block, "format") || "").toLowerCase();
            var quality = PH_findVideoValue(block, "quality");
            var height = PH_findVideoValue(block, "height") || PH_findVideoNumber(block, "height");
            if (url.indexOf(".m3u8") >= 0) format = "hls";
            if (url.indexOf(".mp4") >= 0) format = "mp4";
            out.push({url:url,format:format,quality:quality,height:height});
        }
        pos = marker + 8;
        count++;
    }
    return out;
}

function PH_qualityRank(label) {
    if (label === "4K") return 2160;
    if (label === "1080P") return 1080;
    if (label === "720P") return 720;
    if (label === "480P") return 480;
    if (label === "240P") return 240;
    return 0;
}

function PH_extractPlayback(html, pageUrl) {
    var definitions = PH_extractVideoDefinitions(html);
    var qualities = [];
    java.log("[PH纯JS播放] mediaDefinitions候选数量：" + definitions.length);

    for (var i = 0; i < definitions.length; i++) {
        var item = definitions[i];
        var label = PH_videoQuality(item);
        var url = PH_cleanVideoUrl(item.url);
        if (!label || !url || url.indexOf(".m3u8") < 0) continue;
        url = PH_resolveUrl(url);
        var exists = false;
        for (var j = 0; j < qualities.length; j++) {
            if (qualities[j].label === label) { exists = true; break; }
        }
        if (!exists) qualities.push({label:label,url:url});
    }

    qualities.sort(function(a,b){return PH_qualityRank(b.label)-PH_qualityRank(a.label);});
    var sources = [];
    var referer = PH_resolveUrl(pageUrl);
    for (var k = 0; k < qualities.length; k++) {
        sources.push({
            label: qualities[k].label,
            url: qualities[k].url,
            headers: {
                "Referer": referer,
                "User-Agent": PH_UA
            }
        });
    }
    if (!sources.length) throw "Pornhub：没有提取到有效的 HLS 清晰度地址";
    return "LEGADO_VIDEO_QUALITY_V1:" + JSON.stringify({sources:sources});
}

function getContent(chapter, book, nextChapterUrl) {
    var pageUrl = PH_resolveUrl(String(chapter && chapter.url || book && book.bookUrl || ""));
    if (!pageUrl) throw "Pornhub：播放页面地址为空";
    var html = PH_requestHtml(pageUrl);
    return PH_extractPlayback(html, pageUrl);
}


/* 原 Pornhub JSON jsLib：线路池、域名映射、验证识别及视频/演员/频道解析函数。 */

/* =====================================================
 * Pornhub 动态线路核心
 * 线路来源：phLines / ph_lines
 * 当前线路：ph_base
 * 不使用任何固定旧线路
 * ===================================================== */

/* 安全读取持久化变量 */
function PH_getStore(key){
    var v = '';
    try{
        if(typeof java !== 'undefined' && java && typeof java.get === 'function'){
            v = java.get(key);
        }
    }catch(e){}
    if(v === null || typeof v === 'undefined' || String(v) === ''){
        try{
            if(typeof source !== 'undefined' && source && typeof source.get === 'function'){
                v = source.get(key);
            }
        }catch(e){}
    }
    return v;
}

/* 解析动态线路池 */
function PH_dynamicLines(){
    var raw = null;
    var arr = [];
    var i;

    try{
        if(typeof phLines !== 'undefined' && phLines){
            raw = phLines;
        }
    }catch(e){}

    if(!raw){
        try{
            if(typeof ph_lines !== 'undefined' && ph_lines){
                raw = ph_lines;
            }
        }catch(e){}
    }

    if(!raw) raw = PH_getStore('phLines');
    if(!raw) raw = PH_getStore('ph_lines');

    if(!raw) return arr;

    /* JSON 字符串 */
    if(typeof raw === 'string'){
        var s = String(raw).trim();
        if(!s) return arr;

        try{
            raw = JSON.parse(s);
        }catch(e){
            raw = s.split(/[\r\n,;，；]+/);
        }
    }

    /* 对象包装 */
    if(raw && !Array.isArray(raw) && typeof raw === 'object'){
        try{
            raw = raw.urls || raw.lines || raw.data ||
                  raw.list || raw.items || [];
        }catch(e){
            raw = [];
        }
    }

    /* Java List / JS Array */
    try{
        for(i = 0; i < raw.length; i++){
            var item = raw[i];
            var u = '';

            if(typeof item === 'string'){
                u = item;
            }else if(item){
                u = item.url || item.domain || item.host ||
                    item.baseUrl || item.base || '';
            }

            u = String(u || '').trim();
            if(!u) continue;

            if(!/^https?:\/\//i.test(u)){
                u = 'https://' + u;
            }

            var m = u.match(/^(https?:\/\/[^\/?#]+)/i);
            if(!m) continue;

            u = m[1].replace(/\/+$/,'');
            var exists = false;

            for(var j = 0; j < arr.length; j++){
                if(arr[j].toLowerCase() === u.toLowerCase()){
                    exists = true;
                    break;
                }
            }

            if(!exists) arr.push(u);
        }
    }catch(e){}

    return arr;
}

/* 统一当前线路 */
function phBase(){
    var b = '';

    try{
        b = String(PH_getStore('ph_base') || '').trim();
    }catch(e){}

    if(b){
        if(!/^https?:\/\//i.test(b)) b = 'https://' + b;
        var m = b.match(/^(https?:\/\/[^\/?#]+)/i);
        if(m) return m[1].replace(/\/+$/,'');
    }

    var lines = PH_dynamicLines();
    if(lines.length > 0) return lines[0];

    /* 不再回退到旧的硬编码线路 */
    return '';
}

/* 判断域名是否属于动态线路池 */
function PH_isDynamicHost(host){
    host = String(host || '').toLowerCase().replace(/:\d+$/,'');
    if(!host) return false;

    var lines = PH_dynamicLines();

    for(var i = 0; i < lines.length; i++){
        var m = String(lines[i]).match(/^https?:\/\/([^\/?#]+)/i);
        if(!m) continue;

        var h = String(m[1]).toLowerCase().replace(/:\d+$/,'');
        if(h === host) return true;
    }

    return false;
}

/* URL 修正：仅映射动态线路池内的域名 */
function phAbsUrl(u){
    u = String(u || '').trim();
    if(!u) return '';

    var root = phBase();

    if(/^https?:\/\//i.test(u)){
        var m = u.match(/^(https?:\/\/)([^\/?#]+)([\s\S]*)$/i);
        if(!m) return u;

        var host = String(m[2]).toLowerCase().replace(/:\d+$/,'');

        if(PH_isDynamicHost(host) && root){
            return root + (m[3] || '');
        }

        /* 外部 CDN、图片和其他外链保持原样 */
        return u;
    }

    if(/^\/\//.test(u)){
        return 'https:' + u;
    }

    if(!root) return u;

    if(u.charAt(0) !== '/') u = '/' + u;
    return root + u;
}

/* Cloudflare / 访问验证页识别 */

/* =====================================================
 * Pornhub 页面验证分类
 * 访问确认页与 Cloudflare 挑战页分开识别
 * ===================================================== */

/* 识别 Pornhub 自身的访问确认页 */
function PH_isEnterPage(html){
    var s=String(html||'');

    if(!s)return false;

    return (
        /请点击.{0,12}继续.{0,12}访问/i.test(s) ||
        /Please click.{0,30}Continue/i.test(s) ||
        /bookmark the site or visit.{0,30}\/enter/i.test(s) ||
        /["']\/enter["']/i.test(s) ||
        /继续访问[\s\S]{0,300}Continue/i.test(s)
    );
}

/* Pornhub KEY 验证页：需要浏览器执行 JavaScript 设置会话 Cookie */
function PH_isKeyChallenge(html){
    var s=String(html||'');
    if(!s)return false;
    return (
        /leastFactor\s*\(/i.test(s) ||
        /document\.cookie\s*=\s*["']KEY=/i.test(s) ||
        /(?:^|[;\s])KEY=|KEY\s*\+/i.test(s) && /Loading\.\.\.|document\.location\.reload/i.test(s)
    );
}

/* 只识别 Cloudflare 挑战页面 */
function PH_isCloudflare(html){
    var s=String(html||'');

    if(!s)return false;

    /* KEY 验证有独立识别函数，不能误归类为 Cloudflare */
    return (
        /cf-chl-|challenge-platform/i.test(s) ||
        /Just a moment/i.test(s) ||
        /Checking your browser/i.test(s) ||
        /Enable JavaScript and cookies/i.test(s) ||
        /__cf_chl_tk|cf_clearance/i.test(s)
    );
}

/* 站点维护页不是验证页，单独分类 */
function PH_isMaintenance(html){return /站点维护中|请访问其他站点或者线路/i.test(String(html||''));}

/* 统一返回验证类型，便于日志和用户提示 */
function PH_challengeType(html){
    var s=String(html||'');
    if(!s)return 'empty';
    if(PH_isMaintenance(s))return 'Maintenance';
    if(PH_isKeyChallenge(s))return 'KEY';
    if(PH_isCloudflare(s))return 'Cloudflare';
    if(/x-index-auth/i.test(s))return '站内访问验证';
    if(PH_isEnterPage(s))return '站内继续访问页';
    return '';
}

function PH_isChallenge(html){
    var s=String(html||'');
    if(!s)return true;
    var type=PH_challengeType(s);
    return !!type && type !== '站内继续访问页' && type !== 'Maintenance';
}

function phDecode(s){
    return String(s||'')
        .replace(/&nbsp;|&#160;/gi,' ')
        .replace(/&amp;/gi,'&')
        .replace(/&quot;/gi,'"')
        .replace(/&#39;|&apos;/gi,"'")
        .replace(/&lt;/gi,String.fromCharCode(60))
        .replace(/&gt;/gi,String.fromCharCode(62))
        .replace(/&#(\d+);/g,function(a,n){
            return String.fromCharCode(parseInt(n,10));
        })
        .replace(/&#x([0-9a-f]+);/gi,function(a,n){
            return String.fromCharCode(parseInt(n,16));
        });
}

function phText(s){
    return phDecode(
        String(s||'')
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'')
        .replace(/<!--[\s\S]*?-->/g,'')
        .replace(/<br\s*\/?>/gi,' ')
        .replace(/<[^>]*>/g,' ')
    ).replace(/[\r\n\t]+/g,' ').replace(/\s+/g,' ').trim();
}

function phEsc(s){
    return String(s==null?'':s)
        .replace(/&/g,'&amp;')
        .replace(/"/g,'&quot;')
        .replace(/</g,'&lt;')
        .replace(/>/g,'&gt;')
        .replace(/'/g,'&#39;');
}

function phAttr(tag,key){
    var re=new RegExp(
        '(?:^|\\s)'+key+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))',
        'i'
    );
    var m=String(tag||'').match(re);
    return m?phDecode(m[1]||m[2]||m[3]||''):'';
}

function phHasClass(tag,cls){
    var c=phAttr(tag,'class');
    return new RegExp('(^|\\s)'+cls+'(\\s|$)','i').test(c);
}

function phBlocks(html,tag,cls){
    html=String(html||'');
    var out=[];
    var re=new RegExp('<'+tag+'\\b[^>]*>','ig');
    var m;

    while((m=re.exec(html))!==null){
        if(!phHasClass(m[0],cls))continue;

        var start=m.index;
        var token=new RegExp('<\\/?'+tag+'\\b[^>]*>','ig');
        token.lastIndex=re.lastIndex;

        var depth=1,x,end=-1;

        while((x=token.exec(html))!==null){
            if(/^<\//.test(x[0]))depth--;
            else if(!/\/>$/.test(x[0]))depth++;

            if(depth===0){
                end=token.lastIndex;
                break;
            }
        }

        if(end>start){
            out.push(html.substring(start,end));
            re.lastIndex=end;
        }
    }

    return out;
}

function phAnchor(block,pattern){
    var re=/<a\b[^>]*>/ig,m;

    while((m=re.exec(String(block||'')))!==null){
        var h=phAttr(m[0],'href');

        if(h&&(!pattern||pattern.test(h))){
            return {
                tag:m[0],
                href:h,
                title:phAttr(m[0],'title'),
                pos:m.index
            };
        }
    }

    return null;
}

/* ==========================================================
   图片封面提取
   ========================================================== */

function phImage(block){
    var h=String(block||'');
    var imgs=[];
    var re=/<img\b[^>]*>/ig;
    var m;

    while((m=re.exec(h))!==null){
        imgs.push(m[0]);
    }

    function validImage(url){
        url=String(url||'').trim();

        if(!url)return false;
        if(/^data:image\//i.test(url))return false;
        if(/^javascript:/i.test(url))return false;
        if(/^about:/i.test(url))return false;
        if(/^blob:/i.test(url))return false;

        return true;
    }

    function getImage(tag,keys){
        for(var k=0;k<keys.length;k++){
            var value=phAttr(tag,keys[k]);

            if(validImage(value)){
                return phAbsUrl(value);
            }
        }

        return '';
    }

    var videoThumb=null;
    var pornstarThumb=null;
    var firstImg=null;

    for(var i=0;i<imgs.length;i++){
        var tag=imgs[i];

        if(!firstImg)firstImg=tag;

        if(!videoThumb&&phHasClass(tag,'videoThumb')){
            videoThumb=tag;
        }

        if(!pornstarThumb&&phHasClass(tag,'pornstarThumb')){
            pornstarThumb=tag;
        }
    }

    if(videoThumb){
        var videoCover=getImage(videoThumb,[
            'src',
            'data-path',
            'data-src',
            'data-lazy-src',
            'data-original',
            'data-mediumthumb',
            'data-thumb_url',
            'data-thumb_url_small',
            'data-thumb'
        ]);

        if(videoCover)return videoCover;
    }

    var linkRe=/<a\b[^>]*>/ig;
    var linkMatch;

    while((linkMatch=linkRe.exec(h))!==null){
        var linkTag=linkMatch[0];

        if(!phHasClass(linkTag,'imageLink'))continue;

        var poster=phAttr(linkTag,'data-poster');

        if(validImage(poster)){
            return phAbsUrl(poster);
        }

        poster=phAttr(linkTag,'data-src');

        if(validImage(poster)){
            return phAbsUrl(poster);
        }
    }

    if(pornstarThumb){
        var pornstarCover=getImage(pornstarThumb,[
            'data-thumb_url',
            'data-src',
            'src',
            'data-path',
            'data-original',
            'data-lazy-src'
        ]);

        if(pornstarCover)return pornstarCover;
    }

    if(firstImg){
        var oldCover=getImage(firstImg,[
            'data-mediumthumb',
            'data-thumb_url',
            'data-thumb_url_small',
            'data-path',
            'data-lazy-src',
            'data-original',
            'data-src',
            'data-thumb',
            'src'
        ]);

        if(oldCover)return oldCover;
    }

    return '';
}

function phClassHtml(block,cls){
    var re=/<([a-z0-9]+)\b[^>]*>/ig,m;

    while((m=re.exec(String(block||'')))!==null){
        if(!phHasClass(m[0],cls))continue;

        var tag=m[1];
        var start=m.index;
        var tok=new RegExp('<\\/?'+tag+'\\b[^>]*>','ig');
        tok.lastIndex=re.lastIndex;

        var d=1,x;

        while((x=tok.exec(block))!==null){
            if(/^<\//.test(x[0]))d--;
            else if(!/\/>$/.test(x[0]))d++;

            if(d===0){
                return block.substring(start,tok.lastIndex);
            }
        }
    }

    return '';
}

function phClassText(block,cls){
    return phText(phClassHtml(block,cls));
}

function phFirstClassText(block,cls){
    var x=phClassHtml(block,cls);
    return x?phText(x):'';
}

/* ==========================================================
   新版视频列表
   ========================================================== */

function phMobileVideoItems(html){
    var blocks=phBlocks(html,'div','videoWrapper');
    var out=[],seen={};

    for(var i=0;i<blocks.length;i++){
        var b=blocks[i];

        if(!/js-video-element/i.test(b))continue;

        var a=phAnchor(b,/view_video\.php\?viewkey=/i);
        if(!a)continue;

        var url=phAbsUrl(a.href);
        if(!url||seen[url])continue;

        var title='';
        var titleAnchor=/<a\b[^>]*class=["'][^"']*thumbnailTitle[^"']*["'][^>]*>[\s\S]*?<\/a>/i.exec(b);

        if(titleAnchor)title=phText(titleAnchor[0]);
        if(!title)title=phFirstClassText(b,'vidTitleWrapper');
        if(!title)title=phFirstClassText(b,'title');
        if(!title)title=a.title;

        if(!title){
            var im=b.match(/<img\b[^>]*>/i);
            if(im)title=phAttr(im[0],'alt');
        }

        title=phText(title);
        if(!title)continue;

        seen[url]=1;

        var duration=phClassText(b,'time');

        if(!duration){
            duration=phClassText(b,'duration');
        }

        var views=phClassText(b,'videoViews');

        if(!views){
            views=phClassText(b,'views');
        }

        var author=phClassText(b,'uploaderLink');

        if(!author){
            author=phClassText(b,'performerNameInfo');
        }

        var intro=[author,duration,views]
            .filter(function(x){return !!x;})
            .join(' · ');

        var cover=phImage(b);

        if(!cover){
            java.log('[PH封面] 新版视频卡片没有提取到封面：'+url);
        }

        out.push({
            name:title,
            url:url,
            cover:cover,
            intro:intro
        });
    }

    return out;
}

function phVideoItems(html){
    html=String(html||'');

    var all=phMobileVideoItems(html);
    var out=[],seen={};

    for(var i=0;i<all.length;i++){
        var x=all[i];

        if(!x.url||seen[x.url])continue;

        seen[x.url]=1;
        out.push(x);
    }

    return out;
}

/* ==========================================================
   新版演员列表
   ========================================================== */

function phMobileModelItems(html){
    var blocks=phBlocks(html,'div','pornstarWrap');
    var out=[],seen={};

    for(var i=0;i<blocks.length;i++){
        var b=blocks[i];

        if(!/performerCard/i.test(b))continue;

        var a=phAnchor(b,/\/(?:model|pornstar)\//i);
        if(!a)continue;

        var url=phAbsUrl(a.href);
        if(!url||seen[url])continue;

        var name=phClassText(b,'performerNameInfo');

        if(!name)name=phClassText(b,'performerCardName');
        if(!name)name=phText(a.title);

        name=phText(name);
        if(!name)continue;

        var img='';
        var im=b.match(/<img\b[^>]*class=["'][^"']*pornstarThumb[^"']*["'][^>]*>/i);

        if(im){
            img=phAttr(im[0],'data-thumb_url')||
                phAttr(im[0],'data-src')||
                phAttr(im[0],'src');
        }

        if(!img)img=phImage(b);

        var intro=phClassText(b,'performerVideosViewsCount');

        seen[url]=1;

        out.push({
            name:name,
            url:url,
            cover:phAbsUrl(img),
            intro:intro
        });
    }

    return out;
}

/* ==========================================================
   旧版演员列表
   ========================================================== */

function phOldModelItems(html){
    var blocks=phBlocks(html,'div','wrap');
    var out=[],seen={};

    for(var i=0;i<blocks.length;i++){
        var b=blocks[i];

        if(!/performerCardName|modelName/i.test(b))continue;

        var a=phAnchor(b,/\/(?:model|pornstar)\//i);
        if(!a)continue;

        var url=phAbsUrl(a.href);
        if(!url||seen[url])continue;

        var name=phClassText(b,'modelName')||
            phClassText(b,'performerCardName');

        if(!name)name=phText(a.title);

        name=phText(name);
        if(!name)continue;

        seen[url]=1;

        var intro=[
            phClassText(b,'videosNumber'),
            phClassText(b,'viewsNumber')
        ].filter(function(x){return !!x;}).join(' · ');

        out.push({
            name:name,
            url:url,
            cover:phAbsUrl(phImage(b)),
            intro:intro
        });
    }

    return out;
}

function phModelItems(html){
    html=String(html||'');

    var all=phMobileModelItems(html).concat(phOldModelItems(html));
    var out=[],seen={};

    for(var i=0;i<all.length;i++){
        var x=all[i];

        if(!x.url||seen[x.url])continue;

        seen[x.url]=1;
        out.push(x);
    }

    return out;
}

/* ==========================================================
   频道列表解析
   ========================================================== */

function phChannelItems(html){
    var blocks=phBlocks(html,'div','channelsListWrapper');
    var out=[],seen={};

    for(var i=0;i<blocks.length;i++){
        var b=blocks[i];
        var a=phAnchor(b,/\/channels\/[^\/?#]+/i);

        if(!a)continue;

        var url=phAbsUrl(a.href).replace(/\/+$/,'');
        if(!url||seen[url])continue;

        var name=phClassText(b,'channelNameWrapper');

        if(!name)name=phClassText(b,'usernameLink');
        if(!name)name=phAttr(a.tag,'title');

        if(!name){
            var im=b.match(/<img\b[^>]*>/i);
            if(im)name=phAttr(im[0],'alt');
        }

        name=phText(name);
        if(!name)continue;

        var info=phBlocks(b,'li','info');
        var stats={subscribe:'',videos:'',views:''};

        for(var j=0;j<info.length;j++){
            var item=info[j];
            var span=item.match(/<span\b[^>]*>([\s\S]*?)<\/span>/i);
            var value=span?phText(span[1]):'';
            var label=span?phText(item.replace(span[0],'')):phText(item);

            if(/订阅者|subscribers?/i.test(label)){
                stats.subscribe=value;
            }else if(/视频播放量|video\s*views|views/i.test(label)){
                stats.views=value;
            }else if(/视频|videos?/i.test(label)){
                stats.videos=value;
            }
        }

        seen[url]=1;

        out.push({
            name:name,
            url:url,
            cover:phAbsUrl(phImage(b)),
            stats:stats
        });
    }

    return out;
}

/* ==========================================================
   频道主页名称
   ========================================================== */

function phChannelName(html){
    html=String(html||'');

    var name=phClassText(html,'channelName');

    if(!name)name=phClassText(html,'usernameLink');

    if(!name){
        var m=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
        if(m)name=phText(m[1]);
    }

    if(!name){
        var m2=html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);

        if(m2)name=phText(m2[1]).replace(/\s*[-|].*$/,'');
    }

    return phText(name);
}

/* ==========================================================
   频道主页头像
   ========================================================== */

function phChannelCover(html){
    html=String(html||'');

    var avatar=phClassHtml(html,'avatar');
    var img=avatar?phImage(avatar):'';

    if(!img){
        var m=html.match(/<img\b[^>]*(?:class=["'][^"']*(?:channel|avatar)[^"']*["']|alt=["'][^"']*["'])[^>]*>/i);

        if(m){
            img=phAttr(m[0],'data-src')||phAttr(m[0],'src');
        }
    }

    if(!img)img=phGetMeta(html,'og:image');

    return img?phAbsUrl(img):'';
}

/* ==========================================================
   通用列表输出
   ========================================================== */

function phToList(items){
    if(!items||!items.length)return '';

    var s='<ul>';

    for(var i=0;i<items.length;i++){
        var x=items[i];
        var itemUrl=phAbsUrl(x.url);

        s+='<li><a href="'+phEsc(itemUrl)+'">';

        if(x.cover){
            s+='<img src="'+phEsc(x.cover)+'"/>';
        }

        s+='<span>'+phEsc(x.name)+'</span>';
        s+='<small>'+phEsc(x.intro||'')+'</small>';
        s+='</a></li>';
    }

    return s+'</ul>';
}

function phParseVideos(html){
    return phToList(phVideoItems(html));
}

function phParseModels(html){
    return phToList(phModelItems(html));
}

/* ==========================================================
   频道列表输出
   ========================================================== */

function phParseChannels(html){
    var items=phChannelItems(html);

    if(!items||items.length===0){
        return '';
    }

    var s='<ul>';

    for(var i=0;i<items.length;i++){
        var x=items[i];
        var st=x.stats||{};

        s+='<li>';
        s+='<a href="'+phEsc(x.url)+'">';

        if(x.cover){
            s+='<img src="'+phEsc(x.cover)+'"/>';
        }

        s+='<span>'+phEsc(x.name)+'</span>';
        s+='</a>';

        var subscribe=String(st.subscribe||'').trim();
        var videos=String(st.videos||'').trim();

        if(subscribe||videos){
            var info='';

            if(subscribe){
                info+=subscribe+' 订阅者';
            }

            if(videos){
                if(info)info+=' · ';
                info+=videos+' 视频';
            }

            s+='<small class="ph-kind">'+phEsc(info)+'</small>';
        }

        s+='</li>';
    }

    s+='</ul>';

    return s;
}

/* ==========================================================
   演员作品地址备用生成
   ========================================================== */

function phGetModelVideosUrl(url){
    var u=phAbsUrl(url).replace(/\/+$/,'');

    u=u.split('?')[0].split('#')[0].replace(/\/+$/,'');

    if(!u)return '';

    if(/\/(?:model|pornstar)\/[^\/]+\/videos(?:\/upload)?$/i.test(u)){
        return u;
    }

    var pornstarMatch=u.match(/^(.*\/pornstar\/[^\/]+)$/i);

    if(pornstarMatch){
        var pornstarBase=pornstarMatch[1];

        if(/\/ksu-colt$/i.test(pornstarBase)){
            return pornstarBase+'/videos/upload';
        }

        return pornstarBase+'/videos';
    }

    var modelMatch=u.match(/^(.*\/model\/[^\/]+)$/i);

    if(modelMatch){
        return modelMatch[1]+'/videos';
    }

    return u+'/videos';
}

/* ==========================================================
   页面元信息
   ========================================================== */

function phGetMeta(html,key){
    var re=/<meta\b[^>]*>/ig,m;

    while((m=re.exec(String(html||'')))!==null){
        var t=m[0];
        var k=phAttr(t,'property')||phAttr(t,'name');

        if(k.toLowerCase()===String(key).toLowerCase()){
            return phAttr(t,'content');
        }
    }

    return '';
}

function phModelName(html){
    return phClassText(html,'performerNameInfo')||
        phClassText(html,'modelName')||
        phClassText(html,'performerCardName');
}

function phPageTitle(html){
    var m=String(html||'').match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);

    return m?phText(m[1]):'';
}

/* ==========================================================
Pornhub 动态线路测速
线路来源：PH_dynamicLines()
验证识别：PH_isChallenge()
当前线路：ph_base
不使用固定旧线路
========================================================== */

function PHSPEED(jv){

function log(msg){
    try{
        if(typeof java.log==='function'){
            java.log('[PH动态测速] '+String(msg));
        }
    }catch(e){}
}

function toast(msg){
    try{
        java.toast(String(msg));
    }catch(e){}
}

function put(key,value){
    value=String(value);

    try{
        java.put(key,value);
    }catch(e){}

    try{
        source.put(key,value);
    }catch(e){}
}

function get(key){
    var v='';

    try{
        v=java.get(key);
    }catch(e){}

    if(v===null||typeof v==='undefined'||String(v)===''){
        try{
            v=source.get(key);
        }catch(e){}
    }

    return v==null?'':String(v);
}

function getBody(response){
    if(!response)return '';

    try{
        if(typeof response.body==='function'){
            return String(response.body()||'');
        }
    }catch(e){}

    try{
        return String(response.body||response||'');
    }catch(e){}

    return '';
}

/* 只读取发布页保存的动态线路 */
var lines=[];

try{
    lines=PH_dynamicLines();
}catch(e){
    log('读取动态线路失败：'+e);
}

if(!lines||!lines.length){
    toast('⚠️ 动态线路池为空，请先获取发布页线路');
    log('没有读取到 ph_lines');
    return;
}

/* 再次标准化和去重 */
var ds=[];

for(var i=0;i<lines.length;i++){

    var d=String(lines[i]||'').trim();

    if(!d)continue;

    if(!/^https?:\/\//i.test(d)){
        d='https://'+d;
    }

    var m=d.match(/^(https?:\/\/[^\/?#]+)/i);

    if(!m)continue;

    d=m[1].replace(/\/+$/,'');

    var exists=false;

    for(var j=0;j<ds.length;j++){
        if(ds[j].toLowerCase()===d.toLowerCase()){
            exists=true;
            break;
        }
    }

    if(!exists){
        ds.push(d);
    }
}

if(!ds.length){
    toast('❌ 动态线路格式无效');
    return;
}

toast('⚡ 开始测试 '+ds.length+' 条动态线路…');

log('动态线路数量：'+ds.length);

var ms=[];
var okCount=0;

/* 并行测速：ajaxTestAll 同时测全部，单条超时 6 秒；无此接口回退短超时串行 */
var testUrls=[];
for(var t=0;t<ds.length;t++){
    var host=ds[t].replace(/^https?:\/\//i,'');
    var keyCookie=String(get('ph_key_cookie_'+host)||'');
    var testUrl=ds[t]+'/enter';
    if(keyCookie){
        testUrl+=',{"headers":{"Cookie":'+JSON.stringify(keyCookie)+'}}';
    }
    testUrls.push(testUrl);
}
var testResponses=null;
if(testUrls.length&&typeof java.ajaxTestAll==='function'){
    try{
        testResponses=java.ajaxTestAll(testUrls,6000,true);
    }catch(allError){
        testResponses=null;
        log('并行测速失败，回退串行：'+allError);
    }
}

for(var k=0;k<ds.length;k++){

    var url=ds[k]+'/enter';
    var begin=new Date().getTime();
    var elapsed=999999;
    var body='';
    var valid=false;
    var reason='';

    try{

        var response=null;

        if(testResponses){
            response=testResponses[k];
            try{
                var ct=parseInt(response.callTime(),10);
                if(!isNaN(ct))elapsed=ct>0?ct:999999;
            }catch(ctError){}
            if(elapsed>=999999)throw '并行测速无响应';
        }else{
            var host2=ds[k].replace(/^https?:\/\//i,'');
            var keyCookie2=String(get('ph_key_cookie_'+host2)||'');
            var speedHeaders={
                'User-Agent':'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
            };
            if(keyCookie2)speedHeaders['Cookie']=keyCookie2;
            response=java.connect(url,JSON.stringify(speedHeaders),6000);
            elapsed=new Date().getTime()-begin;
        }

        if(elapsed<1)elapsed=1;

        body=getBody(response);

        /* 空响应不能视为有效页面 */
        if(!body){
            reason='响应为空';
        }

        /* 调用 jsLib 已有的验证页识别函数 */
        else if(PH_isChallenge(body)){
            reason='检测到验证页';
        }

        /* 排除常见错误页面 */
        else if(
            /service unavailable|bad gateway|gateway timeout|access denied|cloudflare challenge|error 52[0-9]|error 403/i.test(body)
        ){
            reason='错误页面';
        }

        /* 页面内容过短不能作为有效线路 */
        else if(body.length<=1000){
            reason='响应内容过短';
        }

        else{
            valid=true;
        }

    }catch(e){

        elapsed=new Date().getTime()-begin;
        reason='请求异常：'+String(e).substring(0,100);
    }

    if(valid){

        ms.push(elapsed);
        okCount++;

        put('ph_sp'+(k+1),elapsed+'ms');

        log(
            '线路'+(k+1)+' '+ds[k]+
            ' 有效，耗时：'+elapsed+
            'ms，响应长度：'+body.length
        );

    }else{

        ms.push(999999);

        put('ph_sp'+(k+1),'不可用');

        log(
            '线路'+(k+1)+' '+ds[k]+
            ' 不可用：'+reason+
            '，响应长度：'+body.length
        );
    }
}

/* 选择有效线路中响应最快的一条 */
if(okCount>0){

    var best=-1;

    for(var n=0;n<ms.length;n++){

        if(
            ms[n]<999999&&
            (best<0||ms[n]<ms[best])
        ){
            best=n;
        }
    }

    if(best>=0){

        put('ph_base',ds[best]);

        toast(
            '⚡ 最快线路：'+
            ds[best].replace(/^https?:\/\//i,'')+
            '，耗时 '+ms[best]+'ms'
        );

        log('已切换当前线路：'+ds[best]);

    }

}else{

    toast('✘ 所有动态线路均未通过检测，保留当前线路');

    log('全部线路测试失败，没有修改 ph_base');
}

try{
    java.reLoginView(false);
}catch(e){}

try{
    java.refreshExplore();
}catch(e){}

}
