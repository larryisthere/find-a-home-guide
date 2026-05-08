(function () {
  const config = window.HOME_GUIDE_GISCUS || {};
  const container = document.querySelector("[data-giscus-comments]");

  if (!container) {
    return;
  }

  if (!config.repo || !config.repoId || !config.category || !config.categoryId) {
    const notice = document.createElement("p");
    notice.className = "muted";
    notice.textContent = "评论区已预留。完成 GitHub giscus 配置后，这里会显示讨论和补充线索。";
    container.appendChild(notice);
    return;
  }

  const script = document.createElement("script");
  script.src = "https://giscus.app/client.js";
  script.async = true;
  script.crossOrigin = "anonymous";
  script.setAttribute("data-repo", config.repo);
  script.setAttribute("data-repo-id", config.repoId);
  script.setAttribute("data-category", config.category);
  script.setAttribute("data-category-id", config.categoryId);
  script.setAttribute("data-mapping", "pathname");
  script.setAttribute("data-strict", "1");
  script.setAttribute("data-reactions-enabled", "1");
  script.setAttribute("data-emit-metadata", "0");
  script.setAttribute("data-input-position", "bottom");
  script.setAttribute("data-theme", "preferred_color_scheme");
  script.setAttribute("data-lang", "zh-CN");
  container.appendChild(script);
})();
