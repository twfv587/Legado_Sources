var ROOT_URL = "https://www.missav09.com";
/**
 * MissAV 纯 JavaScript 单文件书源（统一人物能力测试稿）
 *
 * 本文件以 Legado_Max 的 js_source_template.js 为基础。
 * 传统入口：search / explore / getBookInfo / getChapters / getContent
 * 人物入口：getProfileCapabilities / getProfileList / getProfile / getProfileWorks
 *
 * 注意：
 * 1. 人物接口按 legado.profile v1 实现，用于验证 App 的可选人物能力接入。
 * 2. 作品详情会把网站真实演员主页链接写入 Book.variable，供作者/演员入口跳转。
 * 3. 人物目录与作品探索分开返回，绝不把 Profile 伪装成 SearchBook。
 * 4. 只声明网站页面实际提供的数据；字段缺失时返回 null 或省略。
 * 5. 该测试源不修改原 missav.json。
 */

var config = {
    bookSourceUrl: "https://www.missav09.com/",
    bookSourceName: "MissAV 纯JS人物能力测试",
    bookSourceType: 4,
    bookSourceGroup: "视频/纯JS测试",
    bookSourceComment: "独立纯JS测试源；用于验证 App 的 legado.profile v1 人物能力。",
    header: JSON.stringify({
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        "Referer": "https://www.missav09.com/"
    }),
    enabledCookieJar: true,
    enabledExplore: true,
    // 发现分类完全由网站菜单动态解析；此测试源不再维护重复的静态分类表。
    exploreUrl: [],
    lastUpdateTime: Date.now()
};

var Jsoup = org.jsoup.Jsoup;

/* ------------------------- 通用工具 ------------------------- */

function baseUrl() {
    return String(config.bookSourceUrl || ROOT_URL + "/").replace(/\/+$/, "");
}

function absoluteUrl(value) {
    var url = String(value || "").trim();
    if (!url) return "";
    if (/^https?:\/\//i.test(url)) return url;
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.charAt(0) === "/") return baseUrl() + url;
    return baseUrl() + "/" + url;
}

function requestHtml(url) {
    var response = String(java.ajax(absoluteUrl(url)) || "");
    if (response.indexOf("http-equiv=\"refresh\"") >= 0) {
        var match = response.match(/url=['"]?([^'"]+)['"]?/i);
        if (match && match[1]) response = String(java.ajax(absoluteUrl(match[1])) || "");
    }
    return response;
}

function textOf(element) {
    return element ? String(element.text() || "").replace(/\s+/g, " ").trim() : "";
}

function attrOf(element, names) {
    if (!element) return "";
    for (var i = 0; i < names.length; i++) {
        var value = String(element.attr(names[i]) || "").trim();
        if (value) return value;
    }
    return "";
}

function pageUrl(url, page) {
    var value = absoluteUrl(url);
    value = value.replace(/([?&])page=\d+/i, "$1").replace(/[?&]$/, "");
    if (Number(page) > 1) value += (value.indexOf("?") >= 0 ? "&" : "?") + "page=" + Number(page);
    return value;
}

function pageNumber(url, fallback) {
    var match = String(url || "").match(/[?&]page=(\d+)/i);
    return match ? parseInt(match[1], 10) : (fallback || 1);
}

function findNextPage(doc, currentUrl, currentPage) {
    var links = doc.select("a[rel=next][href], .pagination a[href], nav a[href], a[aria-label*=Next][href]");
    for (var i = 0; i < links.size(); i++) {
        var link = links.get(i);
        var href = absoluteUrl(link.attr("href"));
        if (!href) continue;
        var number = pageNumber(href, 0);
        var label = textOf(link);
        if (number === currentPage + 1 || /^(下一页|next|›|»|>)$/i.test(label)) return href;
    }
    return "";
}

function getImage(element) {
    var img = element ? element.selectFirst("img") : null;
    if (!img) return "";
    var value = attrOf(img, ["data-src", "data-original", "data-image", "src"]);
    if (!value || value.indexOf("data:image") === 0 || value.indexOf("placeholder") >= 0) return "";
    return absoluteUrl(value);
}

/* ------------------------- 作品列表解析 ------------------------- */

