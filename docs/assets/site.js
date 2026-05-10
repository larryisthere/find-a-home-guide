(function () {
  const giscusConfig = window.HOME_GUIDE_GISCUS || {};
  const analyticsConfig = window.HOME_GUIDE_ANALYTICS || {};
  const container = document.querySelector("[data-giscus-comments]");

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
