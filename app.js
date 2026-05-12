const root = document.documentElement;
const editor = document.querySelector("#editor");
const preview = document.querySelector("#preview");
const plainInput = document.querySelector("#plainInput");
const wordCount = document.querySelector("#wordCount");
const statusEl = document.querySelector("#status");
const imageUrlInput = document.querySelector("#imageUrlInput");
const videoUrlInput = document.querySelector("#videoUrlInput");
const videoCoverInput = document.querySelector("#videoCoverInput");
const htmlLengthMetric = document.querySelector("#htmlLengthMetric");
const imageMetric = document.querySelector("#imageMetric");
const linkMetric = document.querySelector("#linkMetric");
const moduleMetric = document.querySelector("#moduleMetric");
const issueList = document.querySelector("#issueList");
const healthScore = document.querySelector("#healthScore");
let selectedModule = null;

const selectableModuleSelector = [
  ".notice-block",
  ".follow-block",
  ".image-block",
  ".video-block",
  ".layout-block",
  ".uploaded-image",
  "h2",
  "h3",
  "blockquote"
].join(",");

const sampleArticle = `# 公众号编辑器如何降低运营成本

很多团队做公众号，时间不是花在写作上，而是花在反复调整格式、截图、复制、校对和发布预览上。

## 一、把常用样式沉淀成模板
标题、正文、引用、提示框、二维码和结尾引导都应该可以一键插入。

> 对运营人员来说，稳定复用比每次重新设计更重要。

## 二、让纯文本自动变成图文稿
编辑器应该识别一级标题、二级标题、引用、列表和普通段落，再统一套用品牌主题色。

- 降低排版时间
- 保持品牌视觉统一
- 减少复制到公众号后台后的样式问题

## 三、优先打通复制和预览
第一版只要能完成粘贴、排版、预览、复制，就已经能服务很多中小公众号团队。`;

const templates = {
  headline: `<h3>这里是重点小标题</h3><p>补充一段围绕小标题展开的正文内容。</p>`,
  quote: `<blockquote>这里放一句需要强调的观点、用户反馈或文章金句。</blockquote>`,
  notice: `<section class="notice-block"><strong>重要提示</strong><p>这里可以放活动时间、报名方式、注意事项或关键说明。</p></section>`,
  image: `<section class="image-block">点击这里替换为公众号配图</section>`,
  video: `<section class="video-block"><div class="video-cover"><span>▶</span></div><h3>视频标题</h3><p>这里填写视频简介、直播回放说明或课程亮点。</p><p><a href="#" target="_blank" rel="noreferrer">打开视频链接</a></p></section>`,
  follow: `<section class="follow-block"><strong>关注我们</strong><p>获取更多行业干货、运营工具和实战案例。</p><p>二维码 / 公众号名</p></section>`
};

const layouts = {
  cover: `<section class="layout-block cover-layout"><figure class="image-block">上传或替换封面图</figure><h2>这里是文章主标题</h2><p>这里放文章摘要，帮助读者快速理解这篇内容的价值。</p></section>`,
  mediaText: `<section class="layout-block media-text-layout"><figure class="image-block">上传产品图 / 活动图</figure><div><h3>模块小标题</h3><p>这里放产品说明、活动亮点、案例描述或服务介绍。</p></div></section>`,
  gallery: `<section class="layout-block gallery-layout"><figure class="image-block">图片一</figure><figure class="image-block">图片二</figure><p>这里可以补充两张图片的对比说明。</p></section>`,
  nineGrid: `<section class="layout-block nine-grid-layout"><figure class="image-block">图片 1</figure><figure class="image-block">图片 2</figure><figure class="image-block">图片 3</figure><figure class="image-block">图片 4</figure><figure class="image-block">图片 5</figure><figure class="image-block">图片 6</figure><figure class="image-block">图片 7</figure><figure class="image-block">图片 8</figure><figure class="image-block">图片 9</figure><p>这里填写活动现场、案例合集或产品细节说明。</p></section>`,
  videoFeature: `<section class="layout-block video-feature-layout"><section class="video-block"><div class="video-cover"><span>▶</span></div><h3>视频标题</h3><p>这里填写视频说明、课程介绍或直播预告。</p><p><a href="#" target="_blank" rel="noreferrer">打开视频链接</a></p></section><blockquote>可以在这里嵌入一句视频核心观点。</blockquote></section>`
};

