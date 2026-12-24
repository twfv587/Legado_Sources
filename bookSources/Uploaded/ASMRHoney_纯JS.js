/**
 * ASMRHoney 纯 JavaScript 单文件书源
 * 保留原 JSON 的作者字典、区域映射、搜索/发现 API、筛选排序及视频/音频播放。
 */
var ROOT_URL = "https://asmrhoney.com";
var TAG_MAP = {
    "助眠向":"sfw","18+":"nsfw","芦荟胶":"aloevera","呼吸":"breathing","陪伴":"comfort",
    "掏耳":"ear_cleaning","舔耳":"ear_licking","吃耳朵":"eareating","吃播":"eating","足":"feet",
    "专注":"focus","心跳":"heart","亲吻":"kiss","接吻":"kissing","口腔音":"mouth_sounds",
    "丝袜":"pantyhose","角色扮演":"roleplay","摩擦":"scratching","情趣":"sexy","助眠":"sleep_aid",
    "软声":"soft_spoken","轻敲":"tapping","舌头":"tongue","弹舌":"tonguevibrating","触发音":"trigger_sounds",
    "视觉触发":"vision","视觉刺激":"visual_triggers","vtuber":"vtuber","水声":"water","湿润":"wet","耳语":"whisper"
};
var config = {
    bookSourceUrl: ROOT_URL + "/",
    bookSourceName: "ASMRHoney（纯JS）",
    bookSourceType: 4,
    bookSourceGroup: "视频/纯JS",
    bookSourceComment: "ASMRHoney 原 JSON 书源的纯 JavaScript 版本，保留搜索、发现筛选排序、作者目录、视频与音频播放。",
    header: JSON.stringify({
        "User-Agent": "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36",
        "Referer": ROOT_URL + "/"
    }),
    enabledCookieJar: true,
    enabledExplore: true,
    respondTime: 180000,
    exploreUrl: [
        { title: "─── 内容发现 ───", style: { layout_flexGrow: 1, layout_flexBasisPercent: 1 } },
        { title: "🔥 最近更新", url: ROOT_URL + "/data/clips-search.json?region=all&ah_sort=updated", style: { layout_flexGrow: 1, layout_flexBasisPercent: 0.5 } },
        { title: "🇨🇳 中文作品", url: ROOT_URL + "/data/clips-search.json?region=zh&ah_sort=updated", style: { layout_flexGrow: 1, layout_flexBasisPercent: 0.5 } },
        { title: "🇯🇵 日韩作品", url: ROOT_URL + "/data/clips-search.json?region=jp-kr&ah_sort=updated", style: { layout_flexGrow: 1, layout_flexBasisPercent: 0.5 } },
        { title: "🌎 欧美作品", url: ROOT_URL + "/data/clips-search.json?region=western&ah_sort=updated", style: { layout_flexGrow: 1, layout_flexBasisPercent: 0.5 } },
    ],
    lastUpdateTime: Date.now()
};
var Jsoup = org.jsoup.Jsoup;

