import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const appSource = readFileSync(resolve(repositoryRoot, "src", "App.tsx"), "utf8");

test("window position lock does not disable todo card dragging", () => {
  const handlerStart = appSource.indexOf("const onTodoDragStart");
  const handlerEnd = appSource.indexOf("const onTodoDrop", handlerStart);

  assert.notEqual(handlerStart, -1);
  assert.ok(handlerEnd > handlerStart);

  const dragStartHandler = appSource.slice(handlerStart, handlerEnd);
  assert.doesNotMatch(dragStartHandler, /\blocked\b/);
});

test("clicking the settings button again closes the panel", () => {
  const buttonStart = appSource.indexOf('className={`settings-btn ${settingsOpen ? "active" : ""}`}');
  const buttonEnd = appSource.indexOf("<IconSettings />", buttonStart);

  assert.notEqual(buttonStart, -1);
  assert.ok(buttonEnd > buttonStart);

  const settingsButton = appSource.slice(buttonStart, buttonEnd);
  assert.match(settingsButton, /onMouseDown=\{\(e\) => e\.stopPropagation\(\)\}/);
  assert.match(settingsButton, /setSettingsOpen\(\(v\) => !v\)/);
});

test("topbar title includes the selected day", () => {
  assert.match(
    appSource,
    /\$\{cursor\.getFullYear\(\)\}年\$\{pad\(cursor\.getMonth\(\) \+ 1\)\}月\$\{pad\(cursor\.getDate\(\)\)\}日/,
  );
  assert.match(
    appSource,
    /\$\{monthYear\.y\}年\$\{pad\(monthYear\.m\)\}月\$\{pad\(day\)\}日/,
  );
});

test("update dialog does not render release notes", () => {
  assert.doesNotMatch(appSource, /update-release-notes/);
  assert.doesNotMatch(appSource, /本次更新暂无详细说明/);
});

test("background opacity changes panel alphas without recoloring text", () => {
  const styles = readFileSync(resolve(repositoryRoot, "src", "styles.css"), "utf8");

  assert.match(appSource, /背景透明度/);
  assert.match(appSource, /type="range"/);
  assert.match(appSource, /min=\{15\}/);
  assert.match(appSource, /max=\{100\}/);
  assert.match(appSource, /backgroundAlphas\(backgroundOpacity\)/);
  assert.match(styles, /--chrome:\s*rgba\(255,\s*255,\s*255,\s*var\(--bg-chrome-alpha\)\)/);
  assert.match(styles, /--surface:\s*rgba\(255,\s*255,\s*255,\s*var\(--bg-surface-alpha\)\)/);
  assert.match(styles, /--surface-strong:\s*rgba\(255,\s*255,\s*255,\s*var\(--bg-surface-strong-alpha\)\)/);
  assert.match(styles, /\.collapsed-bar\s*\{[^}]*background:\s*var\(--chrome\)/s);
  assert.match(styles, /--ink:\s*#1f1f1f/);
  assert.match(styles, /\.settings-label\s*\{[^}]*white-space:\s*nowrap/s);
  assert.match(styles, /\.settings-opacity-value\s*\{[^}]*width:\s*36px/s);
  assert.doesNotMatch(appSource, /--ink[^;]*backgroundOpacity/);
});

test("an empty search box closes and typed text stays open", () => {
  const effectStart = appSource.indexOf("输入框没有文字时才收起");
  const effectEnd = appSource.indexOf("const unlistens", effectStart);
  const effect = appSource.slice(effectStart, effectEnd);

  assert.ok(effectStart >= 0 && effectEnd > effectStart);
  assert.match(effect, /text\.trim\(\) !== ""/);
  assert.match(effect, /setSearchOpen\(false\)/);
  assert.match(appSource, /if \(value\.trim\(\) === ""\) setSearchOpen\(false\)/);
});

test("search box has a clear button while text is present", () => {
  const fieldStart = appSource.indexOf('className="search-field"');
  const fieldEnd = appSource.indexOf("search.trim()", fieldStart);
  const field = appSource.slice(fieldStart, fieldEnd);

  assert.ok(fieldStart >= 0 && fieldEnd > fieldStart);
  assert.match(field, /search && \(/);
  assert.match(field, /aria-label="清空搜索"/);
  assert.match(field, /setSearch\(""\)/);
});

test("search results stay attached to the search box", () => {
  const wrapStart = appSource.indexOf('className={`search-wrap');
  const wrapEnd = appSource.indexOf('<button className={`lock-btn', wrapStart);
  const styles = readFileSync(resolve(repositoryRoot, "src", "styles.css"), "utf8");
  const resultsRule = styles.slice(styles.indexOf(".search-results {"), styles.indexOf(".search-result {"));

  assert.ok(wrapStart >= 0 && wrapEnd > wrapStart);
  assert.match(appSource.slice(wrapStart, wrapEnd), /className="search-results"/);
  assert.match(resultsRule, /left:\s*0/);
  assert.doesNotMatch(resultsRule, /right:\s*12px/);
});

test("updates are checked only from the settings button", () => {
  const invocations = appSource.match(/\bcheckForUpdates\(\)/g) ?? [];

  assert.equal(invocations.length, 1);
  assert.match(
    appSource,
    /onClick=\{\(\) => \{ void checkForUpdates\(\); \}\}/,
  );
  assert.match(appSource, /"检查更新"/);
  assert.match(appSource, /当前已是最新版本/);
});