const toolTemplates = {
  titlePack: `<section class="layout-block title-pack"><h2>主标题：这里放文章核心主题</h2><h3>副标题：这里放章节观点</h3><blockquote>一句能被转发的核心金句。</blockquote></section>`,
  endingPack: `<section class="layout-block ending-pack"><h3>写在最后</h3><p>如果这篇内容对你有帮助，欢迎点赞、在看、转发给需要的朋友。</p><section class="follow-block"><strong>关注我们</strong><p>持续获取公众号运营、内容排版和增长工具。</p></section></section>`,
  qrCard: `<section class="layout-block qr-card"><div class="qr-placeholder">二维码</div><h3>扫码关注公众号</h3><p>获取更多实用工具和运营模板。</p></section>`
};

function setStatus(message) {
  statusEl.textContent = message;
}

function clearSelectedModule() {
  if (selectedModule) {
    selectedModule.classList.remove("module-selected");
  }
  selectedModule = null;
}

function selectModule(node) {
  clearSelectedModule();
  selectedModule = node;
  selectedModule.classList.add("module-selected");
  setStatus("已选中模块，可点击删除或按 Delete");
}

function deleteSelectedModule() {
  if (!selectedModule) {
    setStatus("请先点击选中一个模块");
    return;
  }
  const nextFocusTarget = selectedModule.previousElementSibling || selectedModule.nextElementSibling;
  selectedModule.remove();
  selectedModule = null;
  syncPreview();
  if (nextFocusTarget) {
    nextFocusTarget.scrollIntoView({ block: "nearest" });
  }
  setStatus("已删除选中模块");
}

function getCleanEditorHtml() {
  const clone = editor.cloneNode(true);
  clone.querySelectorAll(".module-selected").forEach((node) => {
    node.classList.remove("module-selected");
  });
  return clone.innerHTML;
}

function cleanArticleHtml() {
  const allowedTags = new Set(["H2", "H3", "P", "BLOCKQUOTE", "UL", "OL", "LI", "A", "IMG", "SECTION", "FIGURE", "FIGCAPTION", "DIV", "STRONG", "EM", "HR", "BR"]);
  const clone = editor.cloneNode(true);

  clone.querySelectorAll("*").forEach((node) => {
    if (!allowedTags.has(node.tagName)) {
      node.replaceWith(...node.childNodes);
      return;
    }
    [...node.attributes].forEach((attribute) => {
      if (attribute.name === "href" || attribute.name === "src" || attribute.name === "alt" || attribute.name === "target" || attribute.name === "rel") return;
      if (attribute.name === "class" && /block|layout|image|video|cover|uploaded|gallery|grid|qr|pack|follow|notice|placeholder/.test(attribute.value)) return;
      node.removeAttribute(attribute.name);
    });
  });

  editor.innerHTML = clone.innerHTML;
  clearSelectedModule();
  syncPreview();
  setStatus("已清洗文章样式，保留公众号常用结构");
}

function getInspectorData() {
  const cleanHtml = getCleanEditorHtml();
  const wrapper = document.createElement("div");
  wrapper.innerHTML = cleanHtml;
  const modules = wrapper.querySelectorAll(selectableModuleSelector).length;
  const images = wrapper.querySelectorAll("img, .image-block, .qr-placeholder").length;
  const links = wrapper.querySelectorAll("a[href]").length;
  const issues = [];

  if (cleanHtml.length > 80000) issues.push("HTML 过长，复制到公众号后台可能变慢。");
  if (wrapper.querySelectorAll("[style]").length > 0) issues.push("检测到内联样式，复制前建议使用导出按钮统一整理。");
  if (wrapper.querySelectorAll("script, iframe").length > 0) issues.push("包含公众号不支持的脚本或 iframe。");
  if (wrapper.querySelectorAll('a[href="#"]').length > 0) issues.push("存在未填写的视频或外链地址。");
  if (wrapper.querySelectorAll('img[src^="data:"]').length > 0) issues.push("图片仍是本地 base64，正式发布前建议上传到素材库或对象存储。");
  if (images > 20) issues.push("图片模块较多，建议压缩图片后再发布。");
  if (!issues.length) issues.push("结构正常，可以继续编辑或复制。");

  return {
    htmlLength: cleanHtml.length,
    images,
    links,
    modules,
    issues
  };
}