/* 原 JSON jsLib：完整保留作者/区域兜底字典、播放量、标签和 API 解析逻辑。 */
function ahJson(s){try{return typeof s==='string'?JSON.parse(s):s;}catch(e){return{};}}
function ahField(s,k){try{var c=typeof s==='string'?JSON.parse(s):s;return c&&c[k]!=null?c[k]:'';}catch(e){return'';}}
function ahText(s){return String(s||'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,String.fromCharCode(34)).replace(/&#39;|&apos;/gi,String.fromCharCode(39)).replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/\s+/g,' ').trim();}
function ahDuration(n){n=parseInt(n||0,10);if(isNaN(n)||n<0)n=0;var h=Math.floor(n/3600);var m=Math.floor(n%3600/60);var s=n%60;return h>0?h+':'+('0'+m).slice(-2)+':'+('0'+s).slice(-2):m+':'+('0'+s).slice(-2);}
function ahTagMap(){return {'sfw':'助眠向','nsfw':'18+','aloevera':'芦荟胶','breathing':'呼吸','comfort':'陪伴','ear_cleaning':'掏耳','ear_licking':'舔耳','eareating':'吃耳朵','eating':'吃播','feet':'足','focus':'专注','heart':'心跳','kiss':'亲吻','kissing':'接吻','mouth_sounds':'口腔音','pantyhose':'丝袜','roleplay':'角色扮演','scratching':'摩擦','sexy':'情趣','sleep_aid':'助眠','soft_spoken':'软声','tapping':'轻敲','tongue':'舌头','tonguevibrating':'弹舌','trigger_sounds':'触发音','vision':'视觉触发','visual_triggers':'视觉刺激','vtuber':'vtuber','water':'水声','wet':'湿润','whisper':'耳语'};}
function ahTranslateTags(tags){var m=ahTagMap();var known=Object.keys(m).sort(function(a,b){return b.length-a.length;});var raw=Array.isArray(tags)?tags.join(' '):String(tags==null?'':tags);raw=raw.toLowerCase().trim();if(!raw)return '视频';var parts=raw.split(/[,，、;；|/]+|\s+/);var out=[];function push(v){if(v&&out.indexOf(v)<0)out.push(v);}for(var i=0;i<parts.length;i++){var p=parts[i].trim().replace(/^#+|#+$/g,'');if(!p)continue;if(Object.prototype.hasOwnProperty.call(m,p)){push(m[p]);continue;}var rest=p;while(rest.length>0){var found='';for(var j=0;j<known.length;j++){if(rest.indexOf(known[j])===0){found=known[j];break;}}if(found){push(m[found]);rest=rest.substring(found.length);}else{var matched=false;for(var k=0;k<known.length;k++){var pos=rest.indexOf(known[k]);if(pos>0){push(rest.substring(0,pos));rest=rest.substring(pos);matched=true;break;}}if(!matched){push(rest);break;}}}}return out.length?out.join('、'):'视频';}
function ahGetSort(url){var u=String(url||'');var m=u.match(/[?&]ah_sort=([^&#]*)/i)||u.match(/[?&]sort=([^&#]*)/i);if(!m)return 'views';var value=m[1];try{value=decodeURIComponent(value.replace(/\+/g,' '));}catch(e){}value=String(value||'').toLowerCase().trim();if(value==='duration'||value==='length'||value==='longest'){return 'duration';}if(value==='updated'||value==='date'||value==='latest'||value==='newest'){return 'updated';}return 'views';}
function ahFirstValue(obj,keys){if(!obj||typeof obj!=='object')return '';for(var i=0;i<keys.length;i++){var v=obj[keys[i]];if(v==null||v==='')continue;if(typeof v==='object'){if(v.value!=null)v=v.value;else if(v.count!=null)v=v.count;else if(v.seconds!=null)v=v.seconds;else if(v.date!=null)v=v.date;else continue;}if(v!=='')return v;}return '';}
function ahSortNumber(value){if(value==null||value==='')return 0;if(typeof value==='number'){return isFinite(value)?value:0;}var s=String(value).replace(/<[^>]*>/g,'').replace(/,/g,'').replace(/\s+/g,'').toLowerCase();if(!s)return 0;var multiplier=1;if(s.indexOf('百万')>=0){multiplier=1000000;}else if(s.indexOf('亿')>=0){multiplier=100000000;}else if(s.indexOf('万')>=0){multiplier=10000;}else if(s.indexOf('千')>=0||s.indexOf('k')>=0){multiplier=1000;}else if(s.indexOf('m')>=0){multiplier=1000000;}var m=s.match(/-?\d+(?:\.\d+)?/);if(!m)return 0;var n=parseFloat(m[0]);if(!isFinite(n))return 0;return n*multiplier;}
function ahSortDuration(value){if(value==null||value==='')return 0;if(typeof value==='number'){return isFinite(value)&&value>0?value:0;}var s=String(value).replace(/<[^>]*>/g,'').trim().toLowerCase();if(!s)return 0;if(/^\d+(?::\d{1,2}){1,2}$/.test(s)){var p=s.split(':').map(function(x){return parseInt(x,10)||0;});if(p.length===3){return p[0]*3600+p[1]*60+p[2];}return p[0]*60+p[1];}var number=s.match(/^\s*(\d+(?:\.\d+)?)\s*(?:s|sec|secs|second|seconds|秒)?\s*$/i);if(number)return parseFloat(number[1])||0;var total=0;var matched=false;var re=/(\d+(?:\.\d+)?)\s*(小时|时|分钟|分|秒|hours?|hrs?|minutes?|mins?|seconds?|secs?|h|m|s)/gi;var m;while((m=re.exec(s))!==null){matched=true;var n=parseFloat(m[1])||0;var unit=m[2].toLowerCase();if(/^(小时|时|hours?|hrs?|h)$/.test(unit)){total+=n*3600;}else if(/^(分钟|分|minutes?|mins?|m)$/.test(unit)){total+=n*60;}else{total+=n;}}if(matched)return total;return ahSortNumber(s);}
function ahSortDate(value){if(value==null||value==='')return 0;if(typeof value==='number'){if(value>100000000000)return value;if(value>1000000000)return value*1000;return value;}var s=String(value).trim();if(!s)return 0;var cn=s.match(/(\d{1,2})月(\d{1,2})日/);if(cn){var now=new Date();var month=parseInt(cn[1],10);var day=parseInt(cn[2],10);if(month>=1&&month<=12&&day>=1&&day<=31){var year=now.getFullYear();var candidate=new Date(year,month-1,day).getTime();if(candidate>now.getTime()+86400000)candidate=new Date(year-1,month-1,day).getTime();return candidate;}}var time=Date.parse(s);if(!isNaN(time))return time;var normalized=s.replace(/\./g,'-').replace(/\//g,'-').replace(/年/g,'-').replace(/月/g,'-').replace(/日/g,'');time=Date.parse(normalized);if(!isNaN(time))return time;var relative=s.toLowerCase().match(/(\d+(?:\.\d+)?)\s*(秒|分钟|分|小时|天|周|个月|月|年|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|months?|years?)\s*(前|ago)?/);if(relative){var amount=parseFloat(relative[1])||0;var unit=relative[2];var delta=0;if(/秒|^seconds?$/.test(unit))delta=amount*1000;else if(/分钟|^minutes?$|^mins?$/.test(unit))delta=amount*60000;else if(/小时|^hours?$|^hrs?$/.test(unit))delta=amount*3600000;else if(/天|^days?$/.test(unit))delta=amount*86400000;else if(/周|^weeks?$/.test(unit))delta=amount*604800000;else if(/个月|月|^months?$/.test(unit))delta=amount*2592000000;else if(/年|^years?$/.test(unit))delta=amount*31536000000;return Date.now()-delta;}return 0;}
function ahGetViewsValue(c){return ahSortNumber(ahFirstValue(c,['playCount','play_count','playcount','views','viewCount','view_count','watchCount','watch_count','plays','totalViews','total_views','visitCount','visit_count']));}
function ahGetDurationValue(c){return ahSortDuration(ahFirstValue(c,['durationSeconds','duration_seconds','lengthSeconds','length_seconds','duration','length','videoDuration','video_duration','runtime']));}
function ahGetUpdatedValue(c){var value=ahFirstValue(c,['updatedAt','updated_at','updated','modifiedAt','modified_at','dateModified','publishedAt','published_at','createdAt','created_at','datePublished','date','published','timestamp','uploadDate']);if((value==null||value==='')&&c){value=c._sortDate||'';}return ahSortDate(value);}
function ahSortClips(list,url){var sort=ahGetSort(url);var items=[];for(var i=0;i<list.length;i++){var item=list[i];if(!item||typeof item!=='object')continue;items.push({item:item,index:i,value:sort==='duration'?ahGetDurationValue(item):sort==='updated'?ahGetUpdatedValue(item):ahGetViewsValue(item)});}items.sort(function(a,b){if(a.value>b.value)return -1;if(a.value<b.value)return 1;return a.index-b.index;});return items.map(function(x){return x.item;});}
function ahParam(url,name){var u=String(url||'');var re=new RegExp('[?&]'+name+'=([^&#]*)','i');var m=u.match(re);if(!m)return '';try{return decodeURIComponent(m[1].replace(/\+/g,' '));}catch(e){return m[1].replace(/\+/g,' ');}}

var _AH_CREATORS = null;
var _AH_REGIONS = null;

function ahGetDicts() {
    var pc = {};
    try {var cj = ahJson(java.ajax('https://asmrhoney.com/api/play-counts?_t=' + Date.now()));if (cj && cj.counts) pc = cj.counts;} catch (e) {}

    if (_AH_CREATORS !== null && _AH_REGIONS !== null && Object.keys(_AH_CREATORS).length > 50) {
        return { playCounts: pc, creators: _AH_CREATORS, regions: _AH_REGIONS };
    }
    
    try {
        var st = JSON.parse(source.getVariable() || '{}');
        if (st.creators && st.regions && Object.keys(st.creators).length > 50) {
            _AH_CREATORS = st.creators;
            _AH_REGIONS = st.regions;
            return { playCounts: pc, creators: _AH_CREATORS, regions: _AH_REGIONS };
        }
    } catch(e) {}

    var cr = {};
    var rg = {};
    
    try {
        var streamerStr = String(java.ajax('https://asmrhoney.com/data/streamers.json') || '');
        if (streamerStr.length > 100) {
            var blocks = streamerStr.split('"slug":');
            for (var i = 1; i < blocks.length; i++) {
                var block = blocks[i];
                var slugMatch = block.match(/^\s*"([^"]+)"/);
                if (!slugMatch) continue;
                var slug = slugMatch[1].toLowerCase().trim();
                
                var name = '';
                var dnIdx = block.indexOf('"displayName":');
                if (dnIdx !== -1) {
                    var afterDn = block.substring(dnIdx + 14);
                    var dnMatch = afterDn.match(/^\s*"([^"]+)"/);
                    if (dnMatch) name = dnMatch[1];
                }
                if (!name) {
                    var nIdx = block.indexOf('"name":');
                    if (nIdx !== -1) {
                        var afterN = block.substring(nIdx + 7);
                        var nMatch = afterN.match(/^\s*"([^"]+)"/);
                        if (nMatch) name = nMatch[1];
                    }
                }
                if (slug && name && slug !== name) cr[slug] = name;
                
                var rgIdx = block.indexOf('"region":');
                if (rgIdx !== -1) {
                    var afterRg = block.substring(rgIdx + 9);
                    var rgMatch = afterRg.match(/^\s*"([^"]+)"/);
                    if (rgMatch) rg[slug] = rgMatch[1].toLowerCase();
                }
            }
        }
    } catch (e) {}
    
    var fallback = {
        'wanerbienao': { n: '婉儿别闹', r: 'zh' }, 'maimy': { n: 'Maimy', r: 'western' }, 'nabi': { n: '나비（Nabi）', r: 'jp-kr' }, 'yeshi': { n: '夜世', r: 'jp-kr' }, 
        'fanla': { n: '梵拉', r: 'zh' }, 'runa': { n: 'runa', r: 'jp-kr' }, 'yoonying': { n: 'yoonying', r: 'jp-kr' }, 'honda-poko': { n: 'Honda_poko', r: 'jp-kr' }, 
        'doki-xingxing': { n: 'doki醒醒', r: 'zh' }, 'hirara': { n: 'Hirara', r: 'jp-kr' }, 'alpaca': { n: 'Alpaca', r: 'western' }, 'veefroggy': { n: 'Veefroggy', r: 'western' },
        'rara': { n: 'Rara', r: 'jp-kr' }, 'maeeun': { n: '매은（Maeeun）', r: 'jp-kr' }, 'nanwanjiejie': { n: '南晚姐姐', r: 'zh' }, 'sakurafurachi': { n: '桜彗ふらち', r: 'jp-kr' },
        'onuri': { n: 'Onuri', r: 'western' }, 'cherrycrush': { n: 'CherryCrush', r: 'western' }, 'lyrica': { n: 'Lyrica', r: 'western' }, 'tangerin': { n: 'Tangerin', r: 'western' },
        'skepticalpickle': { n: 'SkepticalPickle', r: 'western' }, 'nara': { n: 'nara', r: 'jp-kr' }, 'cloud-crystal': { n: 'cloud crystal', r: 'jp-kr' },
        'yui': { n: 'Yui', r: 'jp-kr' }, 'natymoon': { n: 'natymoon', r: 'western' }, 'soly': { n: 'soly', r: 'western' }, 'moona': { n: 'moona', r: 'western' }, 'jazzmeow': { n: 'jazzmeow', r: 'western' },
        'amouranth': { n: 'amouranth', r: 'western' }, 'mimo-asmr': { n: 'Mimo asmr', r: 'jp-kr' }, 'lonikameow': { n: 'Lonikameow', r: 'western' }, 'dudetl': { n: 'DudeTL', r: 'western' },
        'sarenewild': { n: 'SareneWild', r: 'western' }, 'lunarexx': { n: 'LunaRexx', r: 'western' }, 'crystal1': { n: 'Crystal1', r: 'western' }, 'diddly': { n: 'diddly', r: 'western' },
        'lauralemurex': { n: 'LauraLemurex', r: 'western' }, 'mimi-fun': { n: 'Mimi_fun', r: 'western' }, 'slight-sounds': { n: 'Slight sounds', r: 'western' },
        'honeygirl': { n: 'HoneyGirl', r: 'western' }, 'yeonchu': { n: 'Yeonchu', r: 'jp-kr' }, 'leyna-inu': { n: 'leyna_inu', r: 'western' }, 'beebee': { n: 'Beebee', r: 'western' },
        'itsbunnii': { n: 'itsBunnii', r: 'western' }, 'shinystar': { n: 'ShinyStar', r: 'western' }, 'iced-mocha': { n: 'iced mocha', r: 'western' }, 'noah': { n: 'Noah', r: 'western' },
        'lexikin': { n: 'LexiKin', r: 'western' }, 'malinkaa98': { n: 'malinkaa98', r: 'western' }, 'nareun': { n: 'Nareun', r: 'jp-kr' }, 'jamonghae': { n: 'Jamonghae', r: 'jp-kr' },
        'kittyklaw': { n: 'kittyklaw', r: 'western' }, 'puffin': { n: 'puffin', r: 'jp-kr' }, 'yeyenatie': { n: '椰椰拿铁', r: 'zh' }, 'tingziww': { n: '亭子ww', r: 'zh' },
        'lanlanxiaocangfreesia': { n: '兰兰小苍Freesia', r: 'zh' }, 'maqimarch': { n: '玛奇March', r: 'zh' }, 'xiaolindiezi': { n: '小凛蝶子', r: 'zh' },
        'bobomianmian': { n: '啵啵眠眠', r: 'zh' }, 'bailuji': { n: '白鹿姬', r: 'zh' }, 'luluyun': { n: '鹿鹿沄', r: 'zh' }, 'liuliwa': { n: '琉璃瓦', r: 'zh' },
        'boboli': { n: '啵啵梨', r: 'zh' }, 'qiushui': { n: '秋水', r: 'zh' }, 'gangqingzhumian': { n: '港清助眠', r: 'zh' }, 'mood': { n: 'mood', r: 'western' },
        'rose': { n: 'Rose', r: 'western' }, 'deep': { n: 'Deep', r: 'western' }, 'gina-carla': { n: 'Gina Carla', r: 'western' }, 'ariesia': { n: 'Ariesia', r: 'western' },
        'frivolousfox': { n: 'FrivolousFox', r: 'western' }, 'valeriya': { n: 'Valeriya', r: 'western' }, 'misslily': { n: 'misslily', r: 'western' },
        'kovicki': { n: 'Kovicki', r: 'western' }, 'kittyxkum': { n: 'kittyxkum', r: 'western' }, 'qixia': { n: '绮夏', r: 'zh' }, 'yuyuxiaotangyuaner': { n: '玉玉小汤圆儿', r: 'zh' },
        'creamy-spot': { n: 'Creamy Spot', r: 'western' }, 'xiaoyuasmr': { n: '小羽ASMR', r: 'zh' }, 'wokies': { n: 'Wokies', r: 'western' }, 'qingshuiyongmei': { n: '清水咏美', r: 'zh' },
        'thesoundofgirls': { n: 'The Sound of Girls', r: 'western' }, 'baekgaryeon': { n: '백가련', r: 'jp-kr' }, 'aminopikon': { n: '網野ぴこん', r: 'jp-kr' },
        'leemur': { n: 'Leemur', r: 'western' }, 'dooboo': { n: 'DOOBOO', r: 'jp-kr' }, 'hanyung': { n: 'hanyung', r: 'jp-kr' }, 'shuuukifan': { n: 'shuuukifan', r: 'jp-kr' },
        'xiaoniaodawang': { n: '小鸟大王', r: 'zh' }, 'nananightray': { n: 'Nananightray', r: 'jp-kr' }, 'lynn': { n: '千早澪Lynn', r: 'zh' },
        'emma-ruby': { n: 'Emma Ruby', r: 'western' }, 'mewlies': { n: 'Mewlies', r: 'western' }, 'tenshinano': { n: '天使なの', r: 'jp-kr' }, 'xiaoobushimian': { n: '小o不失眠', r: 'zh' },
        'gebidesusu': { n: '隔壁的苏苏', r: 'zh' }, 'quanquan': { n: '圈圈', r: 'zh' }, 'darcy-harpel': { n: 'Darcy Harpel', r: 'western' }, 'trisha-fisher': { n: 'Trisha fisher', r: 'western' },
        'ellie-alien': { n: 'Ellie Alien', r: 'western' }, 'kristinadanielle': { n: 'Kristinadanielle', r: 'western' }, 'liluo': { n: '梨落', r: 'zh' },
        'rizunya': { n: 'Rizunya', r: 'jp-kr' }, 'heatheredeffect': { n: 'HeatheredEffect', r: 'western' }, 'jujuyaoshuile': { n: '居居要睡了', r: 'zh' },
        'zhulinger': { n: '烛灵儿', r: 'zh' }, 'busy-b': { n: 'Busy B', r: 'western' }, 'claudy': { n: 'Claudy', r: 'western' }, 'dakota-b': { n: 'Dakota B', r: 'western' },
        'himetsu': { n: 'Hime_Tsu', r: 'jp-kr' }, 'jane-laneee': { n: 'Jane Laneee', r: 'western' }, 'qishishiyezila': { n: '其实是椰子啦', r: 'zh' },
        'xiaoyishule': { n: '小一熟了', r: 'zh' }, 'qiaqiaqiafanxiaosi': { n: '恰恰恰饭小斯', r: 'zh' }, 'melody': { n: 'Melody', r: 'western' }, 'yuanyuanouni': { n: '媛媛ouni', r: 'zh' },
        'taozibaby': { n: '桃子baby', r: 'zh' }, 'rmrm1813': { n: 'rmrm1813', r: 'jp-kr' }, 'unknown': { n: 'Unknown', r: 'western' }, 'yuuu': { n: 'YUUU', r: 'jp-kr' },
        'simka': { n: 'Simka', r: 'western' }, 'castaway': { n: 'Castaway', r: 'western' }, 'bunnyayu': { n: 'BunnyAyu', r: 'western' }, 'eunzel': { n: 'Eunzel', r: 'jp-kr' },
        'maoxianer': { n: '猫仙儿', r: 'zh' }, 'mads': { n: 'Mads', r: 'western' }, 'alejandra': { n: 'Alejandra', r: 'western' }, 'yuuu226': { n: 'YUUU226', r: 'jp-kr' },
        'baerasoni': { n: 'baerasoni', r: 'jp-kr' }, '1m8kaomaomao': { n: '1m8的烤猫猫', r: 'zh' }, 'arianarealtv': { n: 'ArianaRealTV', r: 'western' },
        'orenda': { n: 'Orenda', r: 'western' }, 'minii-asmr': { n: 'Minii ASMR', r: 'western' }, 'sara-asmr': { n: 'sara asmr', r: 'western' }, 'thenicolet': { n: 'theNicoleT', r: 'western' },
        'susuxuejie': { n: '酥酥学姐', r: 'zh' }, 'ruantanghoney': { n: '阮糖honey', r: 'zh' }, 'telishamaree': { n: 'Telishamaree', r: 'zh' },
        'foxenkin': { n: 'Foxenkin', r: 'zh' }, 'dainty-wilder-asmr': { n: 'Dainty Wilder ASMR', r: 'western' }, 'lei-asmr': { n: 'Lei asmr', r: 'western' },
        'aftynrose': { n: 'aftynrose', r: 'western' }, 'little-clover-whispers': { n: 'Little Clover Whispers', r: 'western' }, 'yahwa': { n: '야화님', r: 'jp-kr' },
        'yume': { n: 'YUME', r: 'jp-kr' }, 'goorm': { n: 'Goorm ASMR', r: 'jp-kr' }, 'reliquary': { n: 'Reliquary', r: 'western' }, 'pepero-nekoda': { n: 'Pepero Nekoda', r: 'western' },
        'qiaoqiao': { n: '桥桥', r: 'zh' }, 'yuanyuanxiaoshitou': { n: '圆圆小石头', r: 'zh' }, 'zhien': { n: '芝恩㱏', r: 'zh' }, 'meusagi-sakura': { n: '兎野さくら', r: 'jp-kr' },
        'komaru': { n: 'こまる', r: 'jp-kr' }, 'isshinfuran': { n: 'いっしんふらん', r: 'jp-kr' }, 'makoto': { n: 'まこと', r: 'jp-kr' },
        'ryokiryo-akiyama-haruru': { n: '涼貴涼 × 秋山はるる', r: 'jp-kr' }, 'hinata-yuka': { n: '陽向葵ゅか', r: 'jp-kr' },
        'sakurane-non': { n: '桜音のん', r: 'jp-kr' }, 'kizuki-sakura': { n: '輝月さくら', r: 'jp-kr' }, 'narimachi-kuki': { n: '成町茎', r: 'jp-kr' },
        'linaneyeon': { n: 'LinaNeyeon', r: 'western' }, 'erdaijiu': { n: '二呆啾', r: 'zh' }, 'yijiang33': { n: '一酱33', r: 'zh' },
        'fuwari': { n: 'fuwari', r: 'jp-kr' }, 'shipusugar': { n: '是噗sugar', r: 'zh' }, 'sayo': { n: '羽川小夜sayo', r: 'zh' },
        'xiaoxinyoumeishuijiao': { n: '小馨又没睡觉', r: 'zh' }, 'murmuriel': { n: 'Murmuriel', r: 'western' }, 'xiaoenya': { n: '小恩雅', r: 'zh' },
        'akino-kaede': { n: '秋野かえで', r: 'jp-kr' }, 'kagura-kotomi': { n: '神楽琴美', r: 'jp-kr' }, 'angela-5': { n: 'angela_5', r: 'western' },
        'alie-bloom': { n: 'AlieBloom', r: 'western' }, 'qiaoan': { n: '乔安', r: 'zh' }, 'xiaoyangmiao': { n: '小羊喵', r: 'zh' }, 'florescent': { n: 'Florescent', r: 'western' },
        'youlingmei': { n: '幽灵妹', r: 'jp-kr' }, 'otonashi-kurumi': { n: '音無来未', r: 'jp-kr' }, 'heartnova': { n: 'Heartnova', r: 'western' },
        'qiuqiuun': { n: 'QIUQIUUN', r: 'zh' }, 'rika': { n: '利香', r: 'jp-kr' }, 'haoyidakouxiangcai': { n: '薅一大口香菜', r: 'zh' },
        'nice-naisi': { n: 'Nice奶思', r: 'zh' }, 'wanan-yoyo': { n: '晚安yoyo', r: 'zh' }, 'mochinashi-amu': { n: '餅梨あむ', r: 'jp-kr' },
        'emilyuwo': { n: 'emilyuwo', r: 'western' }, 'yuliawenn': { n: 'yuliawenn', r: 'western' }, 'evadevil': { n: 'EvaDeVil', r: 'western' },
        'sleepysab': { n: 'Sleepysab', r: 'western' }, 'mysteriousgirlfriend': { n: 'Mysteriousgirlfriend', r: 'western' },
        'tapping': { n: 'tapping', r: 'zh' }, 'lingerqingyuzhumian': { n: '泠儿(轻语助眠)', r: 'zh' }, 'noemie-lili': { n: 'Noemie.lili', r: 'western' },
        'yeyeauau': { n: '椰椰auau', r: 'zh' }, 'lin': { n: 'Lin', r: 'western' }, 'kaylasummer': { n: 'KaylaSummer', r: 'western' }, 'sophia': { n: 'Sophia', r: 'western' },
        'wanwangaishuijiaole': { n: '皖皖该睡觉了', r: 'zh' }, 'nawoqushuijiaole': { n: '那我去睡觉了', r: 'zh' },
        'milaazul': { n: 'Milaazul', r: 'western' }, 'diana-rider': { n: 'Diana Rider', r: 'western' }, 'kate-kuray': { n: 'Kate Kuray', r: 'western' },
        'siren': { n: 'Siren', r: 'western' }, 'jodie-marie': { n: 'Jodie Marie', r: 'western' }, 'dahyun': { n: '다현（Dahyun）', r: 'jp-kr' },
        'seldea': { n: '셀데아（Seldea）', r: 'jp-kr' }, 'hari': { n: 'HARI', r: 'jp-kr' }, 'kuroneko-nyandafuru': { n: '黒猫にゃんだふる', r: 'jp-kr' },
        'hanyul': { n: '한율（Hanyul）', r: 'jp-kr' }, 'hatsukoi-himeka': { n: '初恋ひめか', r: 'jp-kr' }, 'xiaorougugu': { n: '小肉咕咕', r: 'zh' },
        'uping': { n: '유쟝（Yujyang）', r: 'jp-kr' }, 'akuma': { n: 'Akuma', r: 'western' }, 'xanne': { n: '잔느（XANNE）', r: 'jp-kr' },
        'myrteya': { n: 'Myrteya', r: 'western' }, 'canan': { n: '日南（Canan）', r: 'jp-kr' }, 'emmas-myspace': { n: "Emma's Myspace", r: 'western' },
        'student-naomi': { n: 'Naomi Dee', r: 'western' }, 'insonya': { n: '인손야（Insonya）', r: 'jp-kr' }, 'yujuuasmr': { n: '유주asmr（Yujuu ASMR）', r: 'jp-kr' },
        'yuanyuanasmr': { n: '媛媛ASMR', r: 'zh' }, 'sera': { n: 'Sera', r: 'jp-kr' }, 'tenshi-nano': { n: '天使nano', r: 'jp-kr' },
        'fukaki-yoru': { n: '深祈よる（Fukaki Yoru）', r: 'jp-kr' }, 'arilove': { n: 'Arilove', r: 'western' }, 'kapu-capu': { n: 'Kapu(capu)', r: 'western' },
        'glow': { n: 'ASMR Glow', r: 'western' }, 'minbureung': { n: '민부릉（Minbureung）', r: 'jp-kr' }, 'cham': { n: 'ちゃむ（Cham）', r: 'jp-kr' },
        'sleepyslug': { n: 'SleepySlug', r: 'western' }, 'seoa': { n: '서아', r: 'jp-kr' }, 'vuakina': { n: '聖娼女ヴァキナ', r: 'jp-kr' },
        'dollblush': { n: 'Dollblush', r: 'western' }, 'arin': { n: '아린', r: 'jp-kr' }, 'lizzie-le-strange': { n: 'Lizzie le strange', r: 'western' },
        'suzu': { n: 'SUZU', r: 'western' }, 'relax-asmr-lab': { n: 'relax ASMR Lab', r: 'western' }, 'adria-after-dark': { n: 'Adria After Dark', r: 'western' },
        'tsuki': { n: '暁tsuki', r: 'jp-kr' }, 'miyeon': { n: 'Miyeon', r: 'jp-kr' }, 'ijenz': { n: 'IJenz', r: 'western' }, 'vitamin': { n: 'VITAMIN', r: 'jp-kr' },
        'chia': { n: '月之瀬chia', r: 'jp-kr' }, 'vitsamin': { n: 'Vitsamin', r: 'western' }, 'yeongjasseokeul': { n: 'Yeongjasseokeul', r: 'jp-kr' },
        'solbi': { n: 'Solbi', r: 'jp-kr' }, 'aennim': { n: 'Aennim', r: 'jp-kr' }, 'santa-apua': { n: 'サンタ・アプア', r: 'jp-kr' }, 'fdjoa': { n: 'FDjoa', r: 'jp-kr' },
        'demura': { n: 'Demura', r: 'western' }, 'neya': { n: 'NEYA', r: 'jp-kr' }, 'meruku': { n: '鈴白めるく', r: 'jp-kr' }, 'tamanoihinoki': { n: '玉乃井ひのき', r: 'jp-kr' },
        'unipcorn': { n: 'unipcorn asmr', r: 'western' }, 'yotogi-sera': { n: '夜伽 sera', r: 'jp-kr' }, 'haleysasmr': { n: "Haley’s ASMR", r: 'western' },
        'ms-neferu': { n: 'ミス・ネフェルー', r: 'jp-kr' }, 'nyangnyangping': { n: '냥냥핑', r: 'jp-kr' }, 'beilaxiaojiejie': { n: '贝拉小姐姐', r: 'zh' },
        'hitsu': { n: '히츠', r: 'jp-kr' }, 'mini0': { n: '민이0', r: 'jp-kr' }, 'jellybeanasmr': { n: 'JellybeanASMR', r: 'western' }, 'rie': { n: '리에 ASMR', r: 'jp-kr' },
        'hakua-amou': { n: '天羽はくあ', r: 'jp-kr' }, 'konoe': { n: '코노에', r: 'jp-kr' }, 'nalbi': { n: 'Nalbi', r: 'jp-kr' }, 'runa-asmr-c1r': { n: 'runa ASMR', r: 'jp-kr' },
        'alice-delish': { n: 'Alice Delish', r: 'western' }, 'zelda-creates': { n: 'ZeldaCreates', r: 'western' }
    };
    for (var k in fallback) {
        if (!cr[k]) cr[k] = fallback[k].n;
        if (!rg[k]) rg[k] = fallback[k].r;
    }

    _AH_CREATORS = cr;
    _AH_REGIONS = rg;
    
    if (Object.keys(cr).length > 10) {
        try { source.setVariable(JSON.stringify({creators: cr, regions: rg})); } catch(e) {}
    }
    
    return { playCounts: pc, creators: cr, regions: rg };
}

function ahGetName(slug) {
    if (!slug) return '';
    var dict = ahGetDicts();
    var key = String(slug).toLowerCase().trim();
    return dict.creators[key] || slug;
}

function ahLangName(code){var m={'mixed':'混合','zh':'中文','zh-cn':'中文','zh-tw':'繁体中文','ja':'日语','jp':'日语','ko':'韩语','kr':'韩语','en':'英语','jp-kr':'日韩','western':'欧美','all':'全站'};var c=String(code||'').toLowerCase().trim();return m[c]||(c?c.toUpperCase():'未知');}

function ahCreatorRegion(clip, dict) {
    var creator = String(clip && clip.creator || "").toLowerCase().trim();
    var known = creator && dict && dict.regions ? String(dict.regions[creator] || "").toLowerCase() : "";
    if (known === "zh" || known === "jp-kr" || known === "western") return known;
    if (clip && clip.zhOnly === true) return "zh";
    var language = String(clip && clip.language || "").toLowerCase().trim();
    if (language === "zh" || language === "zh-cn" || language === "zh-tw") return "zh";
    if (language === "ja" || language === "jp" || language === "ko" || language === "kr") return "jp-kr";
    if (language === "en" || language === "mixed") return "western";
    return "";
}
function ahCreatorRegion(clip, dict) {
    var creator = String(clip && clip.creator || "").toLowerCase().trim();
    var known = creator && dict && dict.regions ? String(dict.regions[creator] || "").toLowerCase() : "";
    if (known === "zh" || known === "jp-kr" || known === "western") return known;
    if (clip && clip.zhOnly === true) return "zh";
    var language = String(clip && clip.language || "").toLowerCase().trim();
    if (language === "zh" || language === "zh-cn" || language === "zh-tw") return "zh";
    if (language === "ja" || language === "jp" || language === "ko" || language === "kr") return "jp-kr";
    if (language === "en" || language === "mixed") return "western";
    return "";
}
function ahList(s, url) {
    var dict = ahGetDicts();
    var data = ahJson(s);
    var clips = data && Array.isArray(data.clips) ? data.clips : [];
    var region = ahParam(url, "region") || "all";
    var active = /[?&]ah_active=1(?:&|$)/.test(String(url || ""));
    var wantedRaw = ahParam(url, "ah_tags");
    var wanted = wantedRaw ? wantedRaw.split(",").filter(function(v) { return !!v; }) : [];
    var mode = ahParam(url, "ah_mode") === "or" ? "or" : "and";
    var output = [];
    for (var i = 0; i < clips.length; i++) {
        var clip = clips[i];
        if (!clip || !clip.slug || !clip.title) continue;
        if (clip.status && clip.status !== "published") continue;
        if (region !== "all" && ahCreatorRegion(clip, dict) !== region) continue;
        if (active && wanted.length) {
            var actual = [];
            var fields = ["tags", "tagSlugs", "triggers", "tag_slugs", "triggerSlugs"];
            for (var f = 0; f < fields.length; f++) {
                var values = clip[fields[f]];
                if (values == null) continue;
                if (!Array.isArray(values)) values = String(values).split(/[,，、;；|]+|\s+/);
                for (var j = 0; j < values.length; j++) {
                    var tag = values[j];
                    if (tag && typeof tag === "object") tag = tag.slug || tag.tagSlug || tag.id || tag.name || "";
                    tag = String(tag || "").toLowerCase().trim();
                    if (tag && actual.indexOf(tag) < 0) actual.push(tag);
                }
            }
            var normalized = wanted.map(function(v) { return String(v).toLowerCase().trim(); });
            var matched = mode === "and"
                ? normalized.every(function(v) { return actual.indexOf(v) >= 0; })
                : normalized.some(function(v) { return actual.indexOf(v) >= 0; });
            if (!matched) continue;
        }
        if (dict.playCounts && dict.playCounts[clip.slug] !== undefined) clip.playCount = dict.playCounts[clip.slug];
        clip._type = "clip";
        output.push(clip);
    }
    return ahSortClips(output, url).map(function(item) { return JSON.stringify(item); });
}

function ahSearchAll(resultHtml, url) {
    var dict = ahGetDicts();
    var kw = (ahParam(url, 'ah_q') || ahParam(url, 'q') || ahParam(url, 'key') || '').toLowerCase().trim();
    if(!kw) return [];
    
    var d = ahJson(resultHtml);
    var a = d && Array.isArray(d.clips) ? d.clips : [];
    var out = [];
    
    for(var i=0; i<a.length; i++) {
        var c = a[i];
        if(!c || !c.slug) continue;
        
        var match = false;
        var title = (c.title || '').toLowerCase();
        var creator = (c.creator || '').toLowerCase();
        var displayName = dict.creators[creator] ? String(dict.creators[creator]).toLowerCase() : '';
        
        if (title.indexOf(kw) >= 0 || creator.indexOf(kw) >= 0 || (displayName && displayName.indexOf(kw) >= 0)) {
            match = true;
        }
        
        if(match) {
            if(c.creator) c.creator = ahGetName(c.creator);
            if(dict.playCounts && dict.playCounts[c.slug] !== undefined) {
                c.playCount = dict.playCounts[c.slug];
            }
            c._type = 'clip';
            out.push(c);
        }
    }
    return out.map(function(c){ return JSON.stringify(c); });
}

function ahHtmlList(s,url){var html=String(s||'');var u=String(url||'');var isCreatorIndex=/\/creators\/?(?:[?#]|$)/i.test(u);var isCreatorDetail=/\/creator\/[^/?#]+\/?(?:[?#]|$)/i.test(u);var out=[];var re=/<a\b([^>]*)>([\s\S]*?)<\/a>/gi;var m;while((m=re.exec(html))!==null){var attrs=m[1]||'';var body=m[2]||'';var cm=attrs.match(/\bclass\s*=\s*["']([^"']*)["']/i);var hm=attrs.match(/\bhref\s*=\s*["']([^"']+)["']/i);if(!hm)continue;var cls=cm?cm[1]:'';var href=hm[1];var isCreator=/\bcreator-card\b/.test(cls)&&/\/creator\//i.test(href);var isClip=/\bclip-card\b/.test(cls)&&/\/clip\//i.test(href);if(isCreatorIndex&&!isCreator)continue;if(isCreatorDetail&&!isClip)continue;if(!isCreatorIndex&&!isCreatorDetail&&!isClip)continue;var h3=body.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i);var title=ahText(h3?h3[1]:'');if(!title){var altTitle=attrs.match(/\btitle\s*=\s*["']([^"']+)["']/i);title=ahText(altTitle?altTitle[1]:'');}if(!title)continue;var im=body.match(/<img\b[^>]*\b(?:src|data-src)\s*=\s*["']([^"']+)["'][^>]*>/i);var cover=im?im[1]:'';if(!cover){var bg=(attrs+' '+body).match(/background-image\s*:\s*url\(['"]?([^'")]+)['"]?\)/i);if(bg)cover=bg[1];}if(!cover){var sm=body.match(/<source\b[^>]*\bsrcset\s*=\s*["']([^"']+)["']/i);if(sm){cover=sm[1].split(',')[0].trim().split(/\s+/)[0];}}var sm2=href.match(isCreator?/\/creator\/([^/?#]+)/i:/\/clip\/([^/?#]+)/i);var slug=sm2?sm2[1]:'';if(!slug)continue;var fullHref=href;if(/^\//.test(fullHref)){fullHref='https://asmrhoney.com'+fullHref;}var fullCover=cover;if(fullCover&&/^\//.test(fullCover)){fullCover='https://asmrhoney.com'+fullCover;}var c={_type:isCreator?'creator':'htmlclip',slug:slug,href:fullHref,title:title,coverUrl:fullCover,creator:'',tags:[],intro:'',duration:'',language:'',playCount:''};if(isCreator){c.creator=title;var meta=body.match(/<div\b[^>]*class=["'][^"']*clip-meta[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);c.intro=ahText(meta?meta[1]:'');}else{var cr=body.match(/<span\b[^>]*class=["'][^"']*creator-name[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);c.creator=ahText(cr?cr[1]:'');var dt=body.match(/<span\b[^>]*class=["'][^"']*clip-date["'][^>]*>([\s\S]*?)<\/span>/i);var du=body.match(/<span\b[^>]*class=["'][^"']*duration-pill["'][^>]*>([\s\S]*?)<\/span>/i);var pc=body.match(/<span\b[^>]*class=["'][^"']*card-play-number["'][^>]*>([\s\S]*?)<\/span>/i);var date=ahText(dt?dt[1]:'');c.duration=ahText(du?du[1]:'');c.playCount=ahText(pc?pc[1]:'');c._sortDate=date;c.intro=(c.duration?'时长：'+c.duration+'；':'')+(date?'日期：'+date+'；':'')+(c.playCount?'播放量：'+c.playCount:'');var tr=/<span\b([^>]*)>([\s\S]*?)<\/span>/gi;var tm;while((tm=tr.exec(body))!==null){var tg=(tm[1]||'').match(/\bdata-trigger-slug\s*=\s*["']([^"']+)["']/i);if(tg)c.tags.push(tg[1]);}}out.push(c);}if(!isCreatorIndex){out=ahSortClips(out,u);}return out.map(function(c){return JSON.stringify(c);});}
function ahAutoList(s,url){return ahList(s,String(url||''));}

function ahRequest(url) {
    var target = String(url || "");
    if (!/^https?:\/\//i.test(target)) target = ROOT_URL + (target.charAt(0) === "/" ? "" : "/") + target;
    var response = java.ajax(target);
    return String(response == null ? "" : response);
}
function ahAbsolute(url) {
    var value = String(url || "").trim();
    if (!value) return "";
    if (/^https?:\/\//i.test(value)) return value;
    if (value.indexOf("//") === 0) return "https:" + value;
    return value.charAt(0) === "/" ? ROOT_URL + value : ROOT_URL + "/" + value;
}
function ahDecode(value) {
    return String(value || "").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"')
        .replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,"<").replace(/&gt;/gi,">");
}
function ahAttr(html, name) {
    var re = new RegExp("\\b" + name + "\\s*=\\s*([\"'])([\\s\\S]*?)\\1", "i");
    var match = String(html || "").match(re);
    return match ? ahDecode(match[2]) : "";
}
function ahMeta(html, property) {
    var source = String(html || "");
    var re = new RegExp("<meta\\b[^>]*(?:property|name)=[\"']" + property + "[\"'][^>]*>", "i");
    var match = source.match(re);
    if (match) return ahAttr(match[0], "content");
    var re2 = new RegExp("<meta\\b[^>]*content=[\"']([^\"']*)[\"'][^>]*(?:property|name)=[\"']" + property + "[\"'][^>]*>", "i");
    match = source.match(re2);
    return match ? ahDecode(match[1]) : "";
}
function ahHtmlTitle(html) {
    var match = String(html || "").match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
    if (!match) match = String(html || "").match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    return match ? ahText(match[1]) : "";
}
function ahParseJsonItems(values) {
    var result = [];
    if (!values || typeof values.length !== "number") return result;
    for (var i = 0; i < values.length; i++) {
        try {
            var item = typeof values[i] === "string" ? JSON.parse(values[i]) : values[i];
            if (item && typeof item === "object") result.push(item);
        } catch (ignored) {}
    }
    return result;
}
function ahQuery(url, key, value) {
    var target = String(url || "");
    var encoded = encodeURIComponent(String(value == null ? "" : value));
    var re = new RegExp("([?&])" + key + "=[^&#]*", "i");
    if (re.test(target)) return target.replace(re, "$1" + key + "=" + encoded);
    return target + (target.indexOf("?") >= 0 ? "&" : "?") + key + "=" + encoded;
}
function ahFilterValues(filters, key) {
    if (!filters || filters[key] == null) return [];
    var value = filters[key];
    if (Array.isArray(value)) return value.map(function(v) { return String(v); });
    if (typeof value === "object") {
        if (Array.isArray(value.values)) return value.values.map(function(v) { return String(v); });
        if (value.value != null) return [String(value.value)];
    }
    return [String(value)];
}
function ahBuildConditions(url, filters) {
    var target = String(url || "");
    var selected = ahFilterValues(filters, "tags");
    var tags = [];
    for (var i = 0; i < selected.length; i++) {
        var name = String(selected[i] || "").trim();
        if (!name || name === "全部" || name === "无") continue;
        if (TAG_MAP[name] && tags.indexOf(TAG_MAP[name]) < 0) tags.push(TAG_MAP[name]);
    }
    var regionValues = ahFilterValues(filters, "region");
    var regionName = regionValues.length ? regionValues[0] : "";
    var regionMap = { "全站":"all", "中文":"zh", "日韩":"jp-kr", "欧美":"western", "全部":"all" };
    var region = regionMap[regionName] || regionName || ahParam(target, "region") || "all";
    var modeValues = ahFilterValues(filters, "mode");
    var modeName = modeValues.length ? modeValues[0] : "";
    var mode = /or|任意/i.test(modeName) ? "or" : (modeName ? "and" : (ahParam(target, "ah_mode") || "and"));
    target = ahQuery(target, "region", region);
    if (tags.length) {
        target = ahQuery(target, "ah_active", "1");
        target = ahQuery(target, "ah_tags", tags.join(","));
        target = ahQuery(target, "ah_mode", mode);
    } else {
        target = target.replace(/([?&])ah_active=1(&|$)/, "$1").replace(/[?&]ah_tags=[^&]*/i, "");
    }
    return target;
}
function ahBuildApiUrl(base, page, sortKey, filters, keyword) {
    var sort = String(sortKey || ahParam(base, "ah_sort") || "updated");
    if (["views", "duration", "updated"].indexOf(sort) < 0) sort = "updated";
    var conditions = ahBuildConditions(base, filters);
    var region = ahParam(conditions, "region") || "all";
    var tags = ahParam(conditions, "ah_tags");
    var mode = ahParam(conditions, "ah_mode") || "and";
    var target = ROOT_URL + "/data/clips-search.json";
    target = ahQuery(target, "region", region);
    target = ahQuery(target, "ah_sort", sort);
    if (keyword != null && String(keyword).trim()) target = ahQuery(target, "ah_q", String(keyword).trim());
    if (tags) {
        target = ahQuery(target, "ah_active", "1");
        target = ahQuery(target, "ah_tags", tags);
        target = ahQuery(target, "ah_mode", mode);
    }
    if (Number(page) > 1) target = ahQuery(target, "page", Math.max(1, Number(page)));
    return target;
}
function ahWorkFromClip(item) {
    if (!item || !item.slug || !item.title) return null;
    var slug = String(item.slug).replace(/^\/+|\/+$/g, "");
    var duration = ahDuration(item.duration);
    var intro = [];
    if (duration && duration !== "0:00") intro.push("时长：" + duration);
    if (item.language) intro.push("语言：" + ahLangName(item.language));
    if (item.playCount != null && item.playCount !== "") intro.push("播放量：" + item.playCount);
    return {
        name: String(item.title),
        author: item.creator ? String(item.creator) : "",
        bookUrl: ROOT_URL + "/clip/" + slug + "/",
        coverUrl: ahAbsolute(item.coverUrl || item.thumbnail || item.image || ""),
        duration: duration && duration !== "0:00" ? duration : "",
        intro: intro.join("；"),
        kind: ahTranslateTags(item.tags),
        wordCount: item.playCount == null ? "" : String(item.playCount),
        type: 4
    };
}
function ahItemsFromApi(data, url, keyword) {
    var normalized = ahParseJsonItems(ahList(data, url));
    var result = [];
    var seen = {};
    var kw = String(keyword || "").toLowerCase().trim();
    var dict = ahGetDicts();
    for (var i = 0; i < normalized.length; i++) {
        var item = normalized[i];
        if (kw) {
            var title = String(item.title || "").toLowerCase();
            var creator = String(item.creator || "").toLowerCase();
            var creatorName = dict.creators[String(item.creator || "").toLowerCase()] || creator;
            creatorName = String(creatorName).toLowerCase();
            var titleEn = String(item.title_en || "").toLowerCase();
            var titleJa = String(item.title_ja || "").toLowerCase();
            var titleKo = String(item.title_ko || "").toLowerCase();
            if (title.indexOf(kw) < 0 && titleEn.indexOf(kw) < 0 && titleJa.indexOf(kw) < 0 &&
                titleKo.indexOf(kw) < 0 && creator.indexOf(kw) < 0 && creatorName.indexOf(kw) < 0) continue;
        }
        var work = ahWorkFromClip(item);
        if (!work || seen[work.bookUrl]) continue;
        seen[work.bookUrl] = true;
        result.push(work);
    }
    return result;
}

/* 搜索：关键词、区域、标签多选及 AND/OR，排序均映射到站点 JSON API。 */
function getSearchSorts(key) {
    return [
        { key: "updated", label: "最新更新", default: true },
        { key: "views", label: "观看次数" },
        { key: "duration", label: "视频时长" }
    ];
}
function getSearchFilters(key) {
    return [
        { key: "tags", label: "标签（可多选）", type: "multiSelect", values: ["全部"].concat(Object.keys(TAG_MAP)) },
        { key: "mode", label: "标签匹配", type: "select", values: ["全部符合（AND）", "任意符合（OR）"] },
        { key: "region", label: "区域", type: "select", values: ["全站", "中文", "日韩", "欧美"] }
    ];
}
function search(key, page, sortKey, filters) {
    var currentPage = Math.max(1, Number(page) || 1);
    var target = ahBuildApiUrl(ROOT_URL + "/data/clips-search.json", currentPage, sortKey || "updated", filters || {}, key);
    var result = ahItemsFromApi(ahRequest(target), target, key);
    java.log("[ASMRHoney搜索] page=" + currentPage + " sort=" + (sortKey || "updated") + " count=" + result.length);
    return result;
}

/* 发现：普通作品列表，动态排序和筛选真实进入请求参数。 */
function getExploreSorts(url) {
    return [
        { key: "updated", label: "更新时间", default: true },
        { key: "views", label: "观看次数" },
        { key: "duration", label: "视频时长" }
    ];
}
function getExploreFilters(url) {
    return [
        { key: "tags", label: "标签（可多选）", type: "multiSelect", values: ["全部"].concat(Object.keys(TAG_MAP)) },
        { key: "mode", label: "匹配模式", type: "select", values: ["全部符合（AND）", "任意符合（OR）"] },
        { key: "region", label: "区域", type: "select", values: ["全站", "中文", "日韩", "欧美"] }
    ];
}
function explore(url, page, sortKey, filters) {
    var currentPage = Math.max(1, Number(page) || 1);
    var sourceUrl = String(url || ROOT_URL + "/data/clips-page-1.json?region=all&ah_sort=updated");
    if (/\/creators\/?(?:[?#]|$)/i.test(sourceUrl) || /\/creator\//i.test(sourceUrl)) return [];
    var target = ahBuildApiUrl(sourceUrl, currentPage, sortKey || ahParam(sourceUrl, "ah_sort") || "updated", filters || {}, null);
    var result = ahItemsFromApi(ahRequest(target), target, null);
    java.log("[ASMRHoney发现] page=" + currentPage + " url=" + target + " count=" + result.length);
    return result;
}

/* 作品详情：从原始 HTML 读取封面、简介、作者和标签。 */
function getBookInfo(book) {
    var url = String(book.bookUrl || "");
    if (/[?&]audioTrack=/.test(url)) {
        return { name: String(book.name || "ASMR 音频"), author: String(book.author || ""),
            intro: "作者主页音频轨道", coverUrl: String(book.coverUrl || ""), kind: "音频", tocUrl: url, type: 4 };
    }
    var html = ahRequest(url);
    var title = ahHtmlTitle(html) || String(book.name || "");
    var cover = ahMeta(html, "og:image") || String(book.coverUrl || "");
    var intro = ahMeta(html, "og:description") || ahMeta(html, "description") || String(book.intro || "");
    var creatorMatch = html.match(/href=["'](?:https?:\/\/asmrhoney\.com)?\/creator\/([^\/"'?#]+)["']/i);
    var creatorSlug = creatorMatch ? creatorMatch[1] : "";
    var dict = ahGetDicts();
    var author = creatorSlug ? (dict.creators[String(creatorSlug).toLowerCase()] || creatorSlug) : String(book.author || "");
    var tags = [];
    var tagRe = /data-trigger-slug=["']([^"']+)["']/gi;
    var match;
    while ((match = tagRe.exec(html)) !== null) {
        var translated = ahTranslateTags([match[1]]);
        if (translated && tags.indexOf(translated) < 0) tags.push(translated);
    }
    return { name: title, author: author, coverUrl: ahAbsolute(cover), intro: intro,
        kind: tags.length ? tags.join("、") : String(book.kind || ""), tocUrl: url, type: 4 };
}

/* 视频 og:video 与作者主页 audioTrack CDN 地址。 */
function ahMediaUrl(html, chapterUrl) {
    var url = String(chapterUrl || "");
    var audio = url.match(/[?&]audioTrack=([^&#]+)/i);
    if (audio) {
        var id = audio[1];
        try { id = decodeURIComponent(id); } catch (ignored) {}
        return "https://cdn.asmrhoney.com/audio/" + id + "/audio.mp3";
    }
    var video = ahMeta(html, "og:video");
    if (!video) {
        var match = String(html || "").match(/<meta\b[^>]*content=["']([^"']+)["'][^>]*property=["']og:video["']/i);
        if (match) video = ahDecode(match[1]);
    }
    if (!video) {
        var source = String(html || "").match(/<source\b[^>]*src=["']([^"']+)["'][^>]*>/i);
        if (source) video = ahDecode(source[1]);
    }
    return ahAbsolute(video);
}
function getChapters(book) {
    var url = String(book.tocUrl || book.bookUrl || "");
    var audio = url.match(/[?&]audioTrack=([^&#]+)/i);
    if (audio) {
        var id = audio[1];
        try { id = decodeURIComponent(id); } catch (ignored) {}
        return [{ title: String(book.name || "音频"), url: url,
            resourceUrl: "https://cdn.asmrhoney.com/audio/" + id + "/audio.mp3" }];
    }
    var html = ahRequest(url);
    var mediaUrl = ahMediaUrl(html, url);
    if (!mediaUrl) throw "ASMRHoney：作品页未找到可播放的视频地址";
    return [{ title: String(book.name || ahHtmlTitle(html) || "在线播放"), url: url, resourceUrl: mediaUrl }];
}
function getContent(chapter, book, nextChapterUrl) {
    if (chapter && chapter.resourceUrl) return String(chapter.resourceUrl);
    var url = String(chapter && chapter.url || book && book.bookUrl || "");
    var media = ahMediaUrl(ahRequest(url), url);
    if (!media) throw "ASMRHoney：未能提取视频或音频播放地址";
    return media;
}

/* 作者目录和人物主页：使用 legado.profile v1，人物与作品保持不同数据模型。 */
function getProfileCapabilities() {
    return {
        protocol: "legado.profile",
        version: 1,
        capabilities: {
            profileList: true, profileDetail: true, profileWorks: true,
            profileWorkSorts: true, profileWorkFilters: true
        },
        directories: [
            { id: "creators", title: "全部作者", url: ROOT_URL + "/creators/", itemType: "profile" }
        ]
    };
}
function ahProfileSlug(url) {
    var match = String(url || "").match(/\/creator\/([^/?#]+)/i);
    return match ? match[1] : "";
}
function ahProfileItem(item) {
    if (!item || item._type !== "creator" || !item.slug || !item.title) return null;
    return {
        sourceProfileId: String(item.slug), name: String(item.title),
        profileUrl: ahAbsolute(item.href || ("/creator/" + item.slug + "/")),
        avatarUrl: ahAbsolute(item.coverUrl || ""), intro: String(item.intro || ""), extraInfo: {}
    };
}
function ahNextPage(html, currentPage) {
    var source = String(html || "");
    var links = source.match(/<a\b[^>]*href=["'][^"']+["'][^>]*>[\s\S]*?<\/a>/gi) || [];
    var candidates = [];
    for (var i = 0; i < links.length; i++) {
        var link = links[i];
        var href = ahAttr(link, "href");
        var label = ahText(link.replace(/<[^>]*>/g, " "));
        var rel = ahAttr(link, "rel");
        var aria = ahAttr(link, "aria-label");
        if (/next/i.test(rel + " " + aria) || /下一页|下页|next/i.test(label)) return ahAbsolute(href);
        var pageMatch = href.match(/[?&](?:page|paged)=([0-9]+)/i) || href.match(/\/page\/([0-9]+)(?:\/|$)/i);
        if (pageMatch && Number(pageMatch[1]) > currentPage) candidates.push({ page: Number(pageMatch[1]), url: ahAbsolute(href) });
    }
    candidates.sort(function(a, b) { return a.page - b.page; });
    return candidates.length ? candidates[0].url : "";
}
function ahPageUrl(url, page) {
    var target = String(url || "");
    var current = Math.max(1, Number(page) || 1);
    if (current <= 1) return target;
    if (/([?&])page=/.test(target)) return ahQuery(target, "page", current);
    if (/\/page\/[0-9]+\/?$/i.test(target)) return target.replace(/\/page\/[0-9]+\/?$/i, "/page/" + current + "/");
    return ahQuery(target, "page", current);
}
function ahProfilesFromStreamers(raw) {
    var data = ahJson(raw);
    var records = [];
    function walk(value, depth) {
        if (!value || depth > 8) return;
        if (Array.isArray(value)) {
            for (var i = 0; i < value.length; i++) walk(value[i], depth + 1);
            return;
        }
        if (typeof value !== "object") return;
        var slug = value.slug || value.creatorSlug || value.username || value.id;
        var name = value.displayName || value.display_name || value.name || value.title;
        if (slug != null && name != null && String(slug).trim() && String(name).trim()) {
            records.push(value);
        }
        for (var key in value) {
            if (Object.prototype.hasOwnProperty.call(value, key) && value[key] && typeof value[key] === "object") {
                walk(value[key], depth + 1);
            }
        }
    }
    walk(data, 0);
    if (!records.length) {
        var source = String(raw || "");
        var blocks = source.split('"slug":');
        for (var j = 1; j < blocks.length; j++) {
            var block = blocks[j];
            var sm = block.match(/^\s*"([^"]+)"/);
            if (!sm) continue;
            var nm = block.match(/"(?:displayName|display_name|name|title)"\s*:\s*"([^"]+)"/i);
            if (!nm) continue;
            var am = block.match(/"(?:avatarUrl|avatar_url|avatar|image|coverUrl|cover_url)"\s*:\s*"([^"]+)"/i);
            var im = block.match(/"(?:intro|description|bio)"\s*:\s*"([^"]*)"/i);
            records.push({slug:sm[1],displayName:nm[1],avatarUrl:am?am[1]:"",intro:im?im[1]:""});
        }
    }
    var result = [];
    var seen = {};
    for (var k = 0; k < records.length; k++) {
        var item = records[k];
        var id = String(item.slug || item.creatorSlug || item.username || item.id || "").trim();
        var name = String(item.displayName || item.display_name || item.name || item.title || "").trim();
        if (!id || !name || seen[id.toLowerCase()]) continue;
        seen[id.toLowerCase()] = true;
        var avatar = item.avatarUrl || item.avatar_url || item.avatar || item.image || item.coverUrl || item.cover_url || "";
        var intro = item.intro || item.description || item.bio || "";
        result.push({
            sourceProfileId: id,
            name: name,
            profileUrl: ROOT_URL + "/creator/" + encodeURIComponent(id) + "/",
            avatarUrl: ahAbsolute(avatar),
            intro: String(intro || ""),
            extraInfo: { region: String(item.region || "") }
        });
    }
    result.sort(function(a, b) {
        return a.name.localeCompare(b.name);
    });
    return result;
}
function ahCreatorCardProfiles(html) {
    var sourceHtml = String(html || "");
    var cards = sourceHtml.match(/<a\b[^>]*class=["'][^"']*\bcreator-card\b[^"']*["'][^>]*>[\s\S]*?<\/a>/gi) || [];
    var result = [];
    var seen = {};
    for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        var opening = card.match(/^<a\b[^>]*>/i);
        var href = ahAttr(opening ? opening[0] : card, "href");
        var slug = ahProfileSlug(href);
        if (!slug || seen[slug.toLowerCase()]) continue;
        var heading = card.match(/<h3\b[^>]*>[\s\S]*?<\/h3>/i);
        var headingHtml = heading ? heading[0] : "";
        var name = ahAttr(headingHtml, "data-creator-zh") || ahText(headingHtml);
        if (!name) name = slug;
        var image = card.match(/<img\b[^>]*>/i);
        var imageUrl = image ? (ahAttr(image[0], "src") || ahAttr(image[0], "data-src")) : "";
        if (!imageUrl) {
            var source = card.match(/<source\b[^>]*srcset=["']([^"']+)/i);
            if (source) imageUrl = source[1].split(",")[0].trim().split(/\s+/)[0];
        }
        var meta = card.match(/<div\b[^>]*class=["'][^"']*\bclip-meta\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
        var countMatch = ahText(meta ? meta[1] : "").match(/([0-9,]+)/);
        var count = countMatch ? Number(countMatch[1].replace(/,/g, "")) : null;
        var tags = [];
        var tagRe = /data-trigger-slug=["']([^"']+)["']/gi;
        var tagMatch;
        while ((tagMatch = tagRe.exec(card)) !== null) tags.push(tagMatch[1]);
        seen[slug.toLowerCase()] = true;
        result.push({
            sourceProfileId: slug,
            name: name,
            profileUrl: ahAbsolute(href),
            avatarUrl: ahAbsolute(imageUrl),
            intro: tags.length ? ahTranslateTags(tags) : "",
            workCount: count,
            extraInfo: {
                creatorEn: ahAttr(headingHtml, "data-creator-en"),
                creatorJa: ahAttr(headingHtml, "data-creator-ja"),
                creatorKo: ahAttr(headingHtml, "data-creator-ko")
            }
        });
    }
    return result;
}
function getProfileList(url, page, filters, cursor) {
    var target = ROOT_URL + "/creators/";
    var html = ahRequest(target);
    var items = ahCreatorCardProfiles(html);
    java.log("[ASMRHoney作者目录] url=" + target + " total=" + items.length + " singlePage=true");
    return { items: items, page: 1, nextPageUrl: null, hasNext: false };
}
function getProfile(profile, profileUrl) {
    var url = ahAbsolute(profileUrl || profile && profile.profileUrl || "");
    if (!url) throw "ASMRHoney：作者主页地址为空";
    var html = ahRequest(url);
    var title = ahHtmlTitle(html) || String(profile && profile.name || "");
    var slug = ahProfileSlug(url);
    var dict = ahGetDicts();
    var name = slug && dict.creators[String(slug).toLowerCase()] ? dict.creators[String(slug).toLowerCase()] : title;
    var avatar = "";
    var avatarMatch = html.match(/(?:src|data-src)=["']([^"']*creator-avatars\/[^"']+)["']/i);
    if (avatarMatch) avatar = ahAbsolute(avatarMatch[1]);
    var intro = ahMeta(html, "og:description") || "";
    var count;
    var countMatch = html.match(/([0-9,]+)\s*(?:clips|videos|作品|条内容)/i);
    if (countMatch) count = Number(countMatch[1].replace(/,/g, ""));
    return {
        sourceProfileId: slug, name: name || title, profileUrl: url,
        avatarUrl: avatar || String(profile && profile.avatarUrl || ""), intro: intro,
        workCount: count == null && profile ? profile.workCount : count, extraInfo: {}
    };
}
function getProfileWorkSorts(profile, profileUrl) {
    return [
        { key: "updated", label: "最新发布", default: true },
        { key: "views", label: "观看次数" },
        { key: "duration", label: "视频时长" }
    ];
}
function getProfileWorkFilters(profile, profileUrl) {
    return [
        { key: "tags", label: "标签（可多选）", type: "multiSelect", values: ["全部"].concat(Object.keys(TAG_MAP)) },
        { key: "mode", label: "标签匹配", type: "select", values: ["全部符合（AND）", "任意符合（OR）"] }
    ];
}
function ahFilterProfileWorks(items, filters) {
    var selected = ahFilterValues(filters, "tags");
    var wanted = [];
    for (var i = 0; i < selected.length; i++) {
        var name = String(selected[i] || "").trim();
        if (!name || name === "全部" || name === "无") continue;
        if (TAG_MAP[name] && wanted.indexOf(TAG_MAP[name]) < 0) wanted.push(TAG_MAP[name]);
    }
    if (!wanted.length) return items;
    var modeValues = ahFilterValues(filters, "mode");
    var useOr = modeValues.length && /or|任意/i.test(modeValues[0]);
    return items.filter(function(item) {
        var tags = Array.isArray(item.tags) ? item.tags : [];
        var matched = 0;
        for (var j = 0; j < wanted.length; j++) {
            if (tags.indexOf(wanted[j]) >= 0) matched++;
        }
        return useOr ? matched > 0 : matched === wanted.length;
    });
}
function getProfileWorks(profile, page, cursor, profileUrl, sortKey, filters) {
    var currentPage = Math.max(1, Number(page) || 1);
    var url = ahAbsolute(profileUrl || profile && profile.profileUrl || "");
    if (!url) throw "ASMRHoney：作者主页地址为空";
    var target = cursor ? ahAbsolute(cursor) : ahPageUrl(url, currentPage);
    var html = ahRequest(target);
    var parsed = ahParseJsonItems(ahHtmlList(html, target));
    parsed = ahFilterProfileWorks(parsed, filters || {});
    parsed = ahSortClips(parsed, "https://asmrhoney.com/?ah_sort=" + encodeURIComponent(sortKey || "updated"));
    var items = [];
    var seen = {};
    for (var i = 0; i < parsed.length; i++) {
        var item = parsed[i];
        if (item._type === "htmlclip" || item._type === "clip") {
            var work = ahWorkFromClip(item);
            if (work && !seen[work.bookUrl]) {
                seen[work.bookUrl] = true;
                items.push(work);
            }
        }
    }
    /* 作者主页的 audio-card 作为独立可播放作品返回。 */
    var articleRe = /<article\b([^>]*)>([\s\S]*?)<\/article>/gi;
    var article;
    while ((article = articleRe.exec(html)) !== null) {
        var attrs = article[1] || "";
        var body = article[2] || "";
        if (!/\baudio-card\b/i.test(attrs)) continue;
        var titleMatch = body.match(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i);
        var idMatch = (attrs + " " + body).match(/data-audio-track=["']([^"']+)["']/i);
        if (!titleMatch || !idMatch) continue;
        var audioId = idMatch[1];
        try { audioId = decodeURIComponent(audioId); } catch (ignored) {}
        var audioUrl = url + (url.indexOf("?") >= 0 ? "&" : "?") + "audioTrack=" + encodeURIComponent(audioId);
        if (seen[audioUrl]) continue;
        seen[audioUrl] = true;
        var imageMatch = body.match(/<img\b[^>]*(?:src|data-src)=["']([^"']+)["']/i);
        items.push({
            name: ahText(titleMatch[1]), author: String(profile && profile.name || ""),
            bookUrl: audioUrl, coverUrl: imageMatch ? ahAbsolute(imageMatch[1]) : "",
            intro: "作者主页音频轨道", kind: "音频", type: 4
        });
    }
    var next = ahNextPage(html, currentPage);
    java.log("[ASMRHoney作者作品] page=" + currentPage + " count=" + items.length + " next=" + !!next);
    return { items: items, page: currentPage, nextPageUrl: next || null, hasNext: !!next };
}
