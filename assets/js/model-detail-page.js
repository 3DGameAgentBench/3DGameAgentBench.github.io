(function () {
  function applyBilingual() {
    var zh = document.documentElement.lang === "zh-CN";
    document.querySelectorAll("[data-en][data-zh]").forEach(function (node) {
      var text = zh ? node.dataset.zh : node.dataset.en;
      if (typeof text === "string") node.textContent = text;
    });
    document.querySelectorAll("[data-en-aria][data-zh-aria]").forEach(function (node) {
      node.setAttribute("aria-label", zh ? node.dataset.zhAria : node.dataset.enAria);
    });
  }

  new MutationObserver(applyBilingual).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  document.addEventListener("DOMContentLoaded", applyBilingual);
  applyBilingual();
})();
