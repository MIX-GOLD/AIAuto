import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { PIXIV_WEBVIEW_AUTO_CLEAN_JS } from './pixivWebViewCleaner.ts';

test('PIXIV_WEBVIEW_AUTO_CLEAN_JS satisfies Kotlin raw-string and template lint constraints', () => {
  assert.equal(/\bundefined\b/.test(PIXIV_WEBVIEW_AUTO_CLEAN_JS), false);
  assert.equal(PIXIV_WEBVIEW_AUTO_CLEAN_JS.includes('$'), false);
  assert.equal(PIXIV_WEBVIEW_AUTO_CLEAN_JS.includes('"""'), false);
  // Verify valid JS syntax via vm.Script compilation
  assert.doesNotThrow(() => new vm.Script(PIXIV_WEBVIEW_AUTO_CLEAN_JS));
  assert.ok(PIXIV_WEBVIEW_AUTO_CLEAN_JS.includes('ensurePageLoadedBeforeCleaning'));
  assert.ok(PIXIV_WEBVIEW_AUTO_CLEAN_JS.includes('__ofoqAiAwaitingPageLoad'));
  assert.ok(PIXIV_WEBVIEW_AUTO_CLEAN_JS.includes('slowScrollToCard'));
  assert.ok(PIXIV_WEBVIEW_AUTO_CLEAN_JS.includes('__ofoqAiBrowsedHref'));
  assert.ok(PIXIV_WEBVIEW_AUTO_CLEAN_JS.includes("'loading_page'"));
});