function parseWorkList(html, sourcePageUrl) {
    var doc = Jsoup.parse(String(html || ""), absoluteUrl(sourcePageUrl));
    var grids = doc.select("div.grid-cols-2");
    var grid = null;

    // MissAV 人物作品页与普通列表页使用相同的响应式作品网格。
    // 通过完整 class 组合定位，避免误选页面其他 grid-cols-2 区域。
    for (var g = 0; g < grids.size(); g++) {
        var candidate = grids.get(g);
        var classes = String(candidate.className() || "");
        if (classes.indexOf("md:grid-cols-3") >= 0 &&
            classes.indexOf("xl:grid-cols-4") >= 0 &&
            classes.indexOf("gap-5") >= 0) {
            grid = candidate;
            break;
        }
    }
    if (!grid) {
        try { java.log("[MissAV作品解析] 未找到作品网格容器，url=" + absoluteUrl(sourcePageUrl)); } catch (ignored) {}
        return [];
    }

    var cards = grid.children();
    var items = [];
    var seen = {};

    for (var i = 0; i < cards.size(); i++) {
        var card = cards.get(i);
        // 兼容 MissAV 当前封面结构：relative aspect-w-16 aspect-h-9，
        // 分类与时长分别位于封面容器内的 left-1 / right-1 角标节点。
        var thumbnail = card.selectFirst(".thumbnail");
        if (!thumbnail) {
            thumbnail = card.selectFirst("div.relative.aspect-w-16.aspect-h-9");
        }
        if (!thumbnail &&
            /(^|\s)aspect-w-16(\s|$)/.test(String(card.className() || "")) &&
            /(^|\s)aspect-h-9(\s|$)/.test(String(card.className() || ""))) {
            thumbnail = card;
        }
        var titleLink = card.selectFirst(".my-2 a.text-secondary");
        if (!thumbnail || !titleLink) continue;

        // 卡片缩略图中的第一个作品链接是网站提供的真实详情 URL。
        var workLink = thumbnail.selectFirst("a[href]");
        if (!workLink) continue;
        var href = absoluteUrl(workLink.attr("href"));
        if (!href) continue;

        var path = href.replace(/^https?:\/\/[^/]+/i, "").split("?")[0];
        // 新版 MissAV 链接可能包含 /dm数字/cn/ 前缀，也可能直接以 /cn/ 开头。
        // 保留网站完整 href，不重新拼接 /dm 路径。
        if (!/^\/(?:dm\d+\/)?cn\/[a-z0-9]+(?:-[a-z0-9]+)*-\d{2,}(?:-[a-z0-9]+)*\/?$/i.test(path)) continue;

        var key = path.toLowerCase();
        if (seen[key]) continue;

        var title = textOf(titleLink);
        if (!title || title.length < 2) continue;

        var image = thumbnail.selectFirst("img");
        var cover = attrOf(image, ["data-src", "data-original", "data-image", "src"]);
        if (cover && (cover.indexOf("data:image") === 0 || cover.indexOf("placeholder") >= 0)) {
            cover = attrOf(image, ["data-src", "data-original", "data-image"]);
        }
        if (cover) cover = absoluteUrl(cover);

        // 封面左下角分类与右下角时长是两个独立节点，分别提供给 App 绘制。
        var badgeNode = thumbnail.selectFirst(".absolute.bottom-1.left-1");
        var durationNode = thumbnail.selectFirst(".absolute.bottom-1.right-1");
        var coverBadge = textOf(badgeNode);
        var duration = textOf(durationNode);

        var code = path.split("/").pop().replace(/-?(chinese-subtitle|uncensored-leak)$/i, "");
        var kind = "";
        if (/chinese-subtitle/i.test(path)) kind = "中文字幕";
        else if (/uncensored-leak/i.test(path)) kind = "无码流出";

        seen[key] = true;
        items.push({
            name: title,
            bookUrl: href,
            coverUrl: cover || "",
            coverBadge: coverBadge || "",
            duration: duration || "",
            author: "",
            kind: kind,
            type: 4,
            variable: { videoCode: code }
        });
    }

    try {
        java.log("[MissAV作品解析] url=" + absoluteUrl(sourcePageUrl) +
            " cards=" + cards.size() + " parsed=" + items.length +
            " first=" + (items.length ? items[0].bookUrl : "none"));
    } catch (ignored) {}
    return items;
}
/**
 * 站内搜索原生排序选项。排序 key 对应 MissAV 搜索页的 sort 参数。
 */
function getSearchSorts(key) {
    return [
        { key: "released_at", label: "发行日期", default: true },
        { key: "published_at", label: "最近更新" },
        { key: "saved", label: "收藏数" },
        { key: "today_views", label: "今日浏览数" },
        { key: "weekly_views", label: "本週浏览数" },
        { key: "monthly_views", label: "本月浏览数" },
        { key: "views", label: "总浏览数" }
    ];
}

/**
 * 站内搜索原生筛选项。展示名称由 App 显示，真实 filters 参数由 search() 映射。
 */
function getSearchFilters(key) {
    return [
        {
            key: "filters",
            label: "作品类型",
            type: "select",
            values: ["所有", "单人作品", "日本AV", "亚洲 AV", "无码流出", "无码影片", "中文字幕"]
        }
    ];
}

function selectedSearchFilter(filters) {
    filters = filters || {};
    var value = String(filters.filters || "").trim();
    var mapping = {
        "所有": "",
        "单人作品": "individual",
        "日本AV": "jav",
        "亚洲 AV": "asiaav",
        "无码流出": "uncensored-leak",
        "无码影片": "uncensored",
        "中文字幕": "chinese-subtitle",
        "individual": "individual",
        "jav": "jav",
        "asiaav": "asiaav",
        "uncensored-leak": "uncensored-leak",
        "uncensored": "uncensored",
        "chinese-subtitle": "chinese-subtitle"
    };
    return Object.prototype.hasOwnProperty.call(mapping, value) ? mapping[value] : "";
}