function updateInspector() {
  const data = getInspectorData();
  htmlLengthMetric.textContent = data.htmlLength;
  imageMetric.textContent = data.images;
  linkMetric.textContent = data.links;
  moduleMetric.textContent = data.modules;
  healthScore.textContent = data.issues.length === 1 && data.issues[0].startsWith("结构正常") ? "正常" : `${data.issues.length} 项提示`;
  issueList.innerHTML = data.issues.map((issue) => `<li>${escapeHtml(issue)}</li>`).join("");
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function parseArticle(text) {
  const lines = text.split(/\r?\n/);
  const html = [];
  let listBuffer = [];

  const flushList = () => {
    if (!listBuffer.length) return;
    html.push(`<ul>${listBuffer.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`);
    listBuffer = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      listBuffer.push(line.replace(/^[-*]\s+/, ""));
      continue;
    }

    flushList();

    if (/^#\s+/.test(line)) {
      html.push(`<h2>${escapeHtml(line.replace(/^#\s+/, ""))}</h2>`);
    } else if (/^##\s+/.test(line)) {
      html.push(`<h3>${escapeHtml(line.replace(/^##\s+/, ""))}</h3>`);
    } else if (/^>\s+/.test(line)) {
      html.push(`<blockquote>${escapeHtml(line.replace(/^>\s+/, ""))}</blockquote>`);
    } else if (/^---+$/.test(line)) {
      html.push("<hr>");
    } else {
      html.push(`<p>${escapeHtml(line)}</p>`);
    }
  }

  flushList();
  return html.join("");
}

function syncPreview() {
  const selected = editor.querySelector(".module-selected");
  if (selected) selected.classList.remove("module-selected");
  preview.innerHTML = editor.innerHTML;
  if (selected) selected.classList.add("module-selected");
  wordCount.textContent = `${getCleanEditorHtml().length} HTML 字符`;
  updateInspector();
}

function insertHtml(html) {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  const fragment = template.content.cloneNode(true);

  if (selectedModule && editor.contains(selectedModule)) {
    selectedModule.after(fragment);
    clearSelectedModule();
  } else {
    editor.append(fragment);
  }

  syncPreview();
}

function normalizeUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^(https?:)?\/\//i.test(trimmed) || /^(data|blob):/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function buildLinkedImage(url, alt = "公众号配图") {
  const normalizedUrl = normalizeUrl(url);
  const safeUrl = escapeHtml(normalizedUrl);
  const safeAlt = escapeHtml(alt.trim() || "公众号配图");
  return `<figure class="uploaded-image"><img src="${safeUrl}" alt="${safeAlt}"><figcaption>点击这里编辑图片说明</figcaption></figure>`;
}

function replaceSelectedImage(html) {
  if (selectedModule && editor.contains(selectedModule) && selectedModule.matches(".image-block, .uploaded-image")) {
    const template = document.createElement("template");
    template.innerHTML = html.trim();
    selectedModule.replaceWith(template.content.cloneNode(true));
    selectedModule = null;
  } else {
    insertHtml(html);
    return;
  }
  syncPreview();
}

function applyImageUrl() {
  const url = normalizeUrl(imageUrlInput.value);
  if (!url) {
    setStatus("请先填写图片链接");
    imageUrlInput.focus();
    return;
  }

  replaceSelectedImage(buildLinkedImage(url, "公众号配图"));
  imageUrlInput.value = url;
  setStatus("图片链接已插入编辑区");
}

function buildVideoCover(coverUrl) {
  const normalizedCover = normalizeUrl(coverUrl);
  if (!normalizedCover) return `<div class="video-cover"><span>▶</span></div>`;
  const safeCover = escapeHtml(normalizedCover);
  return `<div class="video-cover"><img src="${safeCover}" alt="视频封面"><span>▶</span></div>`;
}

function buildVideoBlock(url, coverUrl = "") {
  const normalizedUrl = normalizeUrl(url) || "#";
  const safeUrl = escapeHtml(normalizedUrl);
  return `<section class="video-block">${buildVideoCover(coverUrl)}<h3>视频标题</h3><p>这里填写视频简介、直播回放说明或课程亮点。</p><p><a href="${safeUrl}" target="_blank" rel="noreferrer">打开视频链接</a></p></section>`;
}

