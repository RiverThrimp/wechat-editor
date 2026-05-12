import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();

const [html, css, js] = await Promise.all([
  readFile(resolve(root, "index.html"), "utf8"),
  readFile(resolve(root, "styles.css"), "utf8"),
  readFile(resolve(root, "app.js"), "utf8")
]);

const checks = [
  ["editor shell", html.includes('id="editor"') && html.includes('id="preview"')],
  ["one-click layout button", html.includes('id="autoLayout"')],
  ["copy export button", html.includes('id="copyHtml"')],
  ["image upload control", html.includes('id="imageUpload"') && html.includes('for="imageUpload"')],
  ["image url control", html.includes('id="imageUrlInput"') && html.includes('id="applyImageUrl"') && js.includes("function applyImageUrl")],
  ["video url control", html.includes('id="videoUrlInput"') && html.includes('id="applyVideoUrl"') && js.includes("function applyVideoUrl")],
  ["video cover control", html.includes('id="videoCoverInput"') && js.includes("function buildVideoCover")],
  ["delete module control", html.includes('id="deleteModuleButton"')],
  ["free toolbox", html.includes("免费工具箱") && html.includes('data-tool="cleanArticle"')],
  ["compatibility inspector", html.includes('id="htmlLengthMetric"') && html.includes('id="issueList"')],
  ["style library templates", js.includes("const templates") && js.includes("follow")],
  ["layout library templates", js.includes("const layouts") && js.includes("videoFeature") && js.includes("nineGrid")],
  ["free tool templates", js.includes("const toolTemplates") && js.includes("qrCard")],
  ["article cleaner", js.includes("function cleanArticleHtml")],
  ["compatibility detection", js.includes("function updateInspector") && js.includes("getInspectorData")],
  ["plain text parser", js.includes("function parseArticle") && js.includes("blockquote")],
  ["wechat html exporter", js.includes("function exportWechatHtml")],
  ["html length counter", js.includes("getCleanEditorHtml().length")],
  ["module deletion", js.includes("function deleteSelectedModule") && js.includes("module-selected")],
  ["responsive layout", css.includes("@media (max-width: 1080px)")],
  ["theme variables", css.includes("--theme") && js.includes("updateTheme")]
];

const failed = checks.filter(([, passed]) => !passed);

if (failed.length) {
  console.error("Smoke test failed:");
  for (const [name] of failed) {
    console.error(`- ${name}`);
  }
  process.exit(1);
}

console.log(`Smoke test passed: ${checks.length} checks`);