/**
 * 搜索作品。
 * 未选择排序/筛选时兼容旧 search(key, page)；有条件时由网站服务端执行。
 */
function search(key, page, sortKey, filters) {
    var url = baseUrl() + "/cn/search/" + encodeURIComponent(String(key || "").trim());
    var allowedSorts = {
        released_at: true,
        published_at: true,
        saved: true,
        today_views: true,
        weekly_views: true,
        monthly_views: true,
        views: true
    };
    var selectedSort = allowedSorts[String(sortKey || "")] ? String(sortKey) : "";
    var selectedFilter = selectedSearchFilter(filters);
    url = setProfileQueryParam(url, "sort", selectedSort);
    url = setProfileQueryParam(url, "filters", selectedFilter);
    var target = pageUrl(url, page || 1);
    try {
        java.log("[MissAV站内搜索] sort=" + (selectedSort || "网站默认") +
            " filters=" + (selectedFilter || "所有") + " url=" + target);
    } catch (ignored) {}
    return parseWorkList(requestHtml(target), target);
}

/**
 * 从 MissAV 网站移动端菜单动态读取发现分类。
 *
 * 菜单结构约定：
 * - 普通 a[href]：直接分类入口；
 * - href="#" 的折叠标题：下一兄弟 span[x-show] 内的链接属于该分组；
 * - 分组标题以 type:"text" 返回，分类链接以 type:"url" 返回。
 *
 * 仅收录当前站点的 /cn/ 或 /dm数字/cn/ 站内路径；
 * 人物目录、收藏/历史、VIP、推广和外站链接不进入作品发现列表。
 */
