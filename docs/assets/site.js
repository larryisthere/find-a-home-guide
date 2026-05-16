(function () {
  const shoelaceVersion = "2.20.1";
  const fixedNavItems = [
    { title: "首页", href: "/" },
    { title: "当前城市入口", href: "/#cities" },
    { title: "方法边界", href: "/#method" },
    { title: "补充线索", href: "/#comments" }
  ];
  const guideTree = [
    {
      title: "浙江省",
      children: [
        {
          title: "杭州市",
          children: [
            {
              title: "余杭区",
              children: [
                {
                  title: "良渚文化村",
                  href: "/cities/hangzhou-liangzhu/",
                  children: [
                    { title: "七贤郡", href: "/cities/hangzhou-liangzhu/communities/qixianjun/" },
                    { title: "白鹭郡北", href: "/cities/hangzhou-liangzhu/communities/bailujunbei/" },
                    { title: "白鹭郡南", href: "/cities/hangzhou-liangzhu/communities/bailujunnan/" },
                    { title: "探梅里B", href: "/cities/hangzhou-liangzhu/communities/tanmeilib/" },
                    { title: "竹径茶语", href: "/cities/hangzhou-liangzhu/communities/zhujingchayu/" }
                  ]
                }
              ]
            }
          ]
        },
        {
          title: "湖州市",
          children: [
            {
              title: "安吉县",
              href: "/cities/huzhou-anji/",
              children: [
                {
                  title: "县城成熟生活区",
                  children: [
                    { title: "安吉玫瑰园", href: "/cities/huzhou-anji/communities/anji-meiguiyuan/" },
                    { title: "宁馨花园", href: "/cities/huzhou-anji/communities/ningxin-huayuan/" }
                  ]
                },
                {
                  title: "低密改善 / 文旅片区",
                  children: [
                    { title: "华都龙山庄园", href: "/cities/huzhou-anji/communities/huadu-longshan/" },
                    { title: "和乐小镇 / 灵峰原著小镇", href: "/cities/huzhou-anji/communities/hele-lingfeng/" },
                    { title: "安吉桃花源 / 悦山居", href: "/cities/huzhou-anji/communities/anji-taohuayuan-yueshanju/" }
                  ]
                }
              ]
            },
            {
              title: "德清县",
              children: [
                {
                  title: "武康",
                  href: "/cities/huzhou-deqing-wukang/",
                  children: [
                    { title: "桂花城" },
                    { title: "都会澜轩" },
                    { title: "城东奥体壹号" }
                  ]
                }
              ]
            },
            {
              title: "长兴县",
              href: "/cities/huzhou-changxing/",
              children: [
                {
                  title: "乡村小院线索",
                  href: "/cities/huzhou-changxing/communities/changxing-country-yard/"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      title: "福建省",
      children: [
        {
          title: "福州市",
          children: [
            {
              title: "晋安区",
              children: [
                {
                  title: "登云湖片区",
                  href: "/cities/fuzhou-dengyunhu/",
                  children: [
                    { title: "登云湖·望云", href: "/cities/fuzhou-dengyunhu/communities/wangyun/" },
                    { title: "登云山庄", href: "/cities/fuzhou-dengyunhu/communities/dengyun-shanzhuang/" },
                    { title: "登云湖四季", href: "/cities/fuzhou-dengyunhu/communities/dengyunhu-siji/" },
                    { title: "登云湖新盘组团", href: "/cities/fuzhou-dengyunhu/communities/dengyunhu-new/" }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ];
  const giscusConfig = window.HOME_GUIDE_GISCUS || {};
  const analyticsConfig = window.HOME_GUIDE_ANALYTICS || {};
  const container = document.querySelector("[data-giscus-comments]");
  const currentScript = document.currentScript;
  const assetBase = currentScript ? new URL(".", currentScript.src) : new URL("./assets/", window.location.href);
  const siteRoot = new URL("../", assetBase);

  function appendHeadElement(selector, createElement) {
    if (document.querySelector(selector)) {
      return;
    }

    document.head.appendChild(createElement());
  }

  function hrefFor(path) {
    return new URL(path.replace(/^\//, ""), siteRoot).href;
  }

  function normalizePath(path) {
    let next = path.replace(/\/index\.html$/, "/");
    if (!next.endsWith("/")) {
      next += "/";
    }
    return next;
  }

  function pathFor(path) {
    return normalizePath(new URL(path, siteRoot).pathname);
  }

  function nodeId(node, ancestors) {
    return [...ancestors, node.title].join(" / ");
  }

  function renderGuideSidebar() {
    if (document.querySelector(".guide-sidebar")) {
      return;
    }

    appendHeadElement('link[data-guide-shoelace-theme]', () => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@${shoelaceVersion}/cdn/themes/light.css`;
      link.setAttribute("data-guide-shoelace-theme", "");
      return link;
    });

    appendHeadElement('script[data-guide-shoelace-tree]', () => {
      const script = document.createElement("script");
      script.type = "module";
      script.src = `https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@${shoelaceVersion}/cdn/components/tree/tree.js`;
      script.setAttribute("data-guide-shoelace-tree", "");
      return script;
    });

    appendHeadElement('script[data-guide-shoelace-tree-item]', () => {
      const script = document.createElement("script");
      script.type = "module";
      script.src = `https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@${shoelaceVersion}/cdn/components/tree-item/tree-item.js`;
      script.setAttribute("data-guide-shoelace-tree-item", "");
      return script;
    });

    const currentPath = normalizePath(window.location.pathname);
    const storageKey = "home-guide-expanded-tree-items";
    let storedExpanded = new Set();
    try {
      storedExpanded = new Set(JSON.parse(window.localStorage.getItem(storageKey) || "[]"));
    } catch (_error) {
      storedExpanded = new Set();
    }
    const foundActivePath = { value: false };
    const sidebar = document.createElement("aside");
    const overlay = document.createElement("button");
    const toggle = document.createElement("button");
    const collapseToggle = document.createElement("button");
    const brand = document.createElement("a");
    const sidebarHeader = document.createElement("div");
    const fixedNav = document.createElement("nav");
    const tree = document.createElement("sl-tree");
    const treeTitle = document.createElement("div");
    const isCollapsed = window.localStorage.getItem("home-guide-sidebar-collapsed") === "true";

    document.body.classList.add("has-guide-sidebar");
    document.body.classList.toggle("guide-sidebar-collapsed", isCollapsed);

    sidebar.className = "guide-sidebar";
    sidebar.setAttribute("aria-label", "站点导航");

    overlay.className = "guide-sidebar-overlay";
    overlay.type = "button";
    overlay.setAttribute("aria-label", "关闭目录");

    toggle.className = "guide-sidebar-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "目录";

    collapseToggle.className = "guide-sidebar-collapse";
    collapseToggle.type = "button";
    collapseToggle.setAttribute("aria-label", isCollapsed ? "展开侧栏" : "收起侧栏");
    collapseToggle.setAttribute("aria-expanded", String(!isCollapsed));
    collapseToggle.textContent = isCollapsed ? "展开" : "收起";

    sidebarHeader.className = "guide-sidebar-header";

    brand.className = "guide-sidebar-brand";
    brand.href = hrefFor("/");
    brand.innerHTML = "<strong>周边找房导览</strong><span>长期居住选址手册</span>";

    fixedNav.className = "guide-fixed-nav";
    fixedNav.setAttribute("aria-label", "常驻导航");

    fixedNavItems.forEach((item) => {
      const anchor = document.createElement("a");
      const itemUrl = new URL(hrefFor(item.href));
      anchor.href = itemUrl.href;
      anchor.textContent = item.title;

      if (currentPath === normalizePath(siteRoot.pathname) && item.href === "/" && !window.location.hash) {
        anchor.classList.add("is-active");
      } else if (itemUrl.pathname === window.location.pathname && itemUrl.hash === window.location.hash) {
        anchor.classList.add("is-active");
      }

      fixedNav.appendChild(anchor);
    });

    treeTitle.className = "guide-sidebar-section-title";
    treeTitle.textContent = "地区目录";

    tree.className = "guide-tree";
    tree.setAttribute("selection", "single");

    function saveExpandedState() {
      const expanded = [...tree.querySelectorAll("sl-tree-item[expanded]")]
        .map((item) => item.getAttribute("data-guide-id"))
        .filter(Boolean);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(expanded));
      } catch (_error) {
        // Keep the tree usable even when storage is blocked.
      }
    }

    function createTreeItem(node, ancestors) {
      const item = document.createElement("sl-tree-item");
      const id = nodeId(node, ancestors);
      let isActive = false;
      let hasActiveChild = false;

      item.setAttribute("data-guide-id", id);

      if (node.href) {
        const anchor = document.createElement("a");
        anchor.className = "guide-tree-link";
        anchor.href = hrefFor(node.href);
        anchor.textContent = node.title;
        item.appendChild(anchor);

        if (pathFor(node.href) === currentPath) {
          item.setAttribute("selected", "");
          anchor.classList.add("is-active");
          isActive = true;
          foundActivePath.value = true;
        }
      } else {
        const label = document.createElement("span");
        label.className = "guide-tree-label";
        label.textContent = node.title;
        item.appendChild(label);
      }

      (node.children || []).forEach((child) => {
        const childResult = createTreeItem(child, [...ancestors, node.title]);
        hasActiveChild = hasActiveChild || childResult.hasActive;
        item.appendChild(childResult.item);
      });

      if (storedExpanded.has(id) || hasActiveChild || isActive) {
        item.setAttribute("expanded", "");
      }

      return { item, hasActive: isActive || hasActiveChild };
    }

    guideTree.forEach((node) => {
      tree.appendChild(createTreeItem(node, []).item);
    });

    tree.addEventListener("sl-after-expand", saveExpandedState);
    tree.addEventListener("sl-after-collapse", saveExpandedState);
    tree.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const label = event.target.closest(".guide-tree-label");
      if (label) {
        const item = label.closest("sl-tree-item");
        if (item && item.querySelector("sl-tree-item")) {
          item.toggleAttribute("expanded");
          saveExpandedState();
        }
        return;
      }

      if (event.target.closest("a")) {
        document.body.classList.remove("guide-sidebar-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    toggle.addEventListener("click", () => {
      const willOpen = !document.body.classList.contains("guide-sidebar-open");
      document.body.classList.toggle("guide-sidebar-open", willOpen);
      toggle.setAttribute("aria-expanded", String(willOpen));
    });

    overlay.addEventListener("click", () => {
      document.body.classList.remove("guide-sidebar-open");
      toggle.setAttribute("aria-expanded", "false");
    });

    collapseToggle.addEventListener("click", () => {
      const willCollapse = !document.body.classList.contains("guide-sidebar-collapsed");
      document.body.classList.toggle("guide-sidebar-collapsed", willCollapse);
      collapseToggle.setAttribute("aria-label", willCollapse ? "展开侧栏" : "收起侧栏");
      collapseToggle.setAttribute("aria-expanded", String(!willCollapse));
      collapseToggle.textContent = willCollapse ? "展开" : "收起";
      try {
        window.localStorage.setItem("home-guide-sidebar-collapsed", String(willCollapse));
      } catch (_error) {
        // The layout still works if browser storage is unavailable.
      }
    });

    sidebarHeader.append(brand, collapseToggle);
    sidebar.append(sidebarHeader, fixedNav, treeTitle, tree);
    document.body.prepend(overlay);
    document.body.prepend(sidebar);
    document.body.prepend(toggle);

    if (!foundActivePath.value) {
      tree.removeAttribute("selection");
    }
  }

  renderGuideSidebar();

  if (analyticsConfig.cloudflareToken && !document.querySelector("script[data-cf-beacon]")) {
    const analytics = document.createElement("script");
    analytics.defer = true;
    analytics.src = "https://static.cloudflareinsights.com/beacon.min.js";
    analytics.setAttribute(
      "data-cf-beacon",
      JSON.stringify({ token: analyticsConfig.cloudflareToken })
    );
    document.head.appendChild(analytics);
  }

  if (!container) {
    return;
  }

  if (!giscusConfig.repo || !giscusConfig.repoId || !giscusConfig.category || !giscusConfig.categoryId) {
    const notice = document.createElement("p");
    notice.className = "muted";
    notice.textContent = "评论区已预留。完成 GitHub giscus 配置后，这里会显示讨论和点评。";
    container.appendChild(notice);
    return;
  }

  const script = document.createElement("script");
  script.src = "https://giscus.app/client.js";
  script.async = true;
  script.crossOrigin = "anonymous";
  script.setAttribute("data-repo", giscusConfig.repo);
  script.setAttribute("data-repo-id", giscusConfig.repoId);
  script.setAttribute("data-category", giscusConfig.category);
  script.setAttribute("data-category-id", giscusConfig.categoryId);
  script.setAttribute("data-mapping", "pathname");
  script.setAttribute("data-strict", "1");
  script.setAttribute("data-reactions-enabled", "1");
  script.setAttribute("data-emit-metadata", "0");
  script.setAttribute("data-input-position", "bottom");
  script.setAttribute("data-theme", "light");
  script.setAttribute("data-lang", "zh-CN");
  container.appendChild(script);
})();
