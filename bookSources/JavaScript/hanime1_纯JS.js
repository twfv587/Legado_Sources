/**
 * hanime1 纯 JavaScript 单文件书源
 * 按发现页 explore(page, category) 接口实现分类、排行榜及七组标签筛选。
 * 详情、播放列表、画质解析和线路变量沿用原源 H1 系列解析逻辑。
 */
var config={
 bookSourceUrl:"https://www.hanime1.life",bookSourceName:"hanime1（纯JS）",bookSourceType:4,
 bookSourceGroup:"视频/纯JS",bookSourceComment:"按发现页标准接口恢复分类、排行榜、主分类及七组标签筛选；登录面板可获取最新线路、测速并切换域名。",
 header:JSON.stringify({"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36","Referer":"https://www.hanime1.life/"}),
 enabledCookieJar:true,enabledExplore:true,respondTime:180000,exploreUrl:[],bookUrlPattern:".*hanime[0-9a-z.-]*(/enter)?/watch\\?v=\\d+.*",concurrentRate:"1/1200",variableComment:"h1dom=当前线路域名(使用登录面板切换);h1sp1~4=各线路测速结果",loginUi:"@js:\nvar list = [];\nvar pub = String(java.get('h1pub') || source.get('h1pub') || 'https://x99dh.github.io/');\n\nlist.push({\n    \"name\": \"🌐 X99发布页地址\",\n    \"type\": \"text\",\n    \"default\": pub\n});\nlist.push({\n    \"name\": \"🧭 获取Hanime最新线路\",\n    \"type\": \"button\",\n    \"action\": \"H1FETCH(java,result)\"\n});\nlist.push({\n    \"name\": \"⚡ 测试全部线路并自动切换\",\n    \"type\": \"button\",\n    \"action\": \"H1SPEED(java)\"\n});\nlist.push({\n    \"name\": \"─── 修改域名并点击切换 ───\",\n    \"type\": \"button\",\n    \"action\": \"H1NOOP()\"\n});\n\nvar defs = [\n    \"www.hanime1.life\",\n    \"www.hanime103.net\",\n    \"www.hanime103.com\",\n    \"www.hanime104.com\"\n];\n\nvar rawLines = String(java.get('h1_lines') || source.get('h1_lines') || '');\nvar lines = [];\n\ntry {\n    var parsed = JSON.parse(rawLines || '[]');\n    if (Array.isArray(parsed)) {\n        for (var p = 0; p < parsed.length; p++) {\n            var pd = String(parsed[p] || '').trim();\n            if (pd && pd !== 'null' && pd !== 'undefined') {\n                lines.push(pd);\n            }\n        }\n    }\n} catch (e) {}\n\nif (!lines.length) {\n    for (var d = 0; d < defs.length; d++) {\n        lines.push(defs[d]);\n    }\n}\n\nvar page = parseInt(java.get('h1_page') || source.get('h1_page') || '0', 10);\nif (isNaN(page) || page < 0) page = 0;\n\nvar total = lines.length;\nvar start = page * 12;\nvar end = Math.min(start + 12, total);\n\nlist.push({\n    \"name\": \"📄 第 \" + (page + 1) + \" / \" + Math.max(1, Math.ceil(total / 12)) + \" 页，共 \" + total + \" 条线路\",\n    \"type\": \"button\",\n    \"action\": \"H1NOOP()\"\n});\n\nfor (var i = start; i < end; i++) {\n    var n = i + 1;\n    var dom = String(java.get('h1dom_' + n) || source.get('h1dom_' + n) || lines[i] || '').trim();\n\n    var key = \"📌 线路\" + n + \" 域名\";\n\n    list.push({\n        \"name\": key,\n        \"type\": \"text\",\n        \"default\": dom\n    });\n\n    list.push({\n        \"name\": \"W\" + n,\n        \"type\": \"button\",\n        \"action\": \"H1SETLINE(\" + n + \",result)\",\n        \"viewName\": \"H1LINEBTN(\" + n + \")\"\n    });\n}\n\nif (total > 12) {\n    list.push({\n        \"name\": \"⬅️ 上一页\",\n        \"type\": \"button\",\n        \"action\": \"H1PREVPAGE()\"\n    });\n    list.push({\n        \"name\": \"➡️ 下一页\",\n        \"type\": \"button\",\n        \"action\": \"H1NEXTPAGE()\"\n    });\n}\n\nlist.push({\n    \"name\": \"─── 当前线路 ───\",\n    \"type\": \"button\",\n    \"action\": \"H1NOOP()\"\n});\nlist.push({\n    \"name\": \"🌐 用浏览器打开当前站点\",\n    \"type\": \"button\",\n    \"action\": \"java.openUrl(H1ROOT()+'/enter')\"\n});\n\nJSON.stringify(list);\n",loginUrl:"\nfunction H1T(m) {\n    try {\n        java.toast(String(m));\n    } catch (e) {}\n}\n\nfunction H1L(m) {\n    try {\n        java.longToast(String(m));\n    } catch (e) {\n        H1T(m);\n    }\n}\n\nfunction H1G(k) {\n    var v = '';\n    try {\n        v = String(java.get(k) || '');\n        if (v && v !== 'null' && v !== 'undefined') return v;\n    } catch (e) {}\n    try {\n        v = String(source.get(k) || '');\n        if (v && v !== 'null' && v !== 'undefined') return v;\n    } catch (e) {}\n    return '';\n}\n\nfunction H1P(k, v) {\n    v = String(v);\n    try {\n        java.put(k, v);\n    } catch (e) {}\n    try {\n        source.put(k, v);\n    } catch (e) {}\n}\n\nfunction H1ROOT() {\n    var d = H1G('h1dom');\n    if (!d) d = 'www.hanime1.life';\n\n    d = String(d).trim();\n\n    if (d.indexOf('http://') === 0 || d.indexOf('https://') === 0) {\n        return d.replace(/\\/+$/, '');\n    }\n\n    d = d.replace(/^\\/+|\\/+$/g, '');\n    return 'https://' + d;\n}\n\nfunction H1NOOP() {\n    H1T('提示行无需点击');\n}\n\nfunction H1NORMAL(s) {\n    s = String(s || '').trim();\n    if (!s || s === 'null' || s === 'undefined') return '';\n\n    s = s.replace(/^https?:\\/\\//i, '');\n    s = s.replace(/\\/.*$/, '');\n    s = s.replace(/:\\d+$/, function (x) {\n        return x;\n    });\n    s = s.replace(/\\/+$/, '');\n\n    return s.toLowerCase();\n}\n\nfunction H1BODY(r) {\n    if (!r) return '';\n\n    try {\n        if (typeof r.body === 'function') {\n            return String(r.body() || '');\n        }\n    } catch (e) {}\n\n    try {\n        if (r.body !== undefined) {\n            return String(r.body || '');\n        }\n    } catch (e) {}\n\n    return String(r || '');\n}\n\nfunction H1SAVE_LINES(arr) {\n    var out = [];\n    var seen = {};\n\n    for (var i = 0; i < arr.length; i++) {\n        var d = H1NORMAL(arr[i]);\n        if (!d) continue;\n\n        if (!seen[d]) {\n            seen[d] = true;\n            out.push(d);\n        }\n    }\n\n    H1P('h1_lines', JSON.stringify(out));\n\n    for (var j = 0; j < out.length; j++) {\n        H1P('h1dom_' + (j + 1), out[j]);\n    }\n\n    return out;\n}\n\nfunction H1GETURLS(item) {\n    var out = [];\n\n    if (!item) return out;\n\n    // 主域名\n    if (item.url) {\n        if (typeof item.url === 'string') {\n            out.push(item.url);\n        } else if (item.url.url) {\n            out.push(item.url.url);\n        }\n    }\n\n    // 备用线路\n    if (item.urls) {\n        if (Array.isArray(item.urls)) {\n            for (var i = 0; i < item.urls.length; i++) {\n                var u = item.urls[i];\n\n                if (typeof u === 'string') {\n                    out.push(u);\n                } else if (u && typeof u === 'object') {\n                    if (u.url) out.push(u.url);\n                    else if (u.href) out.push(u.href);\n                    else if (u.domain) out.push(u.domain);\n                }\n            }\n        } else if (typeof item.urls === 'string') {\n            out.push(item.urls);\n        } else if (typeof item.urls === 'object') {\n            for (var k in item.urls) {\n                if (typeof item.urls[k] === 'string') {\n                    out.push(item.urls[k]);\n                } else if (item.urls[k] && item.urls[k].url) {\n                    out.push(item.urls[k].url);\n                }\n            }\n        }\n    }\n\n    return out;\n}\n\n// 从X99发布页获取最新Hanime线路\nfunction H1FETCH(jv, form) {\n    H1T('🧭 正在获取Hanime最新线路…');\n\n    var pub = '';\n\n    try {\n        if (form && form['🌐 X99发布页地址']) {\n            pub = String(form['🌐 X99发布页地址']).trim();\n        }\n    } catch (e) {}\n\n    if (!pub) {\n        try {\n            if (form && form.pub) pub = String(form.pub).trim();\n        } catch (e) {}\n    }\n\n    if (!pub) pub = H1G('h1pub');\n    if (!pub) pub = 'https://x99dh.github.io/';\n\n    if (pub.indexOf('http') !== 0) {\n        pub = 'https://' + pub;\n    }\n\n    pub = pub.replace(/\\/+$/, '');\n    H1P('h1pub', pub);\n\n    var navs = [];\n    navs.push(pub);\n\n    if (navs.indexOf('https://x99dh.github.io') < 0) {\n        navs.push('https://x99dh.github.io');\n    }\n    if (navs.indexOf('https://x99dh.pages.dev') < 0) {\n        navs.push('https://x99dh.pages.dev');\n    }\n\n    var data = null;\n    var used = '';\n\n    for (var n = 0; n < navs.length; n++) {\n        try {\n            H1T('正在读取发布页 ' + (n + 1) + '/' + navs.length);\n\n            var r = java.connect(navs[n], {}, 8000);\n            var html = H1BODY(r);\n\n            if (!html || html.length < 100) {\n                try {\n                    html = String(java.ajax(navs[n]) || '');\n                } catch (e2) {}\n            }\n\n            var m = html.match(/encodedData\\s*=\\s*(['\"])([^'\"]+)\\1/);\n\n            if (!m) {\n                try {\n                    java.log('[Hanime发布页] 未找到encodedData: ' + navs[n]);\n                } catch (e3) {}\n                continue;\n            }\n\n            var decoded = String(java.base64Decode(m[2]) || '');\n\n            try {\n                decoded = decodeURIComponent(decoded);\n            } catch (e4) {}\n\n            data = JSON.parse(decoded);\n            used = navs[n];\n            break;\n\n        } catch (e) {\n            try {\n                java.log('[Hanime发布页] 请求失败: ' + navs[n] + ' ' + e);\n            } catch (e5) {}\n        }\n    }\n\n    if (!data) {\n        H1L('✘ 发布页读取失败，请检查地址或网络');\n        return;\n    }\n\n    var arr = data;\n\n    if (!Array.isArray(arr)) {\n        if (data.data && Array.isArray(data.data)) {\n            arr = data.data;\n        } else if (data.sites && Array.isArray(data.sites)) {\n            arr = data.sites;\n        } else {\n            H1L('✘ 发布页数据格式不正确');\n            return;\n        }\n    }\n\n    var target = null;\n    var names = [];\n\n    for (var i = 0; i < arr.length; i++) {\n        var name = String(arr[i].name || '');\n        names.push(name);\n\n        if (/hanime/i.test(name)) {\n            target = arr[i];\n            break;\n        }\n    }\n\n    if (!target) {\n        try {\n            java.log('[Hanime发布页] 未匹配到Hanime，现有项目: ' + names.join(', '));\n        } catch (e) {}\n\n        H1L('✘ 发布页中没有找到Hanime项目');\n        return;\n    }\n\n    var urls = H1GETURLS(target);\n    var lines = H1SAVE_LINES(urls);\n\n    if (!lines.length) {\n        H1L('✘ 找到了Hanime项目，但没有解析到线路');\n        return;\n    }\n\n    H1P('h1_page', '0');\n\n    H1T('✔ 获取到 ' + lines.length + ' 条线路，正在测速…');\n\n    try {\n        java.reLoginView(false);\n    } catch (e) {}\n\n    H1SPEED(java);\n}\n\n// 测速\nfunction H1SPEED(jv) {\n    H1T('⚡ 开始测试Hanime线路…');\n\n    var raw = H1G('h1_lines');\n    var ds = [];\n\n    try {\n        ds = JSON.parse(raw || '[]');\n    } catch (e) {\n        ds = [];\n    }\n\n    if (!Array.isArray(ds) || !ds.length) {\n        var defs = [\n            'www.hanime1.life',\n            'www.hanime103.net',\n            'www.hanime103.com',\n            'www.hanime104.com'\n        ];\n        ds = H1SAVE_LINES(defs);\n    }\n\n    var urls = [];\n\n    for (var i = 0; i < ds.length; i++) {\n        var d = H1NORMAL(ds[i]);\n        if (!d) continue;\n\n        ds[i] = d;\n        urls.push('https://' + d + '/enter');\n    }\n\n    if (!urls.length) {\n        H1L('✘ 没有可测试的线路');\n        return;\n    }\n\n    var res = null;\n    var testMode = false;\n\n    try {\n        if (typeof java.ajaxTestAll === 'function') {\n            res = java.ajaxTestAll(urls, 6000, true);\n            testMode = true;\n        } else {\n            res = java.ajaxAll(urls);\n        }\n    } catch (e) {\n        H1L('测速请求失败: ' + e);\n        return;\n    }\n\n    var ms = [];\n    var okCount = 0;\n\n    for (var j = 0; j < urls.length; j++) {\n        var ok = false;\n        var elapsed = 999999;\n        var body = '';\n\n        try {\n            var r = res[j];\n            body = H1BODY(r);\n            if (testMode) {\n                try {\n                    var ct = parseInt(r.callTime(), 10);\n                    elapsed = (!isNaN(ct) && ct > 0) ? ct : 999999;\n                } catch (e2) { elapsed = 999999; }\n            } else {\n                elapsed = 1;\n            }\n\n            if (\n                body.length > 1000 &&\n                !/Just a moment|Service Unavailable|Bad Gateway|Gateway Timeout|Access Denied|Attention Required|Cloudflare challenge/i.test(body)\n            ) {\n                ok = true;\n            }\n        } catch (e) {\n            ok = false;\n        }\n\n        var status = ok ? (elapsed + 'ms') : '超时/不可用';\n\n        H1P('h1sp' + (j + 1), status);\n        ms.push(ok ? elapsed : 999999);\n\n        if (ok) okCount++;\n    }\n\n    if (!okCount) {\n        H1L('✘ 没有检测到明确可用线路');\n        try {\n            java.reLoginView(false);\n        } catch (e) {}\n        return;\n    }\n\n    var best = -1;\n\n    for (var k = 0; k < ms.length; k++) {\n        if (ms[k] < 999999 && (best < 0 || ms[k] < ms[best])) {\n            best = k;\n        }\n    }\n\n    if (best >= 0) {\n        H1P('h1dom', ds[best]);\n\n        H1L(\n            '⚡ 测速完成：可用 ' + okCount + '/' + urls.length +\n            ' 条，最快 ' + ds[best] + '，已自动切换'\n        );\n    }\n\n    try {\n        java.reLoginView(false);\n    } catch (e) {}\n}\n\n// 单独切换线路\nfunction H1SETLINE(i, form) {\n    i = parseInt(i, 10);\n    if (isNaN(i) || i < 1) return;\n\n    var key = '📌 线路' + i + ' 域名';\n    var d = '';\n\n    try {\n        if (form && form[key] !== undefined) {\n            d = String(form[key]).trim();\n        }\n    } catch (e) {}\n\n    if (!d) d = H1G('h1dom_' + i);\n\n    d = H1NORMAL(d);\n\n    if (!d) {\n        H1T('✘ 域名不能为空');\n        return;\n    }\n\n    H1P('h1dom_' + i, d);\n    H1P('h1dom', d);\n\n    var raw = H1G('h1_lines');\n    var lines = [];\n\n    try {\n        lines = JSON.parse(raw || '[]');\n    } catch (e) {\n        lines = [];\n    }\n\n    if (!Array.isArray(lines)) lines = [];\n\n    while (lines.length < i) {\n        lines.push('');\n    }\n\n    lines[i - 1] = d;\n    H1SAVE_LINES(lines);\n\n    H1T('✅ 已切换到线路' + i + '：' + d);\n\n    try {\n        java.reLoginView(false);\n    } catch (e) {}\n}\n\n// 线路按钮状态\nfunction H1LINEBTN(i) {\n    i = parseInt(i, 10);\n\n    var current = H1NORMAL(H1G('h1dom'));\n    var dom = H1NORMAL(H1G('h1dom_' + i));\n    var speed = H1G('h1sp' + i);\n\n    var prefix = (current && dom && current === dom) ? '✅ ' : '🔘 ';\n\n    return prefix + '使用线路' + i + ' ' + dom + ' ' + speed;\n}\n\n// 上一页\nfunction H1PREVPAGE() {\n    var p = parseInt(H1G('h1_page') || '0', 10);\n    if (isNaN(p) || p < 0) p = 0;\n\n    p--;\n    if (p < 0) p = 0;\n\n    H1P('h1_page', p);\n    try {\n        java.reLoginView(false);\n    } catch (e) {}\n}\n\n// 下一页\nfunction H1NEXTPAGE() {\n    var raw = H1G('h1_lines');\n    var lines = [];\n\n    try {\n        lines = JSON.parse(raw || '[]');\n    } catch (e) {\n        lines = [];\n    }\n\n    var total = Array.isArray(lines) ? lines.length : 0;\n    var maxPage = Math.max(0, Math.ceil(total / 12) - 1);\n\n    var p = parseInt(H1G('h1_page') || '0', 10);\n    if (isNaN(p) || p < 0) p = 0;\n\n    if (p < maxPage) p++;\n\n    H1P('h1_page', p);\n\n    try {\n        java.reLoginView(false);\n    } catch (e) {}\n}\n\nfunction login() {\n    return 'ok';\n}\n"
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
function getExploreCategories(){
 var out=[{title:"🌸 Hanime动漫 · 分类",type:"text",style:{layout_flexBasisPercent:1}}];
 for(var i=0;i<H1_GENRES.length;i++)out.push({title:H1_GENRES[i],url:H1MAKEURL(H1_GENRE_MAP[H1_GENRES[i]]||"",[],"")});
 out.push({title:"🔥 排行榜",type:"text",style:{layout_flexBasisPercent:1}});
 for(var j=1;j<H1_SORTS.length;j++)out.push({title:H1_SORTS[j].label,url:H1MAKEURL("",[],H1_SORTS[j].key)});
 return out;
}
function getExploreSorts(url){return H1_SORTS;}
function getExploreFilters(url){
 var out=[{key:"genre",label:"主分类",type:"select",values:H1_GENRES}];
 for(var i=0;i<H1_GROUPS.length;i++)out.push({key:H1_GROUPS[i].key,label:H1_GROUPS[i].name,type:"multiSelect",values:H1_GROUPS[i].tags});
 return out;
}
function H1SELECTED(v){
 if(v==null||v==="")return[];
 if(Array.isArray(v))return v;
 return String(v).split(/[,，]/).map(function(x){return x.trim();}).filter(function(x){return!!x;});
}
function H1EXPLOREURL(url,page,sortKey,filters){
 var base=String(url||H1DOM()+"/search"),f=filters||{},genre="",sort=String(sortKey||""),tags=[];
 var q=base.indexOf("?")>=0?base.substring(base.indexOf("?")+1):"",pairs=q.split("&");
 for(var i=0;i<pairs.length;i++){var z=pairs[i].split("="),k=decodeURIComponent(z[0]||""),v="";try{v=decodeURIComponent((z.slice(1).join("=")||"").replace(/\+/g," "));}catch(e){v=z.slice(1).join("=");}if(k==="genre")genre=v;if(k==="sort"&&!sort)sort=v;if(k==="tags[]")tags.push(v);}
 if(f.genre&&f.genre!=="全部分类")genre=H1_GENRE_MAP[f.genre]||f.genre;
 else if(f.genre==="全部分类")genre="";
 for(var g=0;g<H1_GROUPS.length;g++){var vals=H1SELECTED(f[H1_GROUPS[g].key]);for(var j=0;j<vals.length;j++)if(tags.indexOf(vals[j])<0)tags.push(vals[j]);}
 return H1MAKEURL(genre,tags,sort,Math.max(1,Number(page||1)));
}
function explore(url,page,sortKey,filters){var u=H1EXPLOREURL(url,page,sortKey,filters);return H1WORKS(H1REQUEST(u));}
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
  // 与传统 hanime1.json 保持一致：优先读取作品卡片图片的 src。
  // 旧卡片使用 img.main-thumb；当前 home-rows 卡片则从作品链接内部取第一个 img。
  var img=card?card.selectFirst("img.main-thumb"):null;
  if(!img&&a)img=a.selectFirst("img");
  var cover=img?String(img.attr("src")||""):"";
  var durNode=card?card.selectFirst("div.duration,.duration"):null,du=durNode?String(durNode.text()||"").trim():"";
  var sub=card?card.selectFirst("div.subtitle,.subtitle"):null,author="",date="";
  if(sub){var aa=sub.selectFirst("a");author=aa?String(aa.text()||"").trim():"";var st=sub.selectFirst("span.subtitle-time");date=st?String(st.text()||"").trim():"";}
  var stats=card?card.selectFirst("div.stats-container"):null,views="";
  if(stats){var it=stats.select("div.stat-item");if(it.size()>1)views=String(it.get(1).text()||"").trim();}
  seen[u]=1;out.push({name:name,u:u,cover:abs(cover),author:author,date:date,du:du,views:views});
 }
 // Hanime 搜索/发现页实际结构：a[href*="watch?v="] > div.home-rows-videos-div
 var cards=d.select("div.home-rows-videos-div");
 for(var i=0;i<cards.size();i++){
  var c=cards.get(i),a=c.parent();
  if(a&&String(a.tagName()).toLowerCase()==="a"&&String(a.attr("href")||"").indexOf("watch?v=")>=0)add(a,c);
 }
 // 兼容旧版 video-item-container 卡片结构
 if(!out.length){
  var legacy=d.select("div.video-item-container[title],div.video-item-container");
  for(var j=0;j<legacy.size();j++){var lc=legacy.get(j);add(lc.selectFirst("a.video-link,a[href*='watch?v=']"),lc);}
 }
 // 兜底：直接遍历作品链接，并向上寻找包含标题/封面的卡片节点
 if(!out.length){
  var as=d.select("a[href*='watch?v=']");
  for(var k=0;k<as.size();k++){var la=as.get(k),p=la.selectFirst("div.home-rows-videos-div");add(la,p||la);}
 }
 return out;
}
function H1CUR(java,source,result,baseUrl){var d=Jsoup.parse(String(result));var h3=d.selectFirst("h3#shareBtn-title");var name=h3?h3.text().trim():"";var h4s=d.select("div.video-details-wrapper h4");var author="";for(var i=0;i<h4s.size();i++){var t=h4s.get(i).text().trim();if(t){author=t;break}}if(!author){var vn=d.selectFirst("a#video-artist-name");author=vn?vn.text().trim():""}var tags=[];var tagEls=d.select("div.single-video-tag a");for(var i=0;i<tagEls.size();i++){var tt=tagEls.get(i).text().trim();tt=String(tt).replace(/^#\s*/,"").replace(/\s*\(\d+\)\s*$/,"").trim();if(tt&&tt!=="add"&&tt!=="remove"&&tt!=="new"&&tt!=="edit"&&tt.indexOf(".")<0&&tt.length<20&&tags.indexOf(tt)<0)tags.push(tt)}var desc="";var panel=d.selectFirst("div.video-description-panel");if(panel){var cap=panel.selectFirst("div.video-caption-text");desc=cap?cap.text().trim():""}var views="",date="",vd=d.selectFirst("div.video-details-wrapper.hidden-sm");if(vd){var vt=String(vd.text());var vm=vt.match(/觀看次數：([^\s&]+)/);if(vm)views=vm[1];var dm=vt.match(/(20\d{2}-\d{2}-\d{2})/);if(dm)date=dm[1]}var cover="",pv=d.selectFirst("video#player");if(pv)cover=String(pv.attr("poster"));var durSec="",meta=d.selectFirst("meta[property=og:video:duration]");if(meta)durSec=String(meta.attr("content"));var kindStr=tags.join(","),introStr=desc;if(views)introStr=introStr?(introStr+"\n"+views):views;if(date)introStr=introStr?(introStr+"\n"+date):date;var durStr=durSec?("时长 "+durSec+" 秒"):"",line="";try{line=String(java.get("h1dom")||source.get("h1dom")||"www.hanime1.life")}catch(e){}line=line.replace(/^https?:\/\//i,"").replace(/\/+$/,"");introStr="📡 当前线路: "+line+"\n\n"+String(introStr||"");return{name:name,author:author,tags:tags,desc:desc,views:views,date:date,cover:cover,durSec:durSec,kindStr:kindStr,introStr:introStr,durStr:durStr};}
function H1CHAP(java,source,book,result,baseUrl){var d=Jsoup.parse(String(result));var links=d.select('#playlist-scroll a[href*="watch?v="]'),out=[],seen={};for(var i=links.size()-1;i>=0;i--){var u=String(links.get(i).attr("href"));if(u.indexOf("http")!==0)u=H1DOM()+(u.charAt(0)==="/"?u:"/"+u);if(seen[u])continue;seen[u]=1;var title="",cell=null,p=links.get(i);while(p!=null){var cn=String(p.classNames?p.classNames():"");if(cn.indexOf("playlist-hover-wrap")>=0){cell=p;break;}p=p.parent();}if(cell){var h4=cell.selectFirst("h4.video-title");title=h4?h4.text().trim():"";}if(!title)title="P"+(out.length+1);out.push({n:title,u:u});}return out;}
function H1CONTENT(java,source,result,baseUrl){
 try{
  var html=String(result||""),base=String(baseUrl||H1DOM()+"/").split("#")[0];
  var headers={"Referer":base,"User-Agent":"Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"};
  function clean(u){
   u=String(u||"").trim().replace(/&amp;/gi,"&").replace(/&#38;/g,"&");
   if(!u||/^(blob:|data:|javascript:|about:)/i.test(u))return"";
   if(u.indexOf("//")===0)return"https:"+u;
   if(/^https?:\/\//i.test(u))return u;
   var origin=base.match(/^https?:\/\/[^\/]+/i);
   if(u.charAt(0)==="/")return(origin?origin[0]:H1DOM())+u;
   return base.replace(/[^\/]*(\?.*)?$/,"")+u;
  }
  function qualityOf(size,url){
   var q=parseInt(String(size||"").replace(/[^\d]/g,""),10);
   if(q)return q;
   var m=String(url).match(/(?:[-_\/])(\d{3,4})p(?:\.|\/|\?|&|$)/i);
   return m?parseInt(m[1],10):0;
  }
  var qualities=[],seenUrl={},seenQ={};
  function add(rawUrl,size){
   var url=clean(rawUrl);
   if(!url||seenUrl[url])return;
   if(!/\.(mp4|m3u8)(?:\?|#|$)/i.test(url)&&url.indexOf("secure=")<0)return;
   var q=qualityOf(size,url);
   if(q&&seenQ[q])return;
   seenUrl[url]=true;
   if(q)seenQ[q]=true;
   qualities.push({q:q,label:q?(q+"P"):"自动",url:url,headers:headers});
  }
  // Plyr 结构：<video id="player"><source data-src="...mp4?secure=..." size="720"></video>
  // data-src 优先：src 可能是 Plyr 注入的 blob:/占位地址，旧逻辑先读 src 会把真地址挡掉。
  var d=Jsoup.parse(html,base),vp=d.selectFirst("video#player")||d.selectFirst("video");
  if(vp){
   add(vp.attr("data-src"),vp.attr("size"));
   add(vp.attr("src"),vp.attr("size"));
   var srcs=vp.select("source");
   for(var i=0;i<srcs.size();i++){
    var item=srcs.get(i);
    add(item.attr("data-src"),item.attr("size"));
    add(item.attr("src"),item.attr("size"));
   }
  }
  if(!qualities.length){
   var all=d.select("source[data-src],source[src]");
   for(var j=0;j<all.size();j++){
    var it=all.get(j);
    add(it.attr("data-src"),it.attr("size"));
    add(it.attr("src"),it.attr("size"));
   }
  }
  if(!qualities.length){
   // DOM 解析不到时的正则兜底：直接扫 source 标签，签名参数原样保留。
   var re=/<source\b[^>]*>/gi,m;
   while((m=re.exec(html))!==null){
    var tag=m[0],dm=tag.match(/\bdata-src\s*=\s*(?:"([^"]+)"|'([^']+)')/i),sm=tag.match(/(?:^|\s)src\s*=\s*(?:"([^"]+)"|'([^']+)')/i),zm=tag.match(/\bsize\s*=\s*(?:"(\d+)"|'(\d+)'|(\d+))/i);
    var size=zm?(zm[1]||zm[2]||zm[3]||""):"";
    if(dm)add(dm[1]||dm[2],size);
    if(sm)add(sm[1]||sm[2],size);
   }
  }
  if(!qualities.length){
   try{if(typeof java.log==="function")java.log("[Hanime画质解析] 未找到播放地址，页面长度="+html.length+"，含video标签="+(html.indexOf("<video")>=0));}catch(ignore){}
   return"";
  }
  qualities.sort(function(a,b){return b.q-a.q;});
  var sources=[];
  for(var k=0;k<qualities.length;k++)sources.push({label:qualities[k].label,url:qualities[k].url,headers:qualities[k].headers});
  return"LEGADO_VIDEO_QUALITY_V1:"+JSON.stringify({sources:sources});
 }catch(e){
  try{if(typeof java.log==="function")java.log("[Hanime画质解析] "+e);}catch(ignore){}
  return"";
 }
}
function H1FIXURL(u){u=String(u||"");if(!u)return H1DOM();if(u.indexOf("http")!==0)return H1DOM()+(u.charAt(0)==="/"?u:"/"+u);return u.replace(/^https?:\/\/[^\/]+/i,H1DOM());}

function H1REQUEST(url){var h={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36","Referer":H1DOM()+"/"};return String(java.ajax(String(url)+","+JSON.stringify({headers:h}))||"");}
function H1WORKS(html){var rows=H1LIST(java,source,String(html||"")),out=[];for(var i=0;i<rows.length;i++){var x=rows[i];out.push({name:x.name,bookUrl:x.u,coverUrl:x.cover||"",cover:x.cover||"",author:x.author,intro:(x.views||"")+(x.date?" · "+x.date:""),kind:"",lastChapter:x.du,type:4});}return out;}
function search(key,page){var u=H1DOM()+"/search?query="+encodeURIComponent(String(key||""))+"&page="+Math.max(1,Number(page||1));return H1WORKS(H1REQUEST(u));}
function getBookInfo(book){var u=H1FIXURL(book.bookUrl||"");var h=H1REQUEST(u),d=H1CUR(java,source,h,u);return{name:d.name||book.name,author:d.author||book.author,coverUrl:d.cover||book.coverUrl,intro:d.introStr||d.desc||book.intro,kind:d.kindStr||"",wordCount:d.durStr||"",latestChapterTitle:d.date||"",tocUrl:u,type:4};}
function getChapters(book){var u=H1FIXURL(book.bookUrl||"");var h=H1REQUEST(u),rows=H1CHAP(java,source,book,h,u),out=[];for(var i=0;i<rows.length;i++)out.push({title:rows[i].n,url:rows[i].u});if(!out.length)out.push({title:"在线播放",url:u});return out;}
function getContent(chapter,book,nextChapterUrl){var u=H1FIXURL(chapter.url||book.bookUrl||"");var h=H1REQUEST(u);return H1CONTENT(java,source,h,u);}
