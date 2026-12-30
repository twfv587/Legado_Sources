/**
 * 18Comic（禁漫天堂）纯 JavaScript 漫画源
 *
 * 站点结构依据实际页面 HTML 样本实现：
 * - 搜索卡片：.thumb-overlay、.video-title、.title-truncate、.tags
 * - 详情字段：span[itemprop=author]、span[itemprop=genre]
 * - 章节目录：ul.btn-toolbar a[data-album][data-index]
 * - 阅读图片：img.lazy_img[data-original]，分页由 .pagination 提供
 *
 * 作者按 legado.profile v1 的 Profile 作品入口处理。
 * 网站目前提供的是作者搜索链接，并非独立作者详情页；因此不伪造头像、
 * 简介或人物详情，只用作者搜索页作为 profileUrl / 作品列表入口。
 * 分类标签保留真实 genreUrl，供 App 的分类标签跳转能力使用。
 */

var ROOT_URL = "https://18comic05.net";
var UA = "Mozilla/5.0 (Linux; Android 16; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

var config = {
    bookSourceUrl: ROOT_URL + "/",
    bookSourceName: "18Comic（禁漫天堂）",
    bookSourceType: 2,
    bookSourceGroup: "漫画/纯JS",
    bookSourceComment: "纯 JavaScript 漫画源。支持搜索、作品详情、作者 Profile 作品入口、分类标签链接、章节目录和图片分页阅读。无需登录。",
    header: JSON.stringify({
        "User-Agent": UA,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        "Referer": ROOT_URL + "/"
    }),
    enabledCookieJar: false,
    enabledExplore: true,
    exploreUrl: "@js: JSON.stringify(getExploreCategories())",
    respondTime: 60000
};

var Jsoup = org.jsoup.Jsoup;

/* ------------------------------ 通用工具 ------------------------------ */

