# WeChat Editor MVP Change Record

## Requirement Source

User requested runnable code for a WeChat official account editor based on the 135 Editor core workflow analysis.

## Architecture

The repository was empty, so this delivery creates a zero-dependency static web app:

- `index.html`: application shell and editor layout.
- `styles.css`: responsive product UI and WeChat article styling.
- `app.js`: editor behavior, one-click layout parser, style insertion, theme switching, preview sync, and HTML export.
- `package.json`: local static server script.

No backend, auth, database, external API, or AI provider is included in this MVP.

## Before Behavior

No runnable application existed in the workspace.

## After Behavior

Users can:

- Paste raw article text or Markdown-like content.
- Click one-key layout to convert it into a formatted official account article.
- Insert common style blocks.
- Insert layout blocks that combine titles, images, body copy, calls to action, and video modules.
- Upload local images into the editor for preview and layout composition.
- Fill image, video, and video cover URLs in a visible link settings panel. Applying an image URL replaces the selected image placeholder/uploaded image, or inserts a new image if nothing is selected. Applying a video URL updates the selected video module, including its cover image, or inserts a new video module.
- Insert video placeholder modules with title, cover area, copy, and link.
- Select inserted modules and delete them through the toolbar or keyboard.
- Use a free toolbox for article cleaning, title packs, ending guides, and QR cards.
- Use a compatibility inspector for HTML length, image count, link count, module count, and publish-risk prompts.
- Insert a nine-grid image layout for activity photos or case galleries.
- Insert modules at a safe block boundary: after the selected module or at the end of the article, avoiding accidental nesting inside paragraphs or quotes.
- Switch the article theme color.
- Edit rich text directly.
- See a live mobile preview.
- Copy inline HTML suitable for pasting into a WeChat official account editor.
- Track the current editor HTML length instead of plain text word count.

## Affected Scope

This is a new additive project. It does not modify any existing application code.

## Verification

Executed verification:

- `curl -I http://localhost:5173`: returned HTTP 200 from the local static server.
- `node --check app.js`: passed with no syntax errors.
- `npm run test:e2e`: validates the runnable shell, editor/preview IDs, one-click layout, image upload entry, delete module control, free toolbox, compatibility inspector, copy export, style templates, layout templates, parser, exporter, HTML length counter, responsive CSS, and theme hooks.
- Chrome DevTools MCP verification:
  - Initial render exposes theme, toolbox, style modules, layout modules, editor, inspector, and mobile preview.
  - Sample article plus one-click layout creates H2/H3/paragraph/quote/list structures and updates HTML length.
  - Title pack, QR card, nine-grid layout, video module, image upload, module deletion, mobile preview, and copy export all respond in-page.
  - Image, video, and video cover URLs can be entered in-page without browser prompts; they generate correct preview modules, links, and video cover images.
  - Reloaded page has no console errors and only loads `/`, `styles.css`, and `app.js` with HTTP 200.

Manual browser verification checklist:

- Initial page renders.
- Sample article loads.
- One-click layout creates headings, paragraphs, quote, and list content.
- Theme switch updates editor and preview.
- Style insertion updates editor and preview.
- Layout insertion updates editor and preview.
- Image upload inserts an image module.
- Video insertion creates a video module.
- Sidebar module insertion appends at block level instead of nesting into the last cursor position.
- Free toolbox inserts title, ending, and QR modules.
- Article cleaner keeps common WeChat structures and strips unrelated attributes.
- Inspector updates HTML length, images, links, modules, and issue list.
- Selecting and deleting a module removes it from editor and preview.
- Copy button exports inline HTML.

## Rollback

Remove the files added in this change:

- `index.html`
- `styles.css`
- `app.js`
- `package.json`
- `README.md`
- `docs/2026-05-12-wechat-editor-mvp.md`

## Known Risks

- This MVP uses `contenteditable` and `document.execCommand`, which are acceptable for a prototype but should be replaced with TipTap/ProseMirror for production.
- WeChat editor CSS compatibility needs deeper real-account testing.
- Clipboard API may require HTTPS in some browsers; a legacy fallback is included.
- Uploaded images are embedded as base64 for local preview. A production editor should upload images to object storage or WeChat material storage and insert stable image URLs.
- Deleting inside a nested layout can remove a child image block; deleting an entire layout requires selecting the layout container. Production should expose explicit per-module controls.
