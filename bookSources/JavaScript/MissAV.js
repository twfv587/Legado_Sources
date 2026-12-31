var ROOT_URL = "https://www.missav09.com";
/**
 * MissAV 纯 JavaScript 单文件书源（统一人物能力测试稿）
 *
 * 本文件以 Legado_Max 的 js_source_template.js 为基础。
 * 传统入口：search / explore / getBookInfo / getChapters / getContent
 * 人物入口：getProfileCapabilities / getProfileList / getProfile / getProfileWorks / searchProfiles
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
    bookSourceName: "MissAV",
    bookSourceType: 4,
    bookSourceGroup: "视频",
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
    lastUpdateTime: 1798237199546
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
    var hash = "";
    var hashIndex = value.indexOf("#");
    if (hashIndex >= 0) {
        hash = value.substring(hashIndex);
        value = value.substring(0, hashIndex);
    }

    var queryIndex = value.indexOf("?");
    var path = queryIndex >= 0 ? value.substring(0, queryIndex) : value;
    var query = queryIndex >= 0 ? value.substring(queryIndex + 1) : "";
    var params = query ? query.split("&") : [];
    var kept = [];
    for (var i = 0; i < params.length; i++) {
        var param = params[i];
        if (!param) continue;
        var equalIndex = param.indexOf("=");
        var key = equalIndex >= 0 ? param.substring(0, equalIndex) : param;
        var decodedKey = key;
        try { decodedKey = decodeURIComponent(key.replace(/\+/g, " ")); } catch (ignored) {}
        if (String(decodedKey).toLowerCase() === "page") continue;
        kept.push(param);
    }

    var pageValue = parseInt(page, 10);
    if (pageValue > 1) kept.push("page=" + pageValue);
    return path + (kept.length ? "?" + kept.join("&") : "") + hash;
}

function pageNumber(url, fallback) {
    var match = String(url || "").match(/[?&]page=(\d+)/i);
    return match ? parseInt(match[1], 10) : (fallback || 1);
}

function findNextPage(doc, currentUrl, currentPage) {
    var links = doc.select(
        "a[rel=next][href], a[aria-label*=Next][href], " +
        ".pagination a[href], ul.pagination a[href], " +
        "nav[aria-label*=pagination] a[href], nav[aria-label*=Pagination] a[href]"
    );
    var current = absoluteUrl(currentUrl).replace(/#.*$/, "");
    var baseHost = baseUrl().replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();

    for (var i = 0; i < links.size(); i++) {
        var link = links.get(i);
        var href = absoluteUrl(link.attr("href"));
        if (!href) continue;

        var host = href.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();
        if (host && host !== baseHost) continue;
        if (href.replace(/#.*$/, "") === current) continue;

        var number = pageNumber(href, 0);
        var label = textOf(link);
        var isNext = String(link.attr("rel") || "").toLowerCase() === "next" ||
            /next|下一页|下页/i.test(String(link.attr("aria-label") || "")) ||
            /^(下一页|下页|next|›|»|>)$/i.test(label);

        if (number === currentPage + 1) return href;
        if (isNext) return href;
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
    // 页面实际结构：响应式 grid 的直接子节点是卡片外壳，作品字段位于 .thumbnail 内。
    var grids = doc.select("div.grid-cols-2");
    var grid = null;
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

    var cards = grid.select(".thumbnail");
    var items = [];
    var seen = {};
    var noTitleLink = 0;
    var emptyHref = 0;
    var invalidPath = 0;
    var duplicate = 0;
    var emptyTitle = 0;
    var firstCardDiagnostic = "";

    for (var i = 0; i < cards.size(); i++) {
        var card = cards.get(i);
        // 优先读取标题区域链接；保留诊断信息，以定位真实页面与样例 HTML 的差异。
        var titleLink = card.selectFirst(".my-2 a.text-secondary");
        if (!titleLink) titleLink = card.selectFirst(".my-2 a[href]");
        if (!titleLink) {
            noTitleLink++;
            if (i === 0) {
                var firstAnchors = card.select("a[href]");
                firstCardDiagnostic = " firstAnchors=" + firstAnchors.size();
                for (var ai = 0; ai < firstAnchors.size() && ai < 4; ai++) {
                    var anchor = firstAnchors.get(ai);
                    firstCardDiagnostic += " a" + ai + "Class=" + String(anchor.className() || "") +
                        ",href=" + String(anchor.attr("href") || "") +
                        ",text=" + textOf(anchor).substring(0, 48);
                }
            }
            continue;
        }

        var rawHref = String(titleLink.attr("href") || "").trim();
        var href = absoluteUrl(rawHref);
        if (!href) {
            emptyHref++;
            continue;
        }
        var path = href.replace(/^https?:\/\/[^/]+/i, "").split("?")[0].split("#")[0];
        // MissAV 详情链接既有 /cn/编号，也有 /dm数字/cn/编号。
        // 不限定编号必须以数字结尾：如 abp-570、zex-078 都是有效详情路径。
        if (!/^\/(?:dm\d+\/)?(?:cn\/)?[a-z0-9][a-z0-9-]*\/?$/i.test(path)) {
            invalidPath++;
            if (i === 0) {
                firstCardDiagnostic = " firstTitleClass=" + String(titleLink.className() || "") +
                    " rawHref=" + rawHref + " href=" + href + " path=" + path;
            }
            continue;
        }

        var key = path.toLowerCase().replace(/\/+$/, "");
        if (seen[key]) {
            duplicate++;
            continue;
        }

        var title = textOf(titleLink);
        if (!title || title.length < 2) {
            emptyTitle++;
            if (i === 0) {
                firstCardDiagnostic = " firstTitleClass=" + String(titleLink.className() || "") +
                    " href=" + href + " titleLength=" + title.length;
            }
            continue;
        }

        var image = card.selectFirst("img");
        var cover = attrOf(image, ["data-src", "data-original", "data-image", "src"]);
        if (cover && (cover.indexOf("data:image") === 0 || cover.indexOf("placeholder") >= 0)) {
            cover = attrOf(image, ["data-src", "data-original", "data-image"]);
        }
        if (cover) cover = absoluteUrl(cover);

        var badgeNode = card.selectFirst(".absolute.bottom-1.left-1");
        var durationNode = card.selectFirst(".absolute.bottom-1.right-1");
        var coverBadge = textOf(badgeNode);
        var duration = textOf(durationNode);

        var code = path.replace(/\/+$/, "").split("/").pop();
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
            " noTitleLink=" + noTitleLink + " emptyHref=" + emptyHref +
            " invalidPath=" + invalidPath + " duplicate=" + duplicate +
            " emptyTitle=" + emptyTitle + firstCardDiagnostic +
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
    var rootRequestUrl = baseUrl() + "/";
    var enterRequestUrl = baseUrl() + "/enter";

    // 先请求根路径；只有未找到可用手机菜单时才回退请求 /enter，
    // 避免正常情况下每次打开发现页都产生两次完整 HTML 请求。
    var rootHtml = requestHtml(rootRequestUrl);

    function inspectPage(label, requestedUrl, html) {
        html = String(html || "");
        var doc = Jsoup.parse(html, requestedUrl);
        var title = doc.title();
        var menuRoots = doc.select("div.relative.ml-4");
        var cnLinks = doc.select("a[href*='/cn/']");
        var actressLinks = doc.select("a[href*='/actresses']");
        var menuHrefSamples = [];
        for (var i = 0; i < menuRoots.size() && menuHrefSamples.length < 2; i++) {
            var menuLinks = menuRoots.get(i).select("a[href]");
            for (var j = 0; j < menuLinks.size() && menuHrefSamples.length < 20; j++) {
                menuHrefSamples.push(String(menuLinks.get(j).attr("href") || ""));
            }
        }
        var loginForms = doc.select(
            "form input[type=password], input[type=password], #login_email, #login_password"
        );
        var metaRefresh = doc.selectFirst("meta[http-equiv=refresh]");
        var refreshContent = metaRefresh ? String(metaRefresh.attr("content") || "") : "";
        var flags = {
            loginForm: loginForms.size() > 0,
            cfChallenge: /cf-chl-|challenge-platform|cdn-cgi\/challenge/i.test(html),
            captcha: /captcha|验证码|驗證碼/i.test(html),
            accessAuthCookie: /x-index-auth/i.test(html),
            rateLimitText: /访问过于频繁|訪問過於頻繁|请稍后再试|請稍後再試/i.test(html),
            metaRefresh: !!metaRefresh
        };

        java.log(
            "[MissAV动态分类诊断][" + label + "] 请求地址=" + requestedUrl +
            " HTML长度=" + html.length +
            " 标题=" + title +
            " 手机菜单根节点=" + menuRoots.size() +
            " 中文站内链接=" + cnLinks.size() +
            " 人物链接=" + actressLinks.size() +
            " 菜单href样本=" + menuHrefSamples.join(" | ") +
            " 登录表单=" + flags.loginForm +
            " CF验证特征=" + flags.cfChallenge +
            " 验证码特征=" + flags.captcha +
            " x-index-auth=" + flags.accessAuthCookie +
            " 限流提示=" + flags.rateLimitText +
            " metaRefresh=" + refreshContent
        );

        for (var k = 0; k < menuRoots.size() && k < 2; k++) {
            var root = menuRoots.get(k);
            var rootHtml = String(root.outerHtml() || "");
            java.log(
                "[MissAV动态分类诊断][" + label + "] 手机菜单根节点#" + (k + 1) +
                " 长度=" + rootHtml.length +
                " HTML=" + rootHtml.substring(0, Math.min(rootHtml.length, 1800))
            );
        }
        var usableMenuLinks = 0;
        for (var menuIndex = 0; menuIndex < menuRoots.size(); menuIndex++) {
            usableMenuLinks += menuRoots.get(menuIndex).select(
                "div.rounded-md div.py-1 a[href]"
            ).size();
        }
        return {
            label: label,
            requestedUrl: requestedUrl,
            doc: doc,
            title: title,
            menuRoots: menuRoots,
            usableMenuLinks: usableMenuLinks,
            cnLinkCount: cnLinks.size()
        };
    }

    var rootPage = inspectPage("根路径", rootRequestUrl, rootHtml);

    // 根路径已经包含真实手机菜单时直接使用；否则保留 /enter 作为访问确认页的兜底。
    var page = rootPage.menuRoots.size() > 0 && rootPage.usableMenuLinks > 0 ? rootPage : null;
    var enterPage = null;
    if (!page) {
        var enterHtml = requestHtml(enterRequestUrl);
        enterPage = inspectPage("enter", enterRequestUrl, enterHtml);
        if (enterPage.menuRoots.size() > 0 && enterPage.usableMenuLinks > 0) page = enterPage;
    }

    if (!page) {
        java.log(
            "[MissAV动态分类] 停止解析：根路径与 /enter 均未找到手机菜单根节点。" +
            " 根路径标题=" + rootPage.title +
            " /enter标题=" + (enterPage ? enterPage.title : "未请求")
        );
        return [];
    }

    var menuRoots = page.menuRoots;
    var menuContainers = [];
    var candidateSummary = [];

    // 只遍历真实手机菜单中的菜单容器；不依赖 /cn/ 路径判断菜单是否存在。
    for (var r = 0; r < menuRoots.size(); r++) {
        var menuRoot = menuRoots.get(r);
        var candidates = menuRoot.select("div.rounded-md > div.py-1");
        if (candidates.size() === 0) {
            candidates = menuRoot.select("div.rounded-md div.py-1");
        }
        for (var c = 0; c < candidates.size(); c++) {
            var candidate = candidates.get(c);
            var links = candidate.select("a[href]");
            var hrefSamples = [];
            for (var h = 0; h < links.size() && h < 12; h++) {
                hrefSamples.push(String(links.get(h).attr("href") || ""));
            }
            candidateSummary.push(
                "root#" + (r + 1) + "/candidate#" + (c + 1) +
                ":links=" + links.size() +
                ",hrefs=" + hrefSamples.join(",")
            );
            if (links.size() > 0) menuContainers.push(candidate);
        }
    }

    java.log(
        "[MissAV动态分类] 页面来源=" + page.label +
        " 菜单根节点=" + menuRoots.size() +
        " 有效菜单容器=" + menuContainers.length +
        " 候选容器诊断=" + candidateSummary.join("; ")
    );

    if (menuContainers.length === 0) {
        java.log("[MissAV动态分类] 停止解析：手机菜单根节点内未找到带链接的菜单容器。");
        return [];
    }

    var result = [];
    var seen = {};

    function cleanMenuText(element) {
        return textOf(element).replace(/选单|選單/g, "").trim();
    }

    function getAllowedCategory(anchor) {
        if (!anchor) return null;
        var href = String(anchor.attr("href") || "").trim();
        if (!href || href === "#" || /^javascript:/i.test(href)) return null;

        var url = absoluteUrl(href);
        var hostMatch = url.match(/^https?:\/\/([^/]+)/i);
        var baseHostMatch = baseUrl().match(/^https?:\/\/([^/]+)/i);
        if (!hostMatch || !baseHostMatch ||
            hostMatch[1].toLowerCase() !== baseHostMatch[1].toLowerCase()) return null;

        var path = url.replace(/^https?:\/\/[^/]+/i, "").split(/[?#]/)[0].replace(/\/+$/, "");
        if (!path || path === "/") return null;

        // 排除人物、账号、收藏、播放列表、历史、VIP 等非作品分类页面。
        if (/^\/(?:dm\d+\/)?(?:cn\/)?(?:actresses|makers|pornstar|models?|vip|saved|playlists|history|enter|login|register|logout|account|settings|search|genres)(?:\/|$)/i.test(path)) return null;
        if (/^\/(?:dm\d+\/)?cn\/?$/i.test(path)) return null;

        // 当前网站菜单的分类格式为 /dm数字/分类slug；
        // 同时兼容旧式 /cn/分类slug 与 /dm数字/cn/分类slug。
        // 只接受单层 slug，避免误收人物详情及其他深层功能路由。
        if (!/^\/(?:dm\d+\/)?(?:cn\/)?[a-z0-9][a-z0-9-]*$/i.test(path)) return null;

        var slug = path.split("/").pop().toLowerCase();
        if (/^(?:vip|actresses|actress|makers|pornstar|models?|saved|playlists|history|enter|login|register|logout|account|settings|search|genres|favorites|watch-later)$/i.test(slug)) return null;
        return { url: url, path: path };
    }

    function addCategory(anchor) {
        var allowed = getAllowedCategory(anchor);
        if (!allowed) return false;
        var title = cleanMenuText(anchor);
        if (!title) return false;

        var key = allowed.path.toLowerCase().replace(/^\/dm\d+/, "");
        if (seen[key]) return false;
        seen[key] = true;
        result.push({ title: title, url: allowed.url, type: "url" });
        return true;
    }

    function parseMenuContainer(container) {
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
                    if (getAllowedCategory(groupItems.get(g))) validItems.push(groupItems.get(g));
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

    for (var m = 0; m < menuContainers.length; m++) {
        parseMenuContainer(menuContainers[m]);
    }

    var groupCount = 0;
    var categoryCount = 0;
    for (var n = 0; n < result.length; n++) {
        if (result[n].type === "text") groupCount++;
        else if (result[n].type === "url") categoryCount++;
    }

    java.log(
        "[MissAV动态分类] 解析完成 页面来源=" + page.label +
        " 分组数=" + groupCount +
        " 分类数=" + categoryCount
    );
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

    var siteHost = String(baseUrl()).replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();
    var author = "";
    var actorNames = [];
    var profileVariables = {};

    // 保留列表阶段和旧版本书源已经写入的变量。
    try {
        var existingVariables = book.variable;
        if (typeof existingVariables === "string") existingVariables = JSON.parse(existingVariables || "{}");
        if (existingVariables && typeof existingVariables === "object") {
            for (var variableKey in existingVariables) {
                if (Object.prototype.hasOwnProperty.call(existingVariables, variableKey) &&
                    typeof existingVariables[variableKey] === "string") {
                    profileVariables[variableKey] = existingVariables[variableKey];
                }
            }
        }
    } catch (ignored) {}

    function isSameSite(href) {
        var match = String(href || "").match(/^https?:\/\/([^/]+)/i);
        return !!match && match[1].toLowerCase() === siteHost;
    }

    function pathOf(href) {
        return String(href || "").replace(/^https?:\/\/[^/]+/i, "").split(/[?#]/)[0];
    }

    function linkLabel(link) {
        var label = textOf(link);
        if (!label) label = String(link.attr("title") || link.attr("aria-label") || "").trim();
        if (!label) {
            var image = link.selectFirst("img[alt]");
            if (image) label = String(image.attr("alt") || "").trim();
        }
        return label.replace(/\s+/g, " ").trim();
    }

    // 按作品详情的字段行解析，而不是猜测演员/分类 URL 路由。
    // 当前页面结构为 div.text-secondary > span(字段名) + a(字段值)；
    // 这样只会读取“女优”与“类型”两行，不会误收导航栏人物链接。
    var allLinks = doc.select("a[href]");
    var detailRows = doc.select("div.text-secondary");
    var actorCandidates = [];
    var actorRejected = [];
    var genreNames = [];
    var genreDiagnostics = [];
    var typeLabelCount = 0;
    var selectedGenreLinks = [];
    var seenGenreUrls = {};

    function normalizedFieldLabel(row) {
        var field = row ? row.selectFirst("span") : null;
        return textOf(field).replace(/[：:]/g, "").trim();
    }

    function addKindTag(label, href, fieldType, pathPattern) {
        var tagPath = pathOf(href);
        if (!pathPattern.test(tagPath)) {
            genreDiagnostics.push(fieldType + ":" + label + " => " + tagPath);
            return 0;
        }
        var key = tagPath.toLowerCase();
        if (seenGenreUrls[key]) return 0;
        seenGenreUrls[key] = true;
        var value = fieldType ? fieldType + ":" + label : label;
        if (genreNames.indexOf(value) < 0) {
            genreNames.push(value);
            profileVariables["genreUrl:" + value] = href;
            selectedGenreLinks.push(value + " => " + tagPath);
            return 1;
        }
        return 0;
    }

    function collectRowLinks(row, fieldType) {
        if (!row) return 0;
        var links = row.select("a[href]");
        var added = 0;
        for (var ri = 0; ri < links.size(); ri++) {
            var link = links.get(ri);
            var label = linkLabel(link);
            var href = absoluteUrl(link.attr("href"));
            if (!label || !href || !isSameSite(href)) continue;

            var linkPath = pathOf(href);
            if (fieldType === "actor") {
                // 演员只接受 actresses 专属路由，避免把其他人物链接误识别为女优。
                if (!/\/(?:dm\d+\/)?(?:cn\/)?actresses\/[^/]+\/?$/i.test(linkPath)) {
                    actorRejected.push(label + " => " + linkPath);
                    continue;
                }
                actorCandidates.push(linkPath + " => " + label);
                if (actorNames.indexOf(label) >= 0) continue;
                actorNames.push(label);
                profileVariables["profileUrl:" + label] = href;
                if (!author) author = label;
                added++;
                continue;
            }

            if (fieldType === "genre") {
                // 类型字段只接受 genres 路由，以及网站明确使用的直连分类路径。
                if (/\/(?:dm\d+\/)?(?:cn\/)?genres\/[^/]+\/?$/i.test(linkPath)) {
                    added += addKindTag(label, href, "", /^\/(?:dm\d+\/)?(?:cn\/)?genres\/[^/]+\/?$/i);
                } else if (/\/(?:cn\/)?(?:chinese-subtitle|uncensored-leak|uncensored)\/?$/i.test(linkPath)) {
                    added += addKindTag(label, href, "", /^\/(?:cn\/)?(?:chinese-subtitle|uncensored-leak|uncensored)\/?$/i);
                } else {
                    genreDiagnostics.push(label + " => " + linkPath);
                }
            } else if (fieldType === "发行商") {
                added += addKindTag(label, href, "发行商", /^\/(?:dm\d+\/)?(?:cn\/)?makers\/[^/]+\/?$/i);
            } else if (fieldType === "导演") {
                added += addKindTag(label, href, "导演", /^\/(?:dm\d+\/)?(?:cn\/)?directors\/[^/]+\/?$/i);
            } else if (fieldType === "标签") {
                added += addKindTag(label, href, "标签", /^\/(?:dm\d+\/)?(?:cn\/)?labels\/[^/]+\/?$/i);
            }
        }
        return added;
    }

    for (var rowIndex = 0; rowIndex < detailRows.size(); rowIndex++) {
        var row = detailRows.get(rowIndex);
        var fieldName = normalizedFieldLabel(row);
        if (fieldName === "女优" || fieldName === "女優") {
            collectRowLinks(row, "actor");
        } else if (fieldName === "类型" || fieldName === "類型") {
            typeLabelCount++;
            collectRowLinks(row, "genre");
        } else if (fieldName === "发行商" || fieldName === "發行商") {
            collectRowLinks(row, "发行商");
        } else if (fieldName === "导演" || fieldName === "導演") {
            collectRowLinks(row, "导演");
        } else if (fieldName === "标签" || fieldName === "標籤") {
            collectRowLinks(row, "标签");
        }
    }
    if (author) profileVariables.profileUrl = profileVariables["profileUrl:" + author];

    var description = "";
    var descriptionNode = doc.selectFirst(".videoDescription, .description, .intro");
    if (descriptionNode) description = textOf(descriptionNode);
    if (!description) {
        var metaDescription = doc.selectFirst("meta[name=description]");
        if (metaDescription) description = String(metaDescription.attr("content") || "");
    }

    // kind 按 App 3.6.5 约定输出：演员声明与普通标签用竖线分隔。
    // author 仍保留第一位演员，兼容标题区原有作者入口；全部演员由 kind 演员芯片展示。
    var kindNames = [];
    var existingKind = String(book.kind || "").trim();
    if (existingKind) {
        var oldKinds = existingKind.split(/[,，、]/);
        for (var ok = 0; ok < oldKinds.length; ok++) {
            var oldKind = oldKinds[ok].trim();
            if (oldKind && !/^(演员|女优|Actor)\s*[：:]/i.test(oldKind) &&
                kindNames.indexOf(oldKind) < 0) kindNames.push(oldKind);
        }
    }
    for (var kindIndex = 0; kindIndex < genreNames.length; kindIndex++) {
        if (kindNames.indexOf(genreNames[kindIndex]) < 0) kindNames.push(genreNames[kindIndex]);
    }
    var kindValue = kindNames.join(", ");
    if (actorNames.length) {
        kindValue = "演员:" + actorNames.join(",") + (kindValue ? "|" + kindValue : "");
    }

    try {
        var actorSamples = [];
        for (var as = 0; as < allLinks.size() && actorSamples.length < 8; as++) {
            var sampleLink = allLinks.get(as);
            var sampleHref = String(sampleLink.attr("href") || "");
            if (/actress|女优|女優/i.test(sampleHref + " " + linkLabel(sampleLink))) {
                actorSamples.push(sampleHref + " [" + linkLabel(sampleLink) + "]");
            }
        }
        java.log("[MissAV作品详情诊断] htmlLength=" + html.length +
            " title=" + title +
            " allLinks=" + allLinks.size() +
            " detailRows=" + detailRows.size() +
            " actorCandidates=" + actorCandidates.length +
            " actorNames=" + actorNames.join(",") +
            " actorSamples=" + actorSamples.join(" | ") +
            " actorRejected=" + actorRejected.join(" | ") +
            " typeLabels=" + typeLabelCount +
            " genreNames=" + genreNames.join(",") +
            " genreLinks=" + selectedGenreLinks.join(" | ") +
            " genreRejected=" + genreDiagnostics.join(" | "));
        java.log("[MissAV作品详情] actors=" + actorNames.length +
            " genres=" + genreNames.length + " genreNames=" + genreNames.join(", "));
    } catch (ignored) {}

    return {
        name: title || String(book.name || ""),
        author: author,
        kind: kindValue,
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
    var url = absoluteUrl(book.bookUrl || "");
    if (!url) throw "MissAV：作品地址为空";

    var html = requestHtml(url);
    var currentSources = playerSources(html, url);
    var currentPath = url.replace(/^https?:\/\//i, "").split(/[?#]/)[0].replace(/\/+$/, "");
    var currentName = currentPath.substring(currentPath.lastIndexOf("/") + 1).toLowerCase();
    var currentCodeMatch = currentName.match(/^([a-z0-9]+-\d{2,})/i);
    var currentCode = currentCodeMatch ? currentCodeMatch[1].toLowerCase() : "";
    var isVideoPage = /\/(?:dm\d+\/)?cn\//i.test(currentPath) && !!currentCode;

    var chapters = [];
    var seen = {};
    var currentKey = url.toLowerCase().replace(/\/+$/, "");
    var currentLabel = "▶ 播放正片";
    if (/-chinese-subtitle$/i.test(currentName)) currentLabel = "▶ 播放正片（中文字幕）";
    else if (/-uncensored-leak$/i.test(currentName)) currentLabel = "▶ 播放正片（无码流出）";

    chapters.push({
        title: currentLabel,
        url: url,
        resourceUrl: currentSources[0].url,
        tag: currentSources[0].label
    });
    seen[currentKey] = true;

    // 只扫描当前详情页中的作品详情链接，并且只收录与当前作品番号相同的版本。
    // 不把演员作品、推荐视频或其他番号混入当前视频目录。
    if (isVideoPage) {
        var doc = Jsoup.parse(html, url);
        var links = doc.select("a[href]");
        var baseHost = url.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();

        for (var i = 0; i < links.size(); i++) {
            var link = links.get(i);
            var href = absoluteUrl(link.attr("href"));
            if (!href || !/^https?:\/\//i.test(href)) continue;

            var host = href.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();
            if (host !== baseHost) continue;

            var path = href.replace(/^https?:\/\/[^/]+/i, "").split(/[?#]/)[0].replace(/\/+$/, "");
            if (!/^\/(?:dm\d+\/)?cn\/[a-z0-9][a-z0-9-]*$/i.test(path)) continue;

            var name = path.substring(path.lastIndexOf("/") + 1).toLowerCase();
            var codeMatch = name.match(/^([a-z0-9]+-\d{2,})/i);
            if (!codeMatch || codeMatch[1].toLowerCase() !== currentCode) continue;

            var key = href.toLowerCase().replace(/\/+$/, "");
            if (seen[key]) continue;

            var versionTitle = "";
            if (/-chinese-subtitle$/i.test(name)) versionTitle = "🎬 [中文字幕] ";
            else if (/-uncensored-leak$/i.test(name)) versionTitle = "🎬 [无码流出] ";
            else versionTitle = "🎬 ";

            var displayName = codeMatch[1].toUpperCase();
            var linkText = textOf(link);
            if (linkText && linkText.length > 2 && linkText.length < 100 &&
                !/^\d{1,2}:\d{2}(?::\d{2})?$/.test(linkText)) {
                displayName += " " + linkText;
            }

            // 版本必须解析出自己的播放地址；单个版本失败不影响正片及其他版本。
            try {
                var versionHtml = requestHtml(href);
                var versionSources = playerSources(versionHtml, href);
                if (!versionSources || !versionSources.length) continue;

                chapters.push({
                    title: versionTitle + displayName,
                    url: href,
                    resourceUrl: versionSources[0].url,
                    tag: versionSources[0].label
                });
                seen[key] = true;
            } catch (versionError) {
                try {
                    java.log("[MissAV版本目录] 跳过无法解析的版本：" + href + "；" + versionError);
                } catch (ignored) {}
            }
        }
    }

    try {
        java.log("[MissAV版本目录] 当前作品=" + currentCode +
            " 目录条目=" + chapters.length);
    } catch (ignored) {}
    return chapters;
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
            profileWorkFilters: true,
            profileSearch: true
        },
        directories: [
            {
                id: "maker-directory",
                title: "发行商",
                url: baseUrl() + "/cn/makers",
                itemType: "profile"
            },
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

function parseMakerList(html, sourcePageUrl) {
    var doc = Jsoup.parse(String(html || ""), absoluteUrl(sourcePageUrl));
    var links = doc.select("a[href*=/makers/]");
    var items = [];
    var seen = {};

    for (var i = 0; i < links.size(); i++) {
        var link = links.get(i);
        var profileUrl = absoluteUrl(link.attr("href"));
        var path = profileUrl.replace(/^https?:\/\/[^/]+/i, "").split(/[?#]/)[0].replace(/\/+$/, "");
        if (!/\/(?:dm\d+\/)?(?:cn\/)?makers\/[^/]+$/i.test(path)) continue;

        var encodedId = path.substring(path.lastIndexOf("/") + 1);
        var key = encodedId.toLowerCase();
        if (!encodedId || seen[key]) continue;

        var name = textOf(link);
        if (!name || name.length > 100) continue;

        var card = link.parent();
        var cardText = textOf(card);
        var countMatch = cardText.match(/([\d,]+)\s*条影片/);
        var profile = {
            sourceProfileId: encodedId,
            name: name,
            profileUrl: profileUrl,
            profileType: "maker"
        };
        if (countMatch) profile.workCount = parseInt(countMatch[1].replace(/,/g, ""), 10);

        seen[key] = true;
        items.push(profile);
    }
    return items;
}

function parseProfileList(html, sourcePageUrl, page) {
    var doc = Jsoup.parse(String(html || ""), absoluteUrl(sourcePageUrl));
    var sourcePath = absoluteUrl(sourcePageUrl).replace(/^https?:\/\/[^/]+/i, "").split(/[?#]/)[0];
    if (/\/(?:dm\d+\/)?(?:cn\/)?makers\/?$/i.test(sourcePath)) {
        return parseMakerList(html, sourcePageUrl);
    }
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

    // 补扫未被 li 卡片收录的人物链接。不能只在 items 为空时执行：
    // 同一页面可能混用 li 卡片与普通 div 卡片，旧逻辑会漏掉后一类。
    var links = doc.select("a[href*=/actresses/]");
    for (var j = 0; j < links.size(); j++) {
        addProfile(links.get(j).parent(), links.get(j));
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
 * 人物搜索（legado.profile v1 可选能力 profileSearch）。
 * 网站搜索页 /cn/search/<关键词> 顶部有人物区块，复用人物目录的
 * parseProfileList / parseMakerList 解析同一页 HTML。
 * 只保留姓名包含关键词的人物，避免把作品卡片里顺带出现的演员链接误报为搜索结果
 * （例如搜“神木”只返回姓名含“神木”的人物）。
 * 人物区块只在搜索第一页出现，page > 1 直接返回空，避免重复。
 * @param key 搜索关键词
 * @param page 页码，从 1 开始
 * @return {items:[Profile], page:number, nextPageUrl:null, hasNext:false}
 */