function getExploreCategories() {
    var html = requestHtml(baseUrl() + "/");
    if (!html || html.length < 200) {
        try { java.log("[MissAV动态分类] 首页 HTML 无效"); } catch (ignored) {}
        return [];
    }

    var doc = Jsoup.parse(html, baseUrl() + "/");
    var menuRoots = doc.select("div.relative.ml-4");
    var result = [];
    var seen = {};

    function cleanMenuText(element) {
        return textOf(element).replace(/选单/g, "").trim();
    }

    function addCategory(anchor) {
        if (!anchor) return false;
        var href = String(anchor.attr("href") || "").trim();
        if (!href || href === "#" || /^javascript:/i.test(href)) return false;

        var url = absoluteUrl(href);
        var path = url.replace(/^https?:\/\/[^/]+/i, "").split("?")[0].replace(/\/+$/, "");
        if (!/^\/(?:dm\d+\/)?cn\//i.test(path)) return false;

        // 人物目录走 legado.profile 独立协议，不能交给普通作品 explore()。
        if (/\/cn\/actresses(?:\/|$)/i.test(path)) return false;
        // 收藏、个人记录、会员页不是公开作品分类。
        if (/\/cn\/(?:vip|saved|playlists|history)(?:\/|$)/i.test(path)) return false;
        if (/\/cn\/?$/i.test(path)) return false;

        var title = cleanMenuText(anchor);
        if (!title) return false;

        // 同一路径可能同时出现在多个折叠分组中；按路径去重并保留菜单首次出现位置。
        var key = path.toLowerCase().replace(/^\/dm\d+/, "");
        if (seen[key]) return false;
        seen[key] = true;
        result.push({ title: title, url: url, type: "url" });
        return true;
    }

    function parseMenuContainer(container) {
        if (!container) return;
        var children = container.children();
        for (var i = 0; i < children.size(); i++) {
            var child = children.get(i);
            if (String(child.tagName()).toLowerCase() !== "a") continue;

            var href = String(child.attr("href") || "").trim();
            var next = child.nextElementSibling();

            if (href === "#" && next && String(next.tagName()).toLowerCase() === "span") {
                var groupName = cleanMenuText(child);
                var groupItems = next.select("a[href]");
                var validItems = [];
                for (var g = 0; g < groupItems.size(); g++) {
                    var item = groupItems.get(g);
                    var itemHref = String(item.attr("href") || "").trim();
                    var itemUrl = absoluteUrl(itemHref);
                    var itemPath = itemUrl.replace(/^https?:\/\/[^/]+/i, "").split("?")[0].replace(/\/+$/, "");
                    if (!/^\/(?:dm\d+\/)?cn\//i.test(itemPath)) continue;
                    if (/\/cn\/(?:actresses|vip|saved|playlists|history)(?:\/|$)/i.test(itemPath)) continue;
                    if (/\/cn\/?$/i.test(itemPath)) continue;
                    validItems.push(item);
                }
                if (validItems.length > 0) {
                    result.push({
                        title: groupName,
                        type: "text",
                        style: { layout_flexBasisPercent: 1, layout_flexGrow: 1 }
                    });
                    for (var k = 0; k < validItems.length; k++) addCategory(validItems[k]);
                }
            } else if (href !== "#") {
                addCategory(child);
            }
        }
    }

    if (menuRoots.size() > 0) {
        for (var r = 0; r < menuRoots.size(); r++) {
            var root = menuRoots.get(r);
            var containers = root.select(".py-1");
            if (containers.size() > 0) {
                for (var c = 0; c < containers.size(); c++) parseMenuContainer(containers.get(c));
            } else {
                parseMenuContainer(root);
            }
        }
    } else {
        // 兼容网站调整外层菜单容器 class，但保留相同的菜单子节点结构。
        var fallbacks = doc.select("div.py-1");
        for (var f = 0; f < fallbacks.size(); f++) parseMenuContainer(fallbacks.get(f));
    }

    try {
        java.log("[MissAV动态分类] 菜单容器=" + menuRoots.size() + " 分类数=" + result.length);
    } catch (ignored) {}
    return result;
}

/**
 * 普通作品列表可用的原生排序选项。
 * 排序参数与 MissAV 页面链接一致，由网站服务端排序。
 */
function getExploreSorts(url) {
    return [
        { key: "released_at", label: "发行日期" },
        { key: "published_at", label: "最近更新" },
        { key: "saved", label: "收藏数" },
        { key: "today_views", label: "今日浏览数" },
        { key: "weekly_views", label: "本週浏览数" },
        { key: "monthly_views", label: "本月浏览数" },
        { key: "views", label: "总浏览数" }
    ];
}

/**
 * 普通作品列表原生筛选。
 * “所有”不传 filters，其余值直接映射 MissAV 的 filters 参数。
 */
function getExploreFilters(url) {
    return [
        { key: "filters", label: "作品类型", type: "select", values: ["所有", "单人作品", "多人作品", "中文字幕"] }
    ];
}

function selectedExploreFilter(filters) {
    filters = filters || {};
    var value = String(filters.filters || filters.filter || "").trim();
    var mapping = {
        "所有": "",
        "单人作品": "individual",
        "多人作品": "multiple",
        "中文字幕": "chinese-subtitle",
        "individual": "individual",
        "multiple": "multiple",
        "chinese-subtitle": "chinese-subtitle"
    };
    return Object.prototype.hasOwnProperty.call(mapping, value) ? mapping[value] : "";
}

/**
 * 普通作品列表。
 * @param url 当前 exploreUrl
 * @param page 页码
 * @param sortKey getExploreSorts 返回的排序 key
 * @param filters getExploreFilters 返回的筛选键值对象
 */
function explore(url, page, sortKey, filters) {
    var target = absoluteUrl(url);
    if (/\/cn\/actresses(?:\/|$)/i.test(target)) {
        throw "人物目录必须通过 getProfileList 读取，不能进入作品 explore 链路";
    }

    var allowedSorts = {
        released_at: true,
        published_at: true,
        saved: true,
        today_views: true,
        weekly_views: true,
        monthly_views: true,
        views: true
    };
    var selectedSort = allowedSorts[String(sortKey || "")] ? String(sortKey) : "";
    var selectedFilter = selectedExploreFilter(filters);

    // 与人物作品列表保持一致：由 MissAV 服务端执行排序和筛选。
    target = setProfileQueryParam(target, "filters", selectedFilter);
    if (selectedSort) target = setProfileQueryParam(target, "sort", selectedSort);
    else target = setProfileQueryParam(target, "sort", "");

    target = pageUrl(target, page || 1);
    try {
        java.log("[MissAV普通作品列表] sort=" + (selectedSort || "网站默认") +
            " filters=" + (selectedFilter || "所有") + " url=" + target);
    } catch (ignored) {}
    return parseWorkList(requestHtml(target), target);
}

/* ------------------------- 作品详情与播放 ------------------------- */

function getBookInfo(book) {
    var url = String(book.bookUrl || "");
    var html = requestHtml(url);
    var doc = Jsoup.parse(html, absoluteUrl(url));

    var title = textOf(doc.selectFirst("h1"));
    var cover = "";
    var ogImage = doc.selectFirst("meta[property=og:image]");
    if (ogImage) cover = absoluteUrl(ogImage.attr("content"));

    var author = "";
    var actorNames = [];
    var profileVariables = {};
    try {
        var existingVariables = JSON.parse(String(book.variable || "{}"));
        if (existingVariables && typeof existingVariables === "object") {
            for (var variableKey in existingVariables) {
                if (Object.prototype.hasOwnProperty.call(existingVariables, variableKey) &&
                    typeof existingVariables[variableKey] === "string") {
                    profileVariables[variableKey] = existingVariables[variableKey];
                }
            }
        }
    } catch (ignored) {}
    var authorLinks = doc.select("a[href*=/cn/actresses/]");
    for (var i = 0; i < authorLinks.size(); i++) {
        var link = authorLinks.get(i);
        var actorName = textOf(link);
        var actorUrl = absoluteUrl(link.attr("href"));
        if (!actorName || !actorUrl || actorNames.indexOf(actorName) >= 0) continue;
        if (!/\/cn\/actresses\/[^/?#]+/i.test(actorUrl)) continue;
        actorNames.push(actorName);
        profileVariables["profileUrl:" + actorName] = actorUrl;
        if (!author) author = actorName;
    }
    if (author) profileVariables.profileUrl = profileVariables["profileUrl:" + author];

    var description = "";
    var descriptionNode = doc.selectFirst(".videoDescription, .description, .intro");
    if (descriptionNode) description = textOf(descriptionNode);
    if (!description) {
        var metaDescription = doc.selectFirst("meta[name=description]");
        if (metaDescription) description = String(metaDescription.attr("content") || "");
    }

    // 作品详情中的“类型”区域由多个 /genres/ 链接组成。
    // 同时保留分类名称供 App 现有分类标签展示，并将真实链接写入 variable，
    // 以便后续分类标签点击时可以直接进入网站对应分类页。
    var genreNames = [];
    var genreContainers = doc.select("div.text-secondary");
    for (var genreContainerIndex = 0; genreContainerIndex < genreContainers.size(); genreContainerIndex++) {
        var genreContainer = genreContainers.get(genreContainerIndex);
        var labelFound = false;
        var labels = genreContainer.select("span");
        for (var labelIndex = 0; labelIndex < labels.size(); labelIndex++) {
            if (/^类型[:：]?$/.test(textOf(labels.get(labelIndex)))) {
                labelFound = true;
                break;
            }
        }
        if (!labelFound) continue;

        var genreLinks = genreContainer.select("a[href*=/genres/]");
        for (var genreIndex = 0; genreIndex < genreLinks.size(); genreIndex++) {
            var genreLink = genreLinks.get(genreIndex);
            var genreName = textOf(genreLink);
            var genreUrl = absoluteUrl(genreLink.attr("href"));
            if (!genreName || !genreUrl || genreNames.indexOf(genreName) >= 0) continue;
            if (genreUrl.toLowerCase().indexOf("/genres/") < 0) continue;
            genreNames.push(genreName);
            profileVariables["genreUrl:" + genreName] = genreUrl;
        }
    }

    var existingKind = String(book.kind || "").trim();
    var actorKind = actorNames.length ? "演员: " + actorNames.join(", ") : "";
    var genreKind = genreNames.length ? genreNames.join(", ") : "";
    var kindParts = [];
    if (actorKind) kindParts.push(actorKind);
    if (existingKind) kindParts.push(existingKind);
    if (genreKind) kindParts.push(genreKind);
    var kind = kindParts.join(" | ");
    try {
        java.log("[MissAV作品详情] actors=" + actorNames.length +
            " genres=" + genreNames.length + " genreNames=" + genreNames.join(", "));
    } catch (ignored) {}

    return {
        name: title || String(book.name || ""),
        author: author,
        kind: kind,
        intro: description,
        coverUrl: cover,
        tocUrl: absoluteUrl(url),
        variable: profileVariables,
        type: 4
    };
}

function decodePlayer(html) {
    var pattern = /eval\s*\(\s*function\s*\(\s*p\s*,\s*a\s*,\s*c\s*,\s*k\s*,\s*e\s*,\s*d\s*\)\s*\{[\s\S]*?\}\s*\(\s*'((?:\\.|[^'])*)'\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*'((?:\\.|[^'])*)'\s*\.split\(\s*'\|'\s*\)/;
    var match = String(html || "").match(pattern);
    if (!match) return "";

    var packed = match[1].replace(/\\'/g, "'");
    var radix = parseInt(match[2], 10);
    var count = parseInt(match[3], 10);
    var keys = match[4].split("|");

    function word(number) {
        var result = "";
        do {
            result = "0123456789abcdefghijklmnopqrstuvwxyz".charAt(number % radix) + result;
            number = Math.floor(number / radix);
        } while (number > 0);
        return result;
    }

    for (var i = count - 1; i >= 0; i--) {
        if (!keys[i]) continue;
        var token = word(i);
        packed = packed.replace(new RegExp("\\b" + token + "\\b", "g"), keys[i]);
    }
    return packed;
}

function playerSources(html, referer) {
    var decoded = decodePlayer(html);
    if (!decoded) throw "MissAV：播放器脚本解密失败";

    function findSource(name) {
        var pattern = new RegExp("(?:var\\s+)?" + name + "\\s*=\\s*['\"]([^'\"]+)['\"]", "i");
        var match = decoded.match(pattern);
        return match ? match[1] : "";
    }

    function proxyUrl(value) {
        var url = String(value || "").replace(/\\\//g, "/").replace(/&amp;/g, "&");
        if (!/^https?:\/\//i.test(url)) return "";
        if (url.indexOf("/jmpres/") >= 0) return url;
        return url.replace(/^https:\/\/((?:[a-z0-9-]+\.)+[a-z]{2,})\//i, baseUrl() + "/jmpres/$1/");
    }

    var candidates = [
        { label: "1080P", url: proxyUrl(findSource("source1280")) },
        { label: "720P", url: proxyUrl(findSource("source842")) },
        { label: "默认", url: proxyUrl(findSource("source")) }
    ];

    var result = [];
    var seen = {};
    for (var i = 0; i < candidates.length; i++) {
        var value = candidates[i].url;
        if (!value || !/\.m3u8(?:\?|$)/i.test(value) || seen[value]) continue;
        seen[value] = true;
        result.push({ label: candidates[i].label, url: value });
    }
    if (!result.length) throw "MissAV：没有提取到有效的 HLS 地址";
    return result;
}

function getChapters(book) {
    var url = String(book.bookUrl || "");
    var html = requestHtml(url);
    var sources = playerSources(html, url);
    var chosen = sources[0];
    return [{
        title: "在线播放（" + chosen.label + "）",
        url: absoluteUrl(url),
        resourceUrl: chosen.url,
        tag: chosen.label
    }];
}

function getContent(chapter, book, nextChapterUrl) {
    var resource = String(chapter.resourceUrl || "");
    if (resource) return resource;
    throw "MissAV：当前章节没有可用的视频资源地址";
}

/* ------------------------- 人物能力协议草案 ------------------------- */

/**
 * App 通过调用此函数读取书源能力声明。
 * 未声明或函数不存在的旧 JS 书源必须继续走原有作品解析链路。
 */
function getProfileCapabilities() {
    var debutYears = ["不限"];
    for (var year = 2025; year >= 2000; year--) debutYears.push(year + "以前");
    var cupValues = ["不限"];
    for (var cupCode = 65; cupCode <= 80; cupCode++) cupValues.push(String.fromCharCode(cupCode) + "罩杯");

    return {
        protocol: "legado.profile",
        version: 1,
        capabilities: {
            profileList: true,
            profileDetail: true,
            profileWorks: true,
            profileWorkSorts: true,
            profileWorkFilters: true
        },
        directories: [
            {
                id: "actress-ranking",
                title: "女优排行",
                url: baseUrl() + "/cn/actresses/ranking",
                itemType: "profile"
            },
            {
                id: "actress-filter",
                title: "女优筛选",
                url: baseUrl() + "/cn/actresses",
                itemType: "profile",
                filters: [
                    { key: "height", label: "身高", type: "select", values: ["不限", "131-135cm", "136-140cm", "141-145cm", "146-150cm", "151-155cm", "156-160cm", "161-165cm", "166-170cm", "171-175cm", "176-180cm", "181-185cm", "186-190cm"] },
                    { key: "cup", label: "罩杯", type: "select", values: cupValues },
                    { key: "age", label: "年龄", type: "select", values: ["不限", "0-20", "20-30", "30-40", "40-50", "50-60", "60-99"] },
                    { key: "debut", label: "出道年份", type: "select", values: debutYears },
                    { key: "sort", label: "排序", type: "select", values: ["影片最多", "最新出道"] }
                ]
            }
        ]
    };
}

function profileListUrl(url, page, filters) {
    var target = absoluteUrl(url);
    filters = filters || {};
    if (/\/cn\/actresses\/?$/i.test(target)) {
        var params = [];
        var height = String(filters.height || "不限");
        var cup = String(filters.cup || "不限");
        var age = String(filters.age || "不限");
        var debut = String(filters.debut || "不限");
        var sort = String(filters.sort || "影片最多");

        if (height !== "不限") params.push("height=" + encodeURIComponent(height.replace(/cm/gi, "")));
        if (cup !== "不限") params.push("cup=" + encodeURIComponent(cup.replace(/罩杯/g, "")));
        if (age !== "不限") params.push("age=" + encodeURIComponent(age));
        if (debut !== "不限") {
            var year = debut.match(/\d{4}/);
            if (year) params.push("debut=" + year[0]);
        }
        params.push("sort=" + (sort === "最新出道" ? "debut" : "videos"));
        target = baseUrl() + "/cn/actresses?" + params.join("&");
    }
    return pageUrl(target, page || 1);
}

function parseProfileList(html, sourcePageUrl, page) {
    var doc = Jsoup.parse(String(html || ""), absoluteUrl(sourcePageUrl));
    var cards = doc.select("li");
    var items = [];
    var seen = {};

    function decodePathId(value) {
        try { return decodeURIComponent(String(value || "")); }
        catch (ignored) { return String(value || ""); }
    }

    function addProfile(card, fallbackLink) {
        if (!card) return;
        var link = card.selectFirst("a[href*=/actresses/]");
        if (!link) link = fallbackLink;
        if (!link) return;

        var profileUrl = absoluteUrl(link.attr("href"));
        var path = profileUrl.replace(/^https?:\/\/[^/]+/i, "").split("?")[0].replace(/\/+$/, "");
        if (!/\/cn\/actresses\/[^/]+$/i.test(path) || /\/ranking$/i.test(path)) return;

        var encodedId = path.substring(path.lastIndexOf("/") + 1);
        if (!encodedId || seen[encodedId.toLowerCase()]) return;

        // MissAV 排行/筛选卡片的真实结构：头像和姓名位于两个独立的 a 中；
        // 姓名必须取 h4，不能读取整个 a/li 的 text（否则会混入“第 N 名”）。
        var heading = card.selectFirst("h4");
        if (!heading) heading = card.selectFirst("h3");
        var name = textOf(heading);
        if (!name) {
            var alt = link.selectFirst("h4, h3");
            name = textOf(alt);
        }
        if (!name) name = textOf(link);
        name = name.replace(/\s*第\s*\d+\s*名\s*$/g, "").replace(/\d+\s*条影片/g, "").trim();
        if (!name || name.length > 80) return;

        // 头像在同一个 li 的第一个 img；兼容懒加载属性并解析绝对地址。
        var avatar = getImage(card);
        if (!avatar) avatar = getImage(link);

        var cardText = textOf(card);
        var rankMatch = cardText.match(/第\s*(\d+)\s*名/);
        var countMatch = cardText.match(/([\d,]+)\s*条影片/);
        var debutMatch = cardText.match(/(\d{4})\s*出道/);

        var profile = {
            sourceProfileId: decodePathId(encodedId),
            name: name,
            profileUrl: profileUrl
        };
        if (avatar) profile.avatarUrl = avatar;
        if (countMatch) profile.workCount = parseInt(countMatch[1].replace(/,/g, ""), 10);
        var extra = {};
        if (rankMatch) extra.rank = "第 " + rankMatch[1] + " 名";
        if (debutMatch) extra.debut = debutMatch[1];
        if (Object.keys(extra).length) profile.extraInfo = extra;

        seen[encodedId.toLowerCase()] = true;
        items.push(profile);
    }

    // 首选按 li 卡片解析，确保头像链接与姓名链接归属于同一个人物。
    for (var i = 0; i < cards.size(); i++) addProfile(cards.get(i), null);

    // 兼容部分页面不使用 li 包裹人物卡片的情况。
    if (!items.length) {
        var links = doc.select("a[href*=/actresses/]");
        for (var j = 0; j < links.size(); j++) addProfile(links.get(j).parent(), links.get(j));
    }
    return items;
}

/**
 * 人物目录列表。
 * @param url 目录声明中的 URL
 * @param page 页码，从 1 开始
 * @param filters 筛选键值对象
 * @param cursor 可选的来源下一页 URL
 * @return {items:[Profile], page:number, nextPageUrl:string|null, hasNext:boolean}
 */
function getProfileList(url, page, filters, cursor) {
    var currentPage = Number(page || 1);
    var target = cursor ? absoluteUrl(cursor) : profileListUrl(url, currentPage, filters);
    var html = requestHtml(target);
    var doc = Jsoup.parse(html, target);
    var items = parseProfileList(html, target, currentPage);
    var next = findNextPage(doc, target, currentPage);
    return {
        items: items,
        page: currentPage,
        nextPageUrl: next || null,
        hasNext: !!next
    };
}

/**
 * 人物主页资料。
 * @param profile 至少包含 profileUrl；可同时携带列表页已解析字段
 * @return Profile；网站未提供的字段省略
 */
function getProfile(profile, profileUrlFallback) {
    profile = profile || {};
    var url = absoluteUrl(profile.profileUrl || profile.url || profileUrlFallback || "");
    if (!url) throw "MissAV：人物主页地址缺失";

    var html = requestHtml(url);
    var doc = Jsoup.parse(html, url);
    var title = textOf(doc.selectFirst("h1")) || textOf(doc.selectFirst("title"));
    title = title.replace(/\s*[-|].*$/, "").replace(/出演.*/, "").trim();

    var result = {
        sourceProfileId: String(profile.sourceProfileId || url.replace(/\/+$/, "").split("/").pop()),
        name: title || String(profile.name || ""),
        profileUrl: url
    };

    var avatar = getImage(doc.selectFirst(".profile, .actress, main"));
    if (!avatar) {
        var image = doc.selectFirst("meta[property=og:image]");
        if (image) avatar = absoluteUrl(image.attr("content"));
    }
    if (avatar) result.avatarUrl = avatar;

    // MissAV 人物资料区：身高/三围与生日/年龄位于 nord9 简介容器的两个 p 中。
    // 例如：163cm / 35E - 23 - 33；1988-05-24 (38岁)
    var intro = "";
    var introNode = doc.selectFirst("div.mt-2.text-sm.xs\\:text-base.text-nord9");
    if (introNode) {
        var introLines = introNode.select("p");
        var parts = [];
        for (var introIndex = 0; introIndex < introLines.size(); introIndex++) {
            var line = textOf(introLines.get(introIndex));
            if (line) parts.push(line);
        }
        intro = parts.join("\n");
    }
    if (!intro) {
        var fallbackIntro = doc.selectFirst(".intro, .description, .profile-description");
        intro = textOf(fallbackIntro);
    }
    if (!intro) {
        var meta = doc.selectFirst("meta[name=description]");
        if (meta) intro = String(meta.attr("content") || "").trim();
    }
    if (intro) result.intro = intro;

    var pageText = textOf(doc.body());
    var count = pageText.match(/([\d,]+)\s*条影片/);
    if (count) result.workCount = parseInt(count[1].replace(/,/g, ""), 10);

    var extra = {};
    var debut = pageText.match(/(\d{4})\s*出道/);
    var height = pageText.match(/身高\s*[:：]?\s*(\d{2,3})\s*cm/i);
    var cup = pageText.match(/罩杯\s*[:：]?\s*([A-P])\s*(?:罩杯)?/i);
    var age = pageText.match(/年龄\s*[:：]?\s*(\d{1,2})/);
    if (debut) extra.debut = debut[1];
    if (height) extra.height = height[1] + "cm";
    if (cup) extra.cup = cup[1] + "罩杯";
    if (age) extra.age = age[1];
    if (Object.keys(extra).length) result.extraInfo = extra;

    return result;
}

/**
 * 人物作品列表。
 * @param profile 人物对象
 * @param page 页码
 * @param cursor 来源返回的下一页 URL；有 cursor 时优先使用
 * @return {items:[Work], page:number, nextPageUrl:string|null, hasNext:boolean}
 */
/**
 * 网站原生排序：排序值直接映射 MissAV 人物主页的 ?sort= 参数。
 * 不在本地数组中排序；每次切换都重新请求网站。
 */
function getProfileWorkSorts(profile, profileUrlFallback) {
    return [
        { key: "released_at", label: "发行日期" },
        { key: "published_at", label: "最近更新" },
        { key: "saved", label: "收藏数" },
        { key: "today_views", label: "今日浏览数" },
        { key: "weekly_views", label: "本週浏览数" },
        { key: "monthly_views", label: "本月浏览数" },
        { key: "views", label: "总浏览数" }
    ];
}

/**
 * 人物作品页原生筛选：筛选值来自人物主页筛选菜单的真实链接。
 * 网站使用 ?filters=individual|multiple|chinese-subtitle；“所有”不传 filters。
 */
function getProfileWorkFilters(profile, profileUrlFallback) {
    return [
        { key: "filters", label: "作品类型", type: "select", values: ["所有", "单人作品", "多人作品", "中文字幕"] }
    ];
}

function selectedProfileWorkFilter(filters) {
    filters = filters || {};
    var value = String(filters.filters || filters.filter || "").trim();
    var mapping = {
        "所有": "",
        "单人作品": "individual",
        "多人作品": "multiple",
        "中文字幕": "chinese-subtitle",
        "individual": "individual",
        "multiple": "multiple",
        "chinese-subtitle": "chinese-subtitle"
    };
    return Object.prototype.hasOwnProperty.call(mapping, value) ? mapping[value] : "";
}

function setProfileQueryParam(url, key, value) {
    var target = String(url || "");
    var pattern = new RegExp("([?&])" + key + "=[^&]*", "ig");
    target = target.replace(pattern, "");
    target = target.replace(/\\?&/g, "?").replace(/&&+/g, "&").replace(/[?&]$/, "");
    // 删除原 query 的第一个参数后，若只剩 &param，则恢复为 ?param。
    if (target.indexOf("?") < 0) {
        var firstAmp = target.indexOf("&");
        if (firstAmp >= 0) target = target.substring(0, firstAmp) + "?" + target.substring(firstAmp + 1);
    }
    if (value) target += (target.indexOf("?") >= 0 ? "&" : "?") + key + "=" + encodeURIComponent(value);
    return target;
}

/**
 * 人物作品列表。
 * @param profile 人物对象
 * @param page 页码
 * @param cursor 来源返回的下一页 URL；有 cursor 时优先使用
 * @param profileUrlFallback 人物主页地址兜底
 * @param sortKey getProfileWorkSorts 返回的排序 key
 * @param filters getProfileWorkFilters 返回的筛选键值对象
 */
function getProfileWorks(profile, page, cursor, profileUrlFallback, sortKey, filters) {
    profile = profile || {};
    var profileUrl = absoluteUrl(profile.profileUrl || profile.url || profileUrlFallback || "");
    if (!profileUrl) throw "MissAV：人物主页地址缺失";

    var currentPage = Number(page || 1);
    var allowedSorts = {
        released_at: true,
        published_at: true,
        saved: true,
        today_views: true,
        weekly_views: true,
        monthly_views: true,
        views: true
    };
    var selectedSort = allowedSorts[String(sortKey || "")] ? String(sortKey) : "";
    var selectedFilter = selectedProfileWorkFilter(filters);
    var target = cursor ? absoluteUrl(cursor) : profileUrl;
    
    // 排序与筛选都由网站服务端执行；切换条件后从第一页请求，翻页时继续携带相同条件。
    target = setProfileQueryParam(target, "filters", selectedFilter);
    if (selectedSort) target = setProfileQueryParam(target, "sort", selectedSort);
    else if (!cursor) target = setProfileQueryParam(target, "sort", "");

    target = pageUrl(target, currentPage);
    try {
        java.log("[MissAV人物作品] sort=" + (selectedSort || "默认") +
            " filters=" + (selectedFilter || "所有") + " url=" + target);
    } catch (ignored) {}
    var html = requestHtml(target);
    var doc = Jsoup.parse(html, target);
    var items = parseWorkList(html, target);
    var authorName = String(profile.name || "");
    for (var i = 0; i < items.length; i++) {
        if (authorName) items[i].author = authorName;
    }
    var next = findNextPage(doc, target, currentPage);

    return {
        items: items,
        page: currentPage,
        nextPageUrl: next || null,
        hasNext: !!next
    };
}