function applyVideoUrl() {
  const url = normalizeUrl(videoUrlInput.value);
  const coverUrl = normalizeUrl(videoCoverInput.value);
  if (!url) {
    setStatus("请先填写视频链接");
    videoUrlInput.focus();
    return;
  }

  if (selectedModule && editor.contains(selectedModule) && selectedModule.matches(".video-block")) {
    const cover = selectedModule.querySelector(".video-cover");
    const coverTemplate = document.createElement("template");
    coverTemplate.innerHTML = buildVideoCover(coverUrl);
    if (cover) {
      cover.replaceWith(coverTemplate.content.cloneNode(true));
    } else {
      selectedModule.prepend(coverTemplate.content.cloneNode(true));
    }

    const link = selectedModule.querySelector("a");
    if (link) {
      link.href = url;
    } else {
      selectedModule.insertAdjacentHTML("beforeend", `<p><a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">打开视频链接</a></p>`);
    }
    clearSelectedModule();
    syncPreview();
  } else {
    insertHtml(buildVideoBlock(url, coverUrl));
  }

  videoUrlInput.value = url;
  videoCoverInput.value = coverUrl;
  setStatus("视频链接已应用");
}

function updateTheme(color) {
  root.style.setProperty("--theme", color);
  root.style.setProperty("--theme-soft", `${color}1c`);
  document.querySelectorAll(".color-swatch").forEach((button) => {
    button.classList.toggle("active", button.dataset.color === color);
  });
  syncPreview();
}

function exportWechatHtml() {
  const theme = getComputedStyle(root).getPropertyValue("--theme").trim();
  const wrapper = document.createElement("div");
  wrapper.innerHTML = getCleanEditorHtml();

  wrapper.querySelectorAll("h2").forEach((node) => {
    node.setAttribute("style", `margin:28px 0 16px;padding:0 0 8px;color:${theme};border-bottom:2px solid ${theme};font-size:20px;line-height:1.45;`);
  });
  wrapper.querySelectorAll("h3").forEach((node) => {
    node.setAttribute("style", `margin:24px 0 12px;padding-left:10px;border-left:4px solid ${theme};font-size:17px;line-height:1.45;`);
  });
  wrapper.querySelectorAll("p").forEach((node) => {
    node.setAttribute("style", "margin:14px 0;font-size:16px;line-height:1.82;color:#2b2f33;");
  });
  wrapper.querySelectorAll("blockquote").forEach((node) => {
    node.setAttribute("style", `margin:20px 0;padding:14px 16px;color:#4b5563;background:${theme}1c;border-left:4px solid ${theme};border-radius:6px;`);
  });
  wrapper.querySelectorAll("hr").forEach((node) => {
    node.setAttribute("style", `height:1px;margin:28px auto;border:0;background:${theme};`);
  });
  wrapper.querySelectorAll(".notice-block").forEach((node) => {
    node.setAttribute("style", "margin:22px 0;padding:16px;border-radius:8px;background:#fffdf5;border:1px solid #f1d58b;");
  });
  wrapper.querySelectorAll(".follow-block").forEach((node) => {
    node.setAttribute("style", `margin:22px 0;padding:16px;text-align:center;background:${theme}1c;border:1px solid ${theme};border-radius:8px;`);
  });
  wrapper.querySelectorAll(".image-block").forEach((node) => {
    node.setAttribute("style", "margin:22px 0;padding:54px 16px;text-align:center;color:#667085;background:#eef3f5;border:1px dashed #aab7c1;border-radius:8px;");
  });
  wrapper.querySelectorAll(".qr-placeholder").forEach((node) => {
    node.setAttribute("style", `display:block;width:132px;height:132px;margin:0 auto 12px;padding-top:50px;text-align:center;color:${theme};background:#fff;border:2px dashed ${theme};border-radius:8px;`);
  });
  wrapper.querySelectorAll(".layout-block").forEach((node) => {
    node.setAttribute("style", "margin:24px 0;");
  });
  wrapper.querySelectorAll(".video-block").forEach((node) => {
    node.setAttribute("style", `margin:22px 0;padding:16px;background:#f7faf9;border:1px solid ${theme};border-radius:8px;`);
  });
  wrapper.querySelectorAll(".video-cover").forEach((node) => {
    node.setAttribute("style", `position:relative;display:block;margin:0 0 12px;min-height:150px;text-align:center;color:#fff;background:${theme};border-radius:8px;font-size:28px;`);
  });
  wrapper.querySelectorAll(".video-cover span").forEach((node) => {
    node.setAttribute("style", "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:inline-block;width:56px;height:56px;line-height:56px;text-align:center;color:#fff;background:rgba(17,24,39,.72);border-radius:999px;font-size:26px;");
  });
  wrapper.querySelectorAll("img").forEach((node) => {
    if (node.closest(".video-cover")) {
      node.setAttribute("style", "display:block;width:100%;height:auto;margin:0;border-radius:8px;");
      return;
    }
    node.setAttribute("style", "display:block;width:100%;height:auto;margin:14px 0;border-radius:8px;");
  });

  return `<section style="font-size:16px;line-height:1.82;color:#2b2f33;">${wrapper.innerHTML}</section>`;
}