function absoluteUrl(value, base) {
    var url = String(value || "").trim();
    if (!url) return "";
    if (/^https?:\/\//i.test(url)) return url;
    if (url.indexOf("//") === 0) return "https:" + url;
    try {
        return String(new java.net.URL(new java.net.URL(String(base || ROOT_URL + "/")), url));
    } catch (e) {
        if (url.charAt(0) !== "/") url = "/" + url;
        return ROOT_URL + url;
    }
}

function requestHtml(url) {
    var target = absoluteUrl(url);
    if (!target) return "";
    var headers = {
        "User-Agent": UA,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        "Referer": ROOT_URL + "/"
    };
    try {
        return String(java.ajax(target + "," + JSON.stringify({headers: headers})) || "");
    } catch (e) {
        try { java.log("[18Comic请求失败] " + target + " error=" + e); } catch (ignored) {}
        return "";
    }
}

function parseDoc(html, url) {
    return Jsoup.parse(String(html || ""), String(url || ROOT_URL + "/"));
}

function textOf(element) {
    return element ? String(element.text() || "").replace(/\s+/g, " ").trim() : "";
}

function attrOf(element, name) {
    return element ? String(element.attr(name) || "").trim() : "";
}

function firstText(element, selectors) {
    for (var i = 0; i < selectors.length; i++) {
        var value = textOf(element.selectFirst(selectors[i]));
        if (value) return value;
    }
    return "";
}

function firstAttr(element, selectors, attr) {
    for (var i = 0; i < selectors.length; i++) {
        var value = attrOf(element.selectFirst(selectors[i]), attr);
        if (value) return value;
    }
    return "";
}

function addUnique(list, seen, value) {
    var key = String(value || "").trim();
    if (!key || seen[key]) return false;
    seen[key] = true;
    list.push(key);
    return true;
}

function profileSearchUrl(name, originalHref) {
    var href = String(originalHref || "").trim();
    if (href) return absoluteUrl(href);
    return ROOT_URL + "/search/photos?search_query=" + encodeURIComponent(String(name || "")) + "&main_tag=2";
}

function getImageUrl(image, pageUrl) {
    if (!image) return "";
    var value = attrOf(image, "data-original") ||
        attrOf(image, "data-src") ||
        attrOf(image, "data-lazy-src") ||
        attrOf(image, "src");
    if (!value || /(?:^|\/)blank\.jpg(?:[?#]|$)/i.test(value)) return "";
    return absoluteUrl(value, pageUrl);
}

/* ------------------------------ 搜索 ------------------------------ */

function parseSearchResults(html, pageUrl) {
    var doc = parseDoc(html, pageUrl);
    var albumOverlays = doc.select(".thumb-overlay-albums");
    var cards = doc.select(".well");
    var useAlbumLayout = albumOverlays.size() > 0;

    // 排行榜/首页推荐使用 thumb-overlay-albums；搜索结果使用 .well + .thumb-overlay。
    // 新版排行榜卡片的真实作品信息位于 overlay 的上层 list-col/p-b-15 容器，
    // 不同页面的包裹层级可能不同，因此向上寻找同时包含标题和作品链接的卡片容器。
    if (useAlbumLayout) {
        cards = albumOverlays;
    } else if (cards.size() === 0) {
        cards = doc.select(".thumb-overlay");
    }

    var results = [];
    var seen = {};

    for (var i = 0; i < cards.size(); i++) {
        var card = cards.get(i);
        var overlay;
        if (useAlbumLayout) {
            overlay = card;
            var ancestor = overlay.parent();
            var selectedCard = null;
            for (var depth = 0; ancestor && depth < 5; depth++) {
                if (ancestor.selectFirst(".video-title") &&
                    ancestor.selectFirst("a[href*='/album/']")) {
                    selectedCard = ancestor;
                    break;
                }
                ancestor = ancestor.parent();
            }
            card = selectedCard || overlay.parent();
        } else {
            overlay = card.selectFirst(".thumb-overlay");
            if (!overlay && String(card.className()).indexOf("thumb-overlay") >= 0) overlay = card;
        }
        if (!overlay || !card) continue;

        var link = overlay.selectFirst("a[href*='/album/']");
        if (!link) continue;
        var bookUrl = absoluteUrl(attrOf(link, "href"), pageUrl);
        if (!bookUrl || seen[bookUrl]) continue;

        var image = overlay.selectFirst("img");
        var name = firstText(card, [".video-title"]);
        if (!name && image) name = attrOf(image, "title") || attrOf(image, "alt");
        if (!name) name = textOf(link);
        if (!name) continue;

        var cover = getImageUrl(image, pageUrl);
        var category = firstText(card, [".label-category"]);
        var authorNames = [];
        var authorUrls = [];
        var authorSeen = {};
        var authorLinks = card.select(".title-truncate:not(.tags) a[href], .title-truncate-index a[href*='main_tag=2']");
        for (var a = 0; a < authorLinks.size(); a++) {
            var authorLink = authorLinks.get(a);
            var authorName = textOf(authorLink);
            if (!authorName) continue;
            if (addUnique(authorNames, authorSeen, authorName)) {
                authorUrls.push(profileSearchUrl(authorName, attrOf(authorLink, "href")));
            }
        }

        var tagNames = [];
        var tagUrls = [];
        var tagSeen = {};
        var tags = card.select(".title-truncate.tags a.tag[href]");
        for (var t = 0; t < tags.size(); t++) {
            var tag = tags.get(t);
            var tagName = textOf(tag);
            var tagUrl = absoluteUrl(attrOf(tag, "href"), pageUrl);
            if (addUnique(tagNames, tagSeen, tagName)) tagUrls.push(tagUrl);
        }

        var variable = {};
        for (var av = 0; av < authorNames.length; av++) {
            variable["profileUrl:" + authorNames[av]] = authorUrls[av];
        }
        for (var tv = 0; tv < tagNames.length; tv++) {
            variable["genreUrl:" + tagNames[tv]] = tagUrls[tv];
        }
        if (authorNames.length) variable.profileUrl = authorUrls[0];

        var item = {
            name: name,
            bookUrl: bookUrl,
            coverUrl: cover,
            author: authorNames.join(", "),
            kind: (category ? category : "") + (tagNames.length ? (category ? ", " : "") + tagNames.join(", ") : ""),
            variable: variable,
            type: 2
        };

        var intro = firstText(card, [".title-truncate.intro", ".album-intro", ".description"]);
        if (intro) item.intro = intro;
        var update = firstText(card, [".label-latest"]);
        if (update) item.lastChapter = update;

        seen[bookUrl] = true;
        results.push(item);
    }
    return results;
}

function search(key, page) {
    var keyword = String(key || "").trim();
    if (!keyword) return [];
    var currentPage = Math.max(1, Number(page || 1));
    var url = ROOT_URL + "/search/photos?search_query=" + encodeURIComponent(keyword) +
        "&main_tag=0&page=" + currentPage;
    var html = requestHtml(url);
    if (!html) {
        try { java.log("[18Comic搜索] 页面为空 url=" + url); } catch (ignored) {}
        return [];
    }
    return parseSearchResults(html, url);
}

/* ------------------------------ 发现分类 ------------------------------ */

/**
 * 分类路由依据 18Comic 已公开的网页搜索路由格式：
 * /search/photos/{category}?main_tag=0
 * 分类 slug 使用站点分类标识，不把作者或普通标签伪装成分类。
 */
function getExploreCategories() {
    var categories = [];
    function addGroup(title) {
        categories.push({
            title: title,
            type: "text",
            style: { layout_flexBasisPercent: 1, layout_flexGrow: 1 }
        });
    }
    function add(title, path) {
        categories.push({
            title: title,
            url: absoluteUrl(path, ROOT_URL + "/"),
            type: "url"
        });
    }

    // 排行榜：与 MissAV 一样，先输出分组标题，再输出组内入口。
    addGroup("排行榜");
    add("总排行", "/albums?o=mv");
    add("月份排行", "/albums/single?o=mv&t=m");
    add("周排行", "/albums/single?o=mv&t=w");
    add("天排行", "/albums/single?o=mv&t=t");

    addGroup("类别");
    add("最新A漫", "/albums?o=mr");
    add("角色扮演", "/albums/another/sub/cosplay");
    add("3D", "/search/photos?search_query=3D");
    add("禁漫书库", "/blog_library/");

    var groups = [
        ["主題A漫", ["無修正","劇情向","青年漫","校服","純愛","人妻","教師","百合","Yaoi","性轉","NTR","女裝","癡女","全彩","女性向","完結","禁漫漢化組"]],
        ["角色 / 扮演", ["御姐","熟女","巨乳","貧乳","女性支配","教師","女僕","護士","泳裝","眼鏡","連褲襪","其他制服","兔女郎"]],
        ["特殊PLAY", ["群交","足交","束縛","肛交","阿黑顏","藥物","扶他","調教","野外露出","催眠","自慰","觸手","獸交","亞人","怪物女孩","皮物","ryona","騎大車"]],
        ["其他", ["CG","重口","獵奇","非H","血腥暴力","站長推薦"]]
    ];
    for (var g = 0; g < groups.length; g++) {
        addGroup(groups[g][0]);
        var names = groups[g][1];
        for (var i = 0; i < names.length; i++) {
            add(names[i], "/search/photos?search_query=" + encodeURIComponent(names[i]));
        }
    }
    return categories;
}

/**
 * 发现页使用站点分类搜索页，列表卡片复用搜索结果解析。
 * 分类页分页通过 page 参数交给网站服务端处理。
 */
function explore(url, page) {
    var target = absoluteUrl(url || (ROOT_URL + "/search/photos/all?main_tag=0"));
    var currentPage = Math.max(1, Number(page || 1));
    if (/[?&]page=\d+/i.test(target)) {
        target = target.replace(/([?&]page=)\d+/i, "$1" + currentPage);
    } else {
        target += (target.indexOf("?") >= 0 ? "&" : "?") + "page=" + currentPage;
    }
    var html = requestHtml(target);
    if (!html) {
        try { java.log("[18Comic发现] 分类页请求为空：" + target); } catch (ignored) {}
        return [];
    }
    var diagnostic = "";
    try {
        var diagnosticDoc = parseDoc(html, target);
        diagnostic = " htmlLength=" + html.length +
            " title=" + textOf(diagnosticDoc.selectFirst("title")).substring(0, 100) +
            " well=" + diagnosticDoc.select(".well").size() +
            " thumbOverlay=" + diagnosticDoc.select(".thumb-overlay").size() +
            " thumbOverlayAlbums=" + diagnosticDoc.select(".thumb-overlay-albums").size() +
            " albumLinks=" + diagnosticDoc.select("a[href*='/album/']").size();
        if (html.length < 1200) diagnostic += " htmlHead=" + html.substring(0, 500).replace(/\\s+/g, " ");
    } catch (diagnosticError) {
        diagnostic = " diagnosticError=" + diagnosticError;
    }
    var items = parseSearchResults(html, target);
    try { java.log("[18Comic发现] page=" + currentPage + " items=" + items.length + " url=" + target + diagnostic); } catch (ignored) {}
    return items;
}

/* ------------------------------ 作品详情 ------------------------------ */

function getBookInfo(book) {
    book = book || {};
    var url = absoluteUrl(book.bookUrl || "");
    if (!url) return {};
    var html = requestHtml(url);
    if (!html) return {};
    var doc = parseDoc(html, url);

    var title = firstText(doc, ["h1", ".video-title", "meta[property='og:title']"]);
    var cover = "";
    // 详情页真实作品封面：优先使用站点明确标记的 itemprop=image，
    // 避免 og:image 在部分页面返回站点 Logo。
    cover = getImageUrl(doc.selectFirst(".show_zoom img[itemprop='image']"), url);
    if (!cover) cover = getImageUrl(doc.selectFirst(".thumb-overlay img, .album-cover img"), url);
    if (!cover) {
        var ogImage = doc.selectFirst("meta[property='og:image']");
        if (ogImage) cover = absoluteUrl(attrOf(ogImage, "content"), url);
    }

    var authors = [];
    var authorUrls = [];
    var authorSeen = {};
    var authorLinks = doc.select("span[itemprop='author'] a[href]");
    for (var i = 0; i < authorLinks.size(); i++) {
        var link = authorLinks.get(i);
        var name = textOf(link);
        if (addUnique(authors, authorSeen, name)) {
            authorUrls.push(profileSearchUrl(name, attrOf(link, "href")));
        }
    }

    var genres = [];
    var genreUrls = [];
    var genreSeen = {};
    var genreLinks = doc.select("span[itemprop='genre'] a[href]");
    for (var g = 0; g < genreLinks.size(); g++) {
        var genreLink = genreLinks.get(g);
        var genreName = textOf(genreLink);
        var genreUrl = absoluteUrl(attrOf(genreLink, "href"), url);
        if (addUnique(genres, genreSeen, genreName)) genreUrls.push(genreUrl);
    }

    // 兼容详情 HTML 未提供作者/分类区域的情况：保留搜索结果已解析字段。
    if (!authors.length && book.author) {
        var oldAuthors = String(book.author).split(/[,，、]/);
        for (var oa = 0; oa < oldAuthors.length; oa++) {
            var oldName = oldAuthors[oa].trim();
            if (addUnique(authors, authorSeen, oldName)) authorUrls.push(profileSearchUrl(oldName, ""));
        }
    }
    if (!genres.length && book.kind) {
        var oldKinds = String(book.kind).split(/[,，、]/);
        for (var ok = 0; ok < oldKinds.length; ok++) {
            var oldKind = oldKinds[ok].trim();
            if (oldKind) addUnique(genres, genreSeen, oldKind);
        }
    }

    // 不复制 book.variable：部分 Android JS 引擎会把已序列化变量暴露为
    // Java byte[] 包装对象（含 bytes/class=null），复制其属性会触发
    // ConcurrentHashMap.putAll 的 NullPointerException。
    // 根据当前详情页重新构建纯字符串变量，避免混入 Java 包装对象。
    var variable = {};
    for (var av = 0; av < authors.length; av++) {
        if (authorUrls[av]) variable["profileUrl:" + authors[av]] = String(authorUrls[av]);
    }
    for (var gv = 0; gv < genres.length; gv++) {
        if (genreUrls[gv]) variable["genreUrl:" + genres[gv]] = String(genreUrls[gv]);
    }
    if (authors.length && authorUrls[0]) variable.profileUrl = String(authorUrls[0]);

    var intro = "";
    var description = doc.selectFirst("meta[name='description']");
    if (description) intro = attrOf(description, "content");
    if (!intro) intro = firstText(doc, [".album-description", ".description", ".intro", "[itemprop='description']"]);

    var reading = doc.selectFirst("a.reading[href*='/photo/']");
    var tocUrl = reading ? absoluteUrl(attrOf(reading, "href"), url) : url;

    return {
        name: title || String(book.name || ""),
        author: authors.join(", "),
        kind: genres.join(", "),
        intro: intro,
        coverUrl: cover || String(book.coverUrl || ""),
        tocUrl: tocUrl,
        variable: variable,
        type: 2
    };
}

/* ------------------------------ 章节目录 ------------------------------ */

function getChapters(book) {
    book = book || {};
    var detailUrl = absoluteUrl(book.bookUrl || "");
    if (!detailUrl) return [];
    var html = requestHtml(detailUrl);
    if (!html) return [];

    var doc = parseDoc(html, detailUrl);
    var links = doc.select("ul.btn-toolbar a[data-album][data-index]");
    var chapters = [];
    var seen = {};

    for (var i = 0; i < links.size(); i++) {
        var link = links.get(i);
        var href = absoluteUrl(attrOf(link, "href"), detailUrl);
        var indexText = attrOf(link, "data-index");
        var title = firstText(link, ["h3.h2_series"]) || textOf(link);
        if (!href || !title || seen[href]) continue;
        seen[href] = true;
        chapters.push({
            title: title,
            url: href,
            _index: isNaN(Number(indexText)) ? i : Number(indexText)
        });
    }

    chapters.sort(function(a, b) { return a._index - b._index; });
    for (var c = 0; c < chapters.length; c++) delete chapters[c]._index;

    if (chapters.length) return chapters;

    // 目录结构不可用时，以详情页“开始阅读”链接提供单章兜底。
    var start = doc.selectFirst("a.reading[href*='/photo/']");
    if (start) {
        var startUrl = absoluteUrl(attrOf(start, "href"), detailUrl);
        if (startUrl) {
            try { java.log("[18Comic目录] 未找到章节列表，使用开始阅读兜底：" + startUrl); } catch (ignored) {}
            return [{ title: "开始阅读", url: startUrl }];
        }
    }
    return [];
}

/* ------------------------------ 阅读图片与分页 ------------------------------ */

function extractPageImages(doc, pageUrl) {
    var images = [];
    var seen = {};
    var nodes = doc.select("img.lazy_img[data-original], img.lazy_img[data-src], img.lazy_img[data-lazy-src]");
    for (var i = 0; i < nodes.size(); i++) {
        var node = nodes.get(i);
        // 阅读页图片位于 .scramble-page；排除详情页轮播预览图。
        var parent = node.parent();
        var isReadingImage = false;
        for (var depth = 0; parent && depth < 5; depth++) {
            var cls = String(parent.className ? parent.className() : "");
            if (cls.indexOf("scramble-page") >= 0) {
                isReadingImage = true;
                break;
            }
            parent = parent.parent();
        }
        if (!isReadingImage) continue;

        var imageUrl = getImageUrl(node, pageUrl);
        if (imageUrl && !seen[imageUrl]) {
            seen[imageUrl] = true;
            images.push(imageUrl);
        }
    }
    return images;
}

function nextReadingPage(doc, currentUrl, currentPage) {
    var next = doc.selectFirst(".pagination a.prevnext[href]");
    if (next) {
        var nextUrl = absoluteUrl(attrOf(next, "href"), currentUrl);
        var pageMatch = nextUrl.match(/[?&]page=(\d+)/i);
        if (nextUrl && (!pageMatch || Number(pageMatch[1]) > currentPage)) return nextUrl;
    }

    var links = doc.select(".pagination a[href*='page=']");
    var candidates = [];
    for (var i = 0; i < links.size(); i++) {
        var href = absoluteUrl(attrOf(links.get(i), "href"), currentUrl);
        var match = href.match(/[?&]page=(\d+)/i);
        if (match && Number(match[1]) > currentPage) {
            candidates.push({ url: href, page: Number(match[1]) });
        }
    }
    candidates.sort(function(a, b) { return a.page - b.page; });
    return candidates.length ? candidates[0].url : "";
}

function getContent(chapter, book, nextChapterUrl) {
    chapter = chapter || {};
    var pageUrl = absoluteUrl(chapter.url || "");
    if (!pageUrl) return "";

    var visited = {};
    var imageSeen = {};
    var allImages = [];
    var currentUrl = pageUrl;
    var currentPage = 1;
    var maxPages = 80;

    for (var pageCount = 0; pageCount < maxPages && currentUrl; pageCount++) {
        if (visited[currentUrl]) break;
        visited[currentUrl] = true;

        var html = requestHtml(currentUrl);
        if (!html) {
            try { java.log("[18Comic阅读] 分页请求为空：" + currentUrl); } catch (ignored) {}
            break;
        }
        var doc = parseDoc(html, currentUrl);
        var pageImages = extractPageImages(doc, currentUrl);
        for (var i = 0; i < pageImages.length; i++) {
            if (!imageSeen[pageImages[i]]) {
                imageSeen[pageImages[i]] = true;
                allImages.push(pageImages[i]);
            }
        }

        var nextUrl = nextReadingPage(doc, currentUrl, currentPage);
        if (!nextUrl || visited[nextUrl]) break;
        currentUrl = nextUrl;
        var pageMatch = currentUrl.match(/[?&]page=(\d+)/i);
        currentPage = pageMatch ? Number(pageMatch[1]) : currentPage + 1;
    }

    if (!allImages.length) {
        try { java.log("[18Comic阅读] 未提取到阅读图片 chapter=" + pageUrl); } catch (ignored) {}
        return "";
    }

    var htmlContent = "";
    for (var j = 0; j < allImages.length; j++) {
        htmlContent += '<img src="' + allImages[j] + ',{"style":"full"}">';
    }
    return java.htmlFormat(htmlContent);
}

/* ------------------------------ 作者 Profile v1 ------------------------------ */

/**
 * 18Comic 的作者链接实际指向作者搜索页（search_query=作者名&main_tag=2）。
 * 不存在可从已提供 HTML 证实的作者详情/头像页，因此只声明作品列表能力。
 */
function getProfileCapabilities() {
    return {
        protocol: "legado.profile",
        version: 1,
        capabilities: {
            profileList: false,
            profileDetail: false,
            profileWorks: true,
            profileWorkSorts: false,
            profileWorkFilters: false
        },
        directories: []
    };
}

function getProfile(profile, profileUrlFallback) {
    profile = profile || {};
    var name = String(profile.name || profile.title || "").trim();
    var url = absoluteUrl(profile.profileUrl || profile.url || profileUrlFallback || "");
    if (!url && name) url = profileSearchUrl(name, "");
    if (!url) throw "18Comic：作者资料缺少作者名称或搜索链接";

    var id = String(profile.sourceProfileId || name || url);
    return {
        sourceProfileId: id,
        name: name || id,
        profileUrl: url,
        profileType: "author"
    };
}

/**
 * 作者作品直接读取其真实搜索页。
 * 返回 legado.profile v1 约定的分页包装对象；作者搜索页暂未确认有排序/筛选参数。
 */
function getProfileWorks(profile, page, cursor, profileUrlFallback, sortKey, filters) {
    profile = profile || {};
    var currentPage = Math.max(1, Number(page || 1));
    var base = absoluteUrl(cursor || profile.profileUrl || profile.url || profileUrlFallback || "");
    if (!base) return { items: [], page: currentPage, nextPageUrl: null, hasNext: false };

    var target = base;
    if (/[?&]page=\d+/i.test(target)) target = target.replace(/([?&]page=)\d+/i, "$1" + currentPage);
    else target += (target.indexOf("?") >= 0 ? "&" : "?") + "page=" + currentPage;

    var html = requestHtml(target);
    var items = html ? parseSearchResults(html, target) : [];
    var doc = parseDoc(html, target);
    var next = "";
    var links = doc.select(".pagination a[href*='page=']");
    for (var i = 0; i < links.size(); i++) {
        var href = absoluteUrl(attrOf(links.get(i), "href"), target);
        var match = href.match(/[?&]page=(\d+)/i);
        if (match && Number(match[1]) > currentPage) {
            next = href;
            break;
        }
    }
    return {
        items: items,
        page: currentPage,
        nextPageUrl: next || null,
        hasNext: !!next
    };
}