function searchProfiles(key, page) {
    var currentPage = Number(page || 1);
    var keyword = String(key || "").trim();
    if (!keyword || currentPage > 1) {
        return { items: [], page: currentPage, nextPageUrl: null, hasNext: false };
    }
    var url = baseUrl() + "/cn/search/" + encodeURIComponent(keyword);
    var html = requestHtml(url);
    var candidates = parseProfileList(html, url, 1).concat(parseMakerList(html, url));
    var items = [];
    var seen = {};
    for (var i = 0; i < candidates.length; i++) {
        var profile = candidates[i];
        var name = String(profile.name || "");
        if (name.toLowerCase().indexOf(keyword.toLowerCase()) < 0) continue;
        var identity = String(profile.profileType || "actor") + "|" +
            String(profile.sourceProfileId || profile.profileUrl || name).toLowerCase();
        if (seen[identity]) continue;
        seen[identity] = true;
        if (!profile.profileType) profile.profileType = "actor";
        items.push(profile);
    }
    try {
        java.log("[MissAV人物搜索] key=" + keyword + " 人物=" + items.length + " url=" + url);
    } catch (ignored) {}
    return { items: items, page: currentPage, nextPageUrl: null, hasNext: false };
}

/**
 * 人物主页资料。
 * @param profile 至少包含 profileUrl；可同时携带列表页已解析字段
 * @return Profile；网站未提供的字段省略
 */