document.querySelectorAll(".color-swatch").forEach((button) => {
  button.addEventListener("click", () => updateTheme(button.dataset.color));
});

document.querySelectorAll(".style-card").forEach((button) => {
  button.addEventListener("click", () => {
    if (!button.dataset.template) return;
    insertHtml(templates[button.dataset.template]);
    setStatus("已插入样式模块");
  });
});

document.querySelectorAll("[data-layout]").forEach((button) => {
  button.addEventListener("click", () => {
    insertHtml(layouts[button.dataset.layout]);
    setStatus("已插入布局模块");
  });
});

document.querySelectorAll("[data-tool]").forEach((button) => {
  button.addEventListener("click", () => {
    const tool = button.dataset.tool;
    if (tool === "cleanArticle") {
      cleanArticleHtml();
      return;
    }
    insertHtml(toolTemplates[tool]);
    setStatus("已插入免费工具模块");
  });
});

document.querySelectorAll("[data-command]").forEach((button) => {
  button.addEventListener("click", () => {
    document.execCommand(button.dataset.command, false, button.dataset.value || null);
    syncPreview();
  });
});

document.querySelector("#insertDivider").addEventListener("click", () => insertHtml("<hr>"));
document.querySelector("#deleteModuleButton").addEventListener("click", deleteSelectedModule);

document.querySelector("#applyImageUrl").addEventListener("click", applyImageUrl);
document.querySelector("#applyVideoUrl").addEventListener("click", applyVideoUrl);

document.querySelector("#imageUpload").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    const alt = escapeHtml(file.name.replace(/\.[^.]+$/, ""));
    replaceSelectedImage(`<figure class="uploaded-image"><img src="${reader.result}" alt="${alt}"><figcaption>点击这里编辑图片说明</figcaption></figure>`);
    setStatus("图片已插入编辑区");
    event.target.value = "";
  });
  reader.readAsDataURL(file);
});

document.querySelector("#insertVideoButton").addEventListener("click", () => {
  insertHtml(buildVideoBlock(videoUrlInput.value));
  setStatus("已插入视频模块");
});

document.querySelector("#loadSample").addEventListener("click", () => {
  plainInput.value = sampleArticle;
  setStatus("示例稿件已载入");
});

document.querySelector("#autoLayout").addEventListener("click", () => {
  const text = plainInput.value.trim();
  if (!text) {
    setStatus("请先粘贴原稿");
    plainInput.focus();
    return;
  }
  editor.innerHTML = parseArticle(text);
  syncPreview();
  setStatus("已完成一键排版");
});

document.querySelector("#copyHtml").addEventListener("click", async () => {
  const html = exportWechatHtml();
  try {
    await navigator.clipboard.writeText(html);
    setStatus("已复制公众号兼容 HTML");
  } catch {
    const fallback = document.createElement("textarea");
    fallback.value = html;
    document.body.appendChild(fallback);
    fallback.select();
    document.execCommand("copy");
    fallback.remove();
    setStatus("已复制公众号兼容 HTML");
  }
});

editor.addEventListener("input", syncPreview);
editor.addEventListener("blur", syncPreview);
editor.addEventListener("click", (event) => {
  const module = event.target.closest(selectableModuleSelector);
  if (!module || !editor.contains(module)) {
    clearSelectedModule();
    syncPreview();
    return;
  }
  selectModule(module);
  if (module.matches(".image-block, .uploaded-image")) {
    const img = module.querySelector("img");
    if (img?.src) imageUrlInput.value = img.src;
    setStatus("已选中图片模块，可在图片链接里修改地址，或重新上传图片");
  } else if (module.matches(".video-block")) {
    const link = module.querySelector("a[href]");
    const coverImg = module.querySelector(".video-cover img");
    if (link?.href) videoUrlInput.value = link.href;
    if (coverImg?.src) videoCoverInput.value = coverImg.src;
    setStatus("已选中视频模块，可在视频链接里修改地址");
  }
  syncPreview();
});

document.addEventListener("keydown", (event) => {
  if (!selectedModule) return;
  if (event.key !== "Delete" && event.key !== "Backspace") return;
  const activeTag = document.activeElement?.tagName;
  if (activeTag === "TEXTAREA" || activeTag === "INPUT") return;
  event.preventDefault();
  deleteSelectedModule();
});

syncPreview();