function getProfile(profile, profileUrlFallback) {
    profile = profile || {};
    // 发行商作为 Profile 目录项使用，但不是女优资料页；直接保留目录数据。
    if (String(profile.profileType || profile.type || "").toLowerCase() === "maker") {
        var makerResult = {
            sourceProfileId: String(profile.sourceProfileId || ""),
            name: String(profile.name || ""),
            profileUrl: absoluteUrl(profile.profileUrl || profile.url || profileUrlFallback || ""),
            profileType: "maker"
        };
        if (profile.workCount !== undefined && profile.workCount !== null) {
            makerResult.workCount = profile.workCount;
        }
        return makerResult;
    }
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

    // 优先读取 MissAV 人物资料专属容器中的身高/三围与生日/年龄。
    // 例如：148cm / 33B - 22 - 33；2000-01-01 (26岁)。
    // 通用 SEO description 不能作为人物简介，避免把网站宣传文案写入 Profile。
    function isGenericProfileIntro(value) {
        return /免费高清|日本\s*AV\s*在线|无需下载|高速播放|超过十万部影片|每日更新|开始播放后|免费加入会员|任意收藏影片|支援任何装置|支持任何设备/i.test(String(value || ""));
    }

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
    if (!intro || isGenericProfileIntro(intro)) {
        var fallbackIntro = doc.selectFirst(".intro, .description, .profile-description");
        var fallbackText = textOf(fallbackIntro);
        intro = fallbackText && !isGenericProfileIntro(fallbackText) ? fallbackText : "";
    }
    if (intro) result.intro = intro;

    var pageText = textOf(doc.body());
    var count = pageText.match(/([\d,]+)\s*条影片/);
    if (count) result.workCount = parseInt(count[1].replace(/,/g, ""), 10);

    var extra = {};
    var debut = pageText.match(/(\d{4})\s*出道/);

    // 仅保留出道年份等独立资料；身高、罩杯、年龄保留在原始简介中，
    // 不再重复解析到 extraInfo。
    if (debut) extra.debut = debut[1];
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
    if (String(profile.profileType || profile.type || "").toLowerCase() !== "maker") {
        for (var i = 0; i < items.length; i++) {
            if (authorName) items[i].author = authorName;
        }
    }
    var next = findNextPage(doc, target, currentPage);

    return {
        items: items,
        page: currentPage,
        nextPageUrl: next || null,
        hasNext: !!next
    };
}
