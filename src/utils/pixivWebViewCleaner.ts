/**
 * Self-contained JavaScript injector executed inside Android WebView on pixiv.net pages.
 * Important constraints:
 * - Must NOT contain the literal word `undefined` (checked by androidTemplateFiles.test.ts).
 * - Must NOT contain `$` signs so it embeds safely inside Kotlin raw triple-quoted strings.
 */
export const PIXIV_WEBVIEW_AUTO_CLEAN_JS = String.raw`(function() {
  window.__ofoqAiAutoEnabled = true;
  if (window.__ofoqAiRunning) return;

  function getDeleteDelayMs() {
    var v = Number(window.__ofoqAiDeleteDelayMs);
    if (isFinite(v) && v >= 600 && v <= 6000) return Math.round(v);
    return 1900;
  }

  function getPageDelayMs() {
    var v = Number(window.__ofoqAiPageDelayMs);
    if (isFinite(v) && v >= 600 && v <= 8000) return Math.round(v);
    return 2200;
  }

  function notifyTimer(phase, remainingMs, totalMs) {
    if (window.OfoqBridge && typeof window.OfoqBridge.onAiTimerTick === 'function') {
      window.OfoqBridge.onAiTimerTick(phase, Math.round(remainingMs), Math.round(totalMs));
    }
  }

  function norm(s) {
    return (s || '').replace(/\s+/g, ' ').trim();
  }

  function isDeletedText(text) {
    var t = norm(text);
    if (!t) return false;
    if (t === '-----') return true;
    return (
      t.indexOf('削除済み') !== -1 ||
      t.indexOf('非公開') !== -1 ||
      t.indexOf('もしくは非公開') !== -1 ||
      /deleted or private|private or deleted|has been deleted|no longer available/i.test(t)
    );
  }

  function isPlaceholderImg(img) {
    if (!img) return false;
    var src = (
      img.currentSrc ||
      img.src ||
      img.getAttribute('data-src') ||
      img.getAttribute('data-original') ||
      ''
    ).toLowerCase();
    var alt = norm(img.getAttribute('alt') || '');
    if (/limit_unknown|images\/limit_|common\/images\/unknown|no_image/.test(src)) {
      return true;
    }
    if (src.indexOf('s.pximg.net') !== -1) {
      var w = img.clientWidth || img.naturalWidth || 0;
      var h = img.clientHeight || img.naturalHeight || 0;
      if (w >= 48 || h >= 48 || src.indexOf('limit') !== -1 || src.indexOf('unknown') !== -1) {
        return true;
      }
    }
    if (alt === '-----' && src.indexOf('img-master') === -1) {
      return true;
    }
    return false;
  }

  function isRealArtworkImg(img) {
    if (!img || isPlaceholderImg(img)) return false;
    var src = (
      img.currentSrc ||
      img.src ||
      img.getAttribute('data-src') ||
      img.getAttribute('data-original') ||
      ''
    ).toLowerCase();
    return (
      src.indexOf('i.pximg.net') !== -1 &&
      /(img-master|custom-thumb|square1200|img-original|\/c\/)/.test(src)
    );
  }

  function hasDeletedSignal(card) {
    if (!card) return false;
    var imgs = card.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      if (isPlaceholderImg(imgs[i])) return true;
    }
    var styled = card.querySelectorAll('[style*="background-image"]');
    for (var j = 0; j < styled.length; j++) {
      var bg = (styled[j].style && styled[j].style.backgroundImage) || '';
      if (/limit_unknown|images\/limit_|s\.pximg\.net/i.test(bg)) return true;
    }
    var svgs = card.querySelectorAll('svg');
    for (var k = 0; k < svgs.length; k++) {
      var sLabel = (svgs[k].getAttribute('aria-label') || '') + ' ' + (svgs[k].textContent || '');
      if (isDeletedText(sLabel)) return true;
    }
    var rawText = card.innerText || card.textContent || '';
    return isDeletedText(rawText);
  }

  function cardHasRealArtwork(card) {
    var imgs = card.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      if (isRealArtworkImg(imgs[i])) return true;
    }
    return false;
  }

  function isAlreadyUnhearted(btn) {
    if (!btn) return true;
    if (btn.dataset && btn.dataset.ofoqAiClicked === '1') return true;
    if (btn.getAttribute('aria-pressed') === 'false') return true;
    var label = (
      (btn.getAttribute('aria-label') || '') +
      ' ' +
      (btn.getAttribute('title') || '')
    ).toLowerCase();
    if (/تمت إزالة القلب/.test(label)) return true;

    var svg = btn.tagName && btn.tagName.toLowerCase() === 'svg' ? btn : btn.querySelector('svg');
    if (svg && window.getComputedStyle) {
      var paths = svg.querySelectorAll('path, polygon, circle');
      var sawPath = false;
      var hasRedOrColoredFill = false;
      var sawExplicitEmptyOrNeutral = false;
      for (var i = 0; i < paths.length; i++) {
        sawPath = true;
        var st = window.getComputedStyle(paths[i]);
        var fill = (st.fill || '').toLowerCase();
        if (!fill) continue;
        if (fill === 'none' || fill === 'transparent' || fill === 'rgba(0, 0, 0, 0)') {
          sawExplicitEmptyOrNeutral = true;
          continue;
        }
        var m = fill.match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (m) {
          var r = Number(m[1]);
          var g = Number(m[2]);
          var b = Number(m[3]);
          var a = m[4] ? Number(m[4]) : 1;
          if (a === 0) {
            sawExplicitEmptyOrNeutral = true;
          } else if (Math.abs(r - g) <= 22 && Math.abs(g - b) <= 22) {
            sawExplicitEmptyOrNeutral = true;
          } else {
            hasRedOrColoredFill = true;
            break;
          }
        } else {
          hasRedOrColoredFill = true;
          break;
        }
      }
      if (sawPath && !hasRedOrColoredFill && sawExplicitEmptyOrNeutral && btn.getAttribute('aria-pressed') !== 'true') {
        return true;
      }
    }
    return false;
  }

  function findHeartControl(card) {
    var cardRect = card.getBoundingClientRect ? card.getBoundingClientRect() : { top: 0, height: 200 };
    var rawCandidates = [];
    var seen = new Set();

    var interactive = card.querySelectorAll('button, [role="button"], label, input[type="checkbox"], a');
    for (var i = 0; i < interactive.length; i++) {
      if (!seen.has(interactive[i])) {
        seen.add(interactive[i]);
        rawCandidates.push(interactive[i]);
      }
    }

    var svgs = card.querySelectorAll('svg');
    for (var j = 0; j < svgs.length; j++) {
      var svgEl = svgs[j];
      var svgRect = svgEl.getBoundingClientRect ? svgEl.getBoundingClientRect() : { width: 24, height: 24 };
      if (svgRect.width >= 48 && svgRect.height >= 48) continue;
      var target = svgEl.closest('button, [role="button"], label') || svgEl.parentElement || svgEl;
      if (target && !seen.has(target) && card.contains(target)) {
        seen.add(target);
        rawCandidates.push(target);
      }
    }

    var best = null;
    var bestScore = 0;

    for (var k = 0; k < rawCandidates.length; k++) {
      var el = rawCandidates[k];
      var tag = (el.tagName || '').toLowerCase();
      var href = tag === 'a' ? (el.getAttribute('href') || '') : '';
      if (tag === 'a' && /\/(artworks|users)\//.test(href) && el.getAttribute('role') !== 'button') {
        continue;
      }

      var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : { top: 0, width: 24, height: 24 };
      if (rect.width > 96 || rect.height > 96) continue;

      var innerSvg = tag === 'svg' ? el : el.querySelector('svg');
      if (innerSvg && innerSvg.getBoundingClientRect) {
        var sr = innerSvg.getBoundingClientRect();
        if (sr.width >= 48 && sr.height >= 48) continue;
      }

      var score = 0;
      var meta = (
        (el.getAttribute('aria-label') || '') +
        ' ' +
        (el.getAttribute('title') || '') +
        ' ' +
        (el.className && typeof el.className === 'string' ? el.className : '')
      ).toLowerCase();

      if (/bookmark|like|heart|ブックマーク|いいね|お気に入り|إزالة/.test(meta)) score += 100;
      if (tag === 'button' || el.getAttribute('role') === 'button') score += 60;
      if (innerSvg) score += 30;
      if (cardRect.height > 0 && rect.top >= cardRect.top + cardRect.height * 0.35) score += 35;

      if (innerSvg && window.getComputedStyle) {
        var paths = innerSvg.querySelectorAll('path, polygon');
        for (var p = 0; p < paths.length; p++) {
          var f = (window.getComputedStyle(paths[p]).fill || '').toLowerCase();
          var m = f.match(/rgb\(\s*(\d+),\s*(\d+),\s*(\d+)/);
          if (m && Number(m[1]) > 180 && Number(m[2]) < 130) {
            score += 45;
            break;
          }
        }
      }

      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    }

    return bestScore > 0 ? best : null;
  }

  function findCardFromIndicator(nodeEl) {
    var cur = nodeEl;
    var best = null;
    for (var depth = 0; depth < 9 && cur && cur !== document.body; depth++) {
      var tag = (cur.tagName || '').toLowerCase();
      if (tag === 'ul' || tag === 'section' || tag === 'main') break;
      if (cur.querySelector && cur.querySelector('li')) break;
      if (cardHasRealArtwork(cur)) break;

      var rect = cur.getBoundingClientRect ? cur.getBoundingClientRect() : { width: 160, height: 200 };
      if (
        rect.width >= 60 &&
        rect.height >= 60 &&
        rect.width <= Math.max(420, window.innerWidth * 0.72) &&
        rect.height <= 640
      ) {
        var heart = findHeartControl(cur);
        if (heart) {
          best = cur;
          if (tag === 'li') break;
        }
      }
      cur = cur.parentElement;
    }
    return best;
  }

  function collectDeletedCards() {
    var results = [];
    var seenCards = new Set();

    function tryAddCard(card) {
      if (!card || seenCards.has(card)) return;
      if (card.dataset && card.dataset.ofoqAiDone === '1') return;
      if (cardHasRealArtwork(card)) return;
      if (!hasDeletedSignal(card)) return;
      var heartBtn = findHeartControl(card);
      if (!heartBtn) return;
      if (isAlreadyUnhearted(heartBtn)) return;
      seenCards.add(card);
      results.push({
        card: card,
        button: heartBtn,
        label: norm(card.innerText || card.textContent || '削除済み').slice(0, 48)
      });
    }

    var listItems = document.querySelectorAll('section ul > li, ul > li, [role="listitem"], [data-ga4-label="thumbnail"]');
    for (var i = 0; i < listItems.length; i++) {
      if (!listItems[i].querySelector('li')) {
        tryAddCard(listItems[i]);
      }
    }

    var imgs = document.querySelectorAll('img');
    for (var j = 0; j < imgs.length; j++) {
      if (isPlaceholderImg(imgs[j])) {
        var cImg = findCardFromIndicator(imgs[j]);
        if (cImg) tryAddCard(cImg);
      }
    }

    if (document.createTreeWalker) {
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var textNode;
      while ((textNode = walker.nextNode())) {
        if (isDeletedText(textNode.nodeValue)) {
          var cTxt = findCardFromIndicator(textNode.parentElement);
          if (cTxt) tryAddCard(cTxt);
        }
      }
    }

    return results;
  }

  function extractCsrfToken() {
    try {
      var meta = document.querySelector('#meta-global-data, meta[name="global-data"]');
      if (meta && meta.content) {
        var parsed = JSON.parse(meta.content);
        if (parsed && parsed.token) return parsed.token;
      }
    } catch (e) {}
    try {
      var csrfMeta = document.querySelector('meta[name="csrf-token"]');
      if (csrfMeta && csrfMeta.content) return csrfMeta.content;
    } catch (e) {}
    try {
      if (window.pixiv && window.pixiv.context && window.pixiv.context.token) {
        return window.pixiv.context.token;
      }
    } catch (e) {}
    try {
      var html = document.documentElement ? document.documentElement.innerHTML : '';
      var m = html.match(/"token"\s*:\s*"([a-f0-9]{16,})"/i);
      if (m && m[1]) return m[1];
    } catch (e) {}
    return '';
  }

  function extractVisibleArtworkIds() {
    var ids = {};
    var links = document.querySelectorAll('a[href*="/artworks/"], [to*="/artworks/"]');
    for (var i = 0; i < links.length; i++) {
      var val = links[i].getAttribute('href') || links[i].getAttribute('to') || '';
      var m = val.match(/\/artworks\/(\d+)/);
      if (m && m[1]) ids[m[1]] = true;
    }
    return ids;
  }

  function cleanViaPixivApiIfNeeded(domFoundCount, domCleanedCount) {
    var pathMatch = (window.location.pathname || '').match(/\/users\/(\d+)\/bookmarks/i);
    if (!pathMatch || !pathMatch[1] || typeof window.fetch !== 'function') {
      if (window.OfoqBridge && typeof window.OfoqBridge.onAiScanStatus === 'function') {
        window.OfoqBridge.onAiScanStatus(domFoundCount, domCleanedCount);
      }
      return;
    }

    var uid = pathMatch[1];
    var rest = (window.location.search || '').indexOf('rest=hide') !== -1 ? 'hide' : 'show';
    var pageMatch = (window.location.search || '').match(/[?&]p=(\d+)/);
    var pageNum = pageMatch ? Math.max(1, Number(pageMatch[1])) : 1;
    var visibleIds = extractVisibleArtworkIds();
    var csrf = extractCsrfToken();

    function tryOffset(limit, cb) {
      var offset = (pageNum - 1) * limit;
      var apiUrl = '/ajax/user/' + uid + '/illusts/bookmarks?tag=&offset=' + offset + '&limit=' + limit + '&rest=' + rest + '&lang=en';
      fetch(apiUrl, { credentials: 'include' })
        .then(function(r) { return r.ok ? r.json() : null; })
        .then(function(json) {
          var works = json && json.body && Array.isArray(json.body.works) ? json.body.works : [];
          cb(works);
        })
        .catch(function() { cb([]); });
    }

    function filterDeadWorks(works) {
      var dead = [];
      for (var i = 0; i < works.length; i++) {
        var w = works[i];
        if (!w || !w.bookmarkData || !w.bookmarkData.id) continue;
        var wUrl = (w.url || '').toLowerCase();
        var wTitle = norm(w.title || '');
        var hasValidImg = wUrl.indexOf('i.pximg.net') !== -1 && !/limit_unknown|images\/limit_/.test(wUrl);
        if (hasValidImg) continue;
        var isDead =
          wTitle === '-----' ||
          /削除済み|非公開/.test(wTitle) ||
          /limit_unknown|images\/limit_|s\.pximg\.net/.test(wUrl) ||
          (w.isBookmarkable === false && !hasValidImg);
        if (isDead) {
          dead.push(w);
        }
      }
      return dead;
    }

    function overlapsVisible(works) {
      var visibleCount = Object.keys(visibleIds).length;
      if (visibleCount === 0) return works.length > 0;
      for (var i = 0; i < works.length; i++) {
        if (works[i] && works[i].id && visibleIds[String(works[i].id)]) return true;
      }
      return false;
    }

    function deleteDeadWorks(deadWorks) {
      if (!deadWorks.length || !csrf) {
        if (window.OfoqBridge && typeof window.OfoqBridge.onAiScanStatus === 'function') {
          window.OfoqBridge.onAiScanStatus(Math.max(domFoundCount, deadWorks.length), domCleanedCount);
        }
        if (domFoundCount === 0 && deadWorks.length === 0) {
          scheduleAutoPageNavigationIfEnabled();
        }
        return;
      }
      var idx = 0;
      var apiCleaned = 0;
      function nextDel() {
        if (!window.__ofoqAiAutoEnabled || idx >= deadWorks.length) {
          notifyTimer('idle', 0, 0);
          if (window.OfoqBridge && typeof window.OfoqBridge.onAiScanStatus === 'function') {
            window.OfoqBridge.onAiScanStatus(Math.max(domFoundCount, deadWorks.length), domCleanedCount + apiCleaned);
          }
          if (window.__ofoqAiAutoEnabled) {
            scheduleAutoPageNavigationIfEnabled();
          }
          return;
        }
        var work = deadWorks[idx++];
        fetch('/ajax/illusts/bookmarks/delete', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'accept': 'application/json',
            'content-type': 'application/x-www-form-urlencoded; charset=utf-8',
            'x-csrf-token': csrf
          },
          body: 'bookmark_id=' + encodeURIComponent(String(work.bookmarkData.id))
        })
          .then(function(r) {
            if (r && r.ok) {
              apiCleaned++;
              if (domCleanedCount === 0 && window.OfoqBridge && typeof window.OfoqBridge.onAiDeletedCleaned === 'function') {
                window.OfoqBridge.onAiDeletedCleaned(1, '削除済み (' + work.id + ')');
              }
            }
          })
          .catch(function() {})
          .finally(function() {
            var d = getDeleteDelayMs();
            notifyTimer('deleting', d, d);
            window.__ofoqAiTimer = setTimeout(nextDel, d);
          });
      }
      nextDel();
    }

    tryOffset(48, function(works48) {
      if (overlapsVisible(works48) || pageNum === 1) {
        deleteDeadWorks(filterDeadWorks(works48));
      } else {
        tryOffset(24, function(works24) {
          deleteDeadWorks(filterDeadWorks(works24));
        });
      }
    });
  }

  function findBottomPaginationControl(dir, targetPage) {
    var candidates = document.querySelectorAll(
      'a[rel="prev"], a[rel="next"], nav a, [class*="pagination"] a, [class*="Pagination"] a, a[href*="p="], nav button'
    );
    var matched = [];
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (!el || !el.getBoundingClientRect) continue;
      var rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;

      var rel = (el.getAttribute('rel') || '').toLowerCase();
      var href = el.getAttribute('href') || '';
      var label = norm(
        (el.getAttribute('aria-label') || '') +
        ' ' +
        (el.getAttribute('title') || '') +
        ' ' +
        (el.textContent || '')
      ).toLowerCase();

      var isMatch = false;
      if (rel === dir) {
        isMatch = true;
      } else if (href) {
        var pm = href.match(/[?&]p=(\d+)/);
        if (pm && Number(pm[1]) === targetPage) {
          isMatch = true;
        }
      }
      if (!isMatch && el.closest && el.closest('nav')) {
        if (dir === 'next' && (/next|التالي|次へ|›|>/.test(label))) {
          isMatch = true;
        }
        if (dir === 'prev' && (/prev|السابق|前へ|‹|</.test(label))) {
          isMatch = true;
        }
      }

      if (isMatch) {
        matched.push({
          el: el,
          absTop: rect.top + (window.scrollY || window.pageYOffset || 0)
        });
      }
    }
    if (!matched.length) return null;
    matched.sort(function(a, b) {
      return b.absTop - a.absTop;
    });
    return matched[0].el;
  }

  function scheduleAutoPageNavigationIfEnabled() {
    var dir = window.__ofoqAiPageDirection;
    if (!window.__ofoqAiAutoEnabled || (dir !== 'next' && dir !== 'prev')) {
      return;
    }
    if (window.__ofoqAiPageTimer) {
      return;
    }
    var href = window.location.href || '';
    if (!/\/(bookmarks|tags|discovery|illustration|manga)/i.test(href) && href.indexOf('p=') === -1) {
      return;
    }
    var pageMatch = (window.location.search || '').match(/[?&]p=(\d+)/);
    var currentPage = pageMatch ? Math.max(1, Number(pageMatch[1])) : 1;
    var targetPage = dir === 'prev' ? currentPage - 1 : currentPage + 1;
    if (targetPage < 1) {
      return;
    }

    var bottomBtn = findBottomPaginationControl(dir, targetPage);
    var targetUrl = bottomBtn && bottomBtn.href ? bottomBtn.href : '';
    if (!targetUrl) {
      var relSelector = dir === 'prev' ? 'a[rel="prev"]' : 'a[rel="next"]';
      var relLink = document.querySelector(relSelector);
      if (relLink && relLink.href) {
        targetUrl = relLink.href;
      }
    }
    if (!targetUrl) {
      var navLinks = document.querySelectorAll('nav a[href*="p="], a[href*="?p="], a[href*="&p="]');
      for (var i = 0; i < navLinks.length; i++) {
        var linkHref = navLinks[i].href || '';
        var lm = linkHref.match(/[?&]p=(\d+)/);
        if (lm && Number(lm[1]) === targetPage) {
          targetUrl = linkHref;
          break;
        }
      }
    }
    if (!targetUrl) {
      try {
        var u = new URL(href);
        u.searchParams.set('p', String(targetPage));
        targetUrl = u.toString();
      } catch (e) {
        targetUrl = '';
      }
    }
    if (!targetUrl || targetUrl === href) {
      return;
    }

    try {
      var maxBottom = Math.max(
        0,
        (document.documentElement ? document.documentElement.scrollHeight : document.body.scrollHeight) -
          (window.innerHeight || 640)
      );
      window.scrollTo({ top: maxBottom, behavior: 'smooth' });
      if (bottomBtn) {
        bottomBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
        bottomBtn.style.outline = '3px solid #0096FA';
        bottomBtn.style.boxShadow = '0 0 0 4px rgba(0, 150, 250, 0.35)';
        bottomBtn.style.borderRadius = '999px';
        bottomBtn.style.transform = 'scale(1.12)';
        bottomBtn.style.transition = 'transform 0.2s ease';
      }
    } catch (e) {}

    var pageDelay = getPageDelayMs();
    notifyTimer('paginating', pageDelay, pageDelay);
    window.__ofoqAiPageTimer = setTimeout(function() {
      window.__ofoqAiPageTimer = null;
      if (!window.__ofoqAiAutoEnabled || window.__ofoqAiPageDirection !== dir) {
        notifyTimer('idle', 0, 0);
        return;
      }
      var beforeHref = window.location.href || '';
      window.__ofoqAiPrevHref = beforeHref;
      window.__ofoqAiPrevSig = captureDomWorkSignature();
      window.__ofoqAiAwaitingPageLoad = true;
      window.__ofoqAiPageNavAt = Date.now();
      window.__ofoqAiDomReadyAt = 0;
      window.__ofoqAiScannedHref = '';
      notifyTimer('loading_page', 1500, 1500);

      if (bottomBtn && document.body.contains(bottomBtn)) {
        try {
          humanMoveAndTap(bottomBtn, function() {
            hideHumanCursor();
          });
        } catch (e) {}
      }
      setTimeout(function() {
        if (!window.__ofoqAiAutoEnabled || window.__ofoqAiPageDirection !== dir) {
          window.__ofoqAiAwaitingPageLoad = false;
          notifyTimer('idle', 0, 0);
          return;
        }
        if ((window.location.href || '') === beforeHref) {
          if (window.OfoqBridge && typeof window.OfoqBridge.onAiAutoNavigate === 'function') {
            window.OfoqBridge.onAiAutoNavigate(targetUrl, dir);
          } else {
            window.location.href = targetUrl;
          }
        } else {
          // SPA navigation updated URL inside WebView: wait until new page finishes loading before scanning/deleting
          ensurePageLoadedBeforeCleaning(startCleaningCycle);
        }
      }, 650);
    }, pageDelay);
  }

  function getPageLoadSettleMs() {
    var d = getDeleteDelayMs();
    if (d >= 2600) return 3500;
    if (d <= 1100) return 1500;
    return 2500;
  }

  function getPageLoadMaxWaitMs() {
    var d = getDeleteDelayMs();
    if (d >= 2600) return 12000;
    if (d <= 1100) return 6000;
    return 9000;
  }

  function getHumanSearchStepMs() {
    var d = getDeleteDelayMs();
    if (d >= 2600) return 950;
    if (d <= 1100) return 450;
    return 700;
  }

  function getPreDeleteApproachMs() {
    var d = getDeleteDelayMs();
    if (d >= 2600) return 2200;
    if (d <= 1100) return 950;
    return 1550;
  }

  function captureDomWorkSignature() {
    var ids = [];
    var links = document.querySelectorAll('a[href*="/artworks/"], [to*="/artworks/"]');
    for (var i = 0; i < links.length && ids.length < 10; i++) {
      var val = links[i].getAttribute('href') || links[i].getAttribute('to') || '';
      var m = val.match(/\/artworks\/(\d+)/);
      if (m && m[1]) ids.push(m[1]);
    }
    var count = document.querySelectorAll('section ul > li, ul > li').length;
    return ids.join(',') + '#' + count;
  }

  function hasActiveLoadingIndicators() {
    if (document.readyState !== 'complete') return true;
    if (window.__ofoqNativePageLoading === true) return true;
    var loaders = document.querySelectorAll('main [role="progressbar"], section [role="progressbar"], [aria-busy="true"]');
    for (var i = 0; i < loaders.length; i++) {
      var r = loaders[i].getBoundingClientRect ? loaders[i].getBoundingClientRect() : { width: 0, height: 0 };
      if (r.width > 0 && r.height > 0) return true;
    }
    return false;
  }

  function countPendingViewportImages() {
    var imgs = document.querySelectorAll('section img, main img, ul > li img');
    var pending = 0;
    var checked = 0;
    for (var i = 0; i < imgs.length && checked < 24; i++) {
      var img = imgs[i];
      var src = img.currentSrc || img.getAttribute('src') || '';
      if (!src) continue;
      checked++;
      if (!img.complete) pending++;
    }
    return pending;
  }

  function ensurePageLoadedBeforeCleaning(onReady) {
    if (!window.__ofoqAiAutoEnabled) {
      window.__ofoqAiRunning = false;
      window.__ofoqAiAwaitingPageLoad = false;
      notifyTimer('idle', 0, 0);
      return;
    }

    var settleMs = getPageLoadSettleMs();
    var maxWaitMs = getPageLoadMaxWaitMs();
    var navAt = Number(window.__ofoqAiPageNavAt) || Date.now();

    function checkLoadState() {
      if (!window.__ofoqAiAutoEnabled) {
        window.__ofoqAiRunning = false;
        window.__ofoqAiAwaitingPageLoad = false;
        notifyTimer('idle', 0, 0);
        return;
      }

      var now = Date.now();
      var elapsedNav = Math.max(0, now - navAt);
      var awaitingNav = window.__ofoqAiAwaitingPageLoad === true;
      var curHref = window.location.href || '';
      var hrefChanged = !awaitingNav || curHref !== (window.__ofoqAiPrevHref || '');
      var sigChanged = true;
      if (awaitingNav && window.__ofoqAiPrevSig && elapsedNav < Math.round(maxWaitMs * 0.7)) {
        var curSig = captureDomWorkSignature();
        if (curSig && curSig === window.__ofoqAiPrevSig) {
          sigChanged = false;
        }
      }

      var pendingImgs = countPendingViewportImages();
      var stillFetching =
        hasActiveLoadingIndicators() ||
        (!hrefChanged && elapsedNav < maxWaitMs) ||
        !sigChanged ||
        (pendingImgs > 0 && elapsedNav < maxWaitMs);

      if (stillFetching) {
        window.__ofoqAiRunning = true;
        window.__ofoqAiDomReadyAt = 0;
        notifyTimer('loading_page', Math.max(400, maxWaitMs - elapsedNav), maxWaitMs);
        window.__ofoqAiTimer = setTimeout(checkLoadState, 180);
        return;
      }

      if (!window.__ofoqAiDomReadyAt) {
        window.__ofoqAiDomReadyAt = now;
      }

      var settledFor = now - window.__ofoqAiDomReadyAt;
      if (settledFor < settleMs) {
        window.__ofoqAiRunning = true;
        notifyTimer('loading_page', Math.max(0, settleMs - settledFor), settleMs);
        window.__ofoqAiTimer = setTimeout(checkLoadState, 150);
        return;
      }

      window.__ofoqAiAwaitingPageLoad = false;
      window.__ofoqAiRunning = false;
      onReady();
    }

    checkLoadState();
  }

  function slowScrollToCard(card, durationMs, doneCb) {
    if (!card || !card.getBoundingClientRect) {
      doneCb();
      return;
    }
    var startY = window.scrollY || window.pageYOffset || 0;
    var rect = card.getBoundingClientRect();
    var viewH = window.innerHeight || 640;
    var maxScroll = Math.max(
      0,
      (document.documentElement ? document.documentElement.scrollHeight : document.body.scrollHeight) - viewH
    );
    var targetY = Math.min(maxScroll, Math.max(0, Math.round(startY + rect.top - viewH * 0.35)));
    var steps = 5;
    var stepDelay = Math.max(150, Math.floor(durationMs / steps));
    var stepIdx = 0;

    function tickScroll() {
      if (!window.__ofoqAiAutoEnabled) return;
      if (stepIdx >= steps) {
        doneCb();
        return;
      }
      var p = (++stepIdx) / steps;
      var eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      var nextY = Math.round(startY + (targetY - startY) * eased);
      try {
        window.scrollTo({ top: nextY, behavior: 'smooth' });
      } catch (e) {}
      window.__ofoqAiTimer = setTimeout(tickScroll, stepDelay);
    }

    tickScroll();
  }

  function ensureHumanCursor() {
    var cur = document.getElementById('__ofoq_human_cursor');
    if (cur) return cur;
    cur = document.createElement('div');
    cur.id = '__ofoq_human_cursor';
    cur.style.cssText =
      'position:fixed;left:0;top:0;width:22px;height:22px;margin-left:-11px;margin-top:-11px;' +
      'border-radius:999px;background:rgba(56,189,248,0.88);border:2px solid #0B0F19;' +
      'box-shadow:0 0 0 6px rgba(56,189,248,0.28);pointer-events:none;z-index:2147483647;' +
      'transition:transform 0.08s ease,opacity 0.16s ease;opacity:0;';
    (document.body || document.documentElement).appendChild(cur);
    return cur;
  }

  function hideHumanCursor() {
    var cur = document.getElementById('__ofoq_human_cursor');
    if (cur) cur.style.opacity = '0';
  }

  function dispatchRealTap(el) {
    var rect = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: 0, top: 0, width: 24, height: 24 };
    var cx = Math.round(rect.left + rect.width / 2);
    var cy = Math.round(rect.top + rect.height / 2);
    var opts = { bubbles: true, cancelable: true, clientX: cx, clientY: cy, button: 0, buttons: 1 };
    try {
      if (typeof window.PointerEvent === 'function') {
        el.dispatchEvent(new PointerEvent('pointerover', opts));
        el.dispatchEvent(new PointerEvent('pointermove', opts));
        el.dispatchEvent(new PointerEvent('pointerdown', opts));
      }
      el.dispatchEvent(new MouseEvent('mouseover', opts));
      el.dispatchEvent(new MouseEvent('mousedown', opts));
      if (typeof el.focus === 'function') el.focus();
      if (typeof window.PointerEvent === 'function') {
        el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, clientX: cx, clientY: cy, button: 0, buttons: 0 }));
      }
      el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, clientX: cx, clientY: cy, button: 0, buttons: 0 }));
    } catch (e) {}
    if (typeof el.click === 'function') {
      el.click();
    } else {
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: cx, clientY: cy, button: 0, buttons: 0 }));
    }
  }

  function humanMoveAndTap(el, doneCb) {
    if (!el || !el.getBoundingClientRect) {
      if (typeof doneCb === 'function') doneCb();
      return;
    }
    var cur = ensureHumanCursor();
    var rect = el.getBoundingClientRect();
    var tx = Math.round(rect.left + rect.width / 2);
    var ty = Math.round(rect.top + rect.height / 2);
    var sx = typeof window.__ofoqCursorX === 'number' ? window.__ofoqCursorX : Math.round((window.innerWidth || 360) * 0.5);
    var sy = typeof window.__ofoqCursorY === 'number' ? window.__ofoqCursorY : Math.round((window.innerHeight || 640) * 0.78);
    var dx = tx - sx;
    var dy = ty - sy;
    var dist = Math.sqrt(dx * dx + dy * dy) || 1;
    var arc = Math.min(34, Math.max(8, dist * 0.12));
    var cpx = (sx + tx) / 2 + (-dy / dist) * arc;
    var cpy = (sy + ty) / 2 + (dx / dist) * arc;
    var steps = 8;
    var step = 0;
    cur.style.opacity = '1';

    function tickMove() {
      if (!window.__ofoqAiAutoEnabled) {
        hideHumanCursor();
        return;
      }
      step++;
      var p = step / steps;
      var eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      var inv = 1 - eased;
      var x = Math.round(inv * inv * sx + 2 * inv * eased * cpx + eased * eased * tx);
      var y = Math.round(inv * inv * sy + 2 * inv * eased * cpy + eased * eased * ty);
      window.__ofoqCursorX = x;
      window.__ofoqCursorY = y;
      cur.style.left = x + 'px';
      cur.style.top = y + 'px';
      if (step < steps) {
        setTimeout(tickMove, 24);
      } else {
        cur.style.transform = 'scale(0.75)';
        cur.style.background = 'rgba(16,185,129,0.95)';
        cur.style.boxShadow = '0 0 0 12px rgba(16,185,129,0.28)';
        setTimeout(function() {
          dispatchRealTap(el);
          cur.style.transform = 'scale(1)';
          cur.style.background = 'rgba(56,189,248,0.88)';
          cur.style.boxShadow = '0 0 0 6px rgba(56,189,248,0.28)';
          if (typeof doneCb === 'function') doneCb();
        }, 120);
      }
    }
    tickMove();
  }

  function runDeleteQueue(queue) {
    window.__ofoqAiRunning = true;
    window.__ofoqAiScannedHref = window.location.href || '';
    var idx = 0;
    var domCleaned = 0;

    if (window.OfoqBridge && typeof window.OfoqBridge.onAiScanStatus === 'function') {
      window.OfoqBridge.onAiScanStatus(queue.length, 0);
    }

    function processNext() {
      if (!window.__ofoqAiAutoEnabled || idx >= queue.length) {
        window.__ofoqAiRunning = false;
        hideHumanCursor();
        if (window.__ofoqAiAutoEnabled) {
          cleanViaPixivApiIfNeeded(queue.length, domCleaned);
        }
        return;
      }
      var entry = queue[idx++];
      if (!entry || !entry.button || !document.body.contains(entry.button)) {
        window.__ofoqAiTimer = setTimeout(processNext, 350);
        return;
      }

      var approachMs = getPreDeleteApproachMs();
      var deleteDelay = getDeleteDelayMs();
      notifyTimer('deleting', approachMs + deleteDelay, approachMs + deleteDelay);

      slowScrollToCard(entry.card, approachMs, function() {
        if (!window.__ofoqAiAutoEnabled) return;
        if (entry.card.dataset) entry.card.dataset.ofoqAiDone = '1';

        try {
          entry.card.style.outline = '2px solid #10B981';
          entry.card.style.opacity = '0.52';
          entry.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch (e) {}

        notifyTimer('deleting', deleteDelay, deleteDelay);
        window.__ofoqAiTimer = setTimeout(function() {
          if (!window.__ofoqAiAutoEnabled) return;
          humanMoveAndTap(entry.button, function() {
            if (entry.button.dataset) entry.button.dataset.ofoqAiClicked = '1';
            domCleaned++;
            // Deterministic verification: retry direct click once if button still reports pressed
            setTimeout(function() {
              if (window.__ofoqAiAutoEnabled && entry.button && document.body.contains(entry.button) && entry.button.getAttribute('aria-pressed') === 'true') {
                try { dispatchRealTap(entry.button); } catch (e) {}
              }
            }, 220);
            if (window.OfoqBridge && typeof window.OfoqBridge.onAiDeletedCleaned === 'function') {
              window.OfoqBridge.onAiDeletedCleaned(1, entry.label || '削除済み');
            }
            window.__ofoqAiTimer = setTimeout(processNext, Math.max(450, Math.round(deleteDelay * 0.45)));
          });
        }, Math.max(200, deleteDelay - 260));
      });
    }

    processNext();
  }

  function startCleaningCycle() {
    if (!window.__ofoqAiAutoEnabled) {
      window.__ofoqAiRunning = false;
      notifyTimer('idle', 0, 0);
      return;
    }

    var currentHref = window.location.href || '';
    if (window.__ofoqAiBrowsedHref === currentHref) {
      var remainingQueue = collectDeletedCards();
      if (remainingQueue.length > 0) {
        runDeleteQueue(remainingQueue);
        return;
      }
      if (window.__ofoqAiScannedHref === currentHref) {
        cleanViaPixivApiIfNeeded(0, 0);
        return;
      }
    }

    window.__ofoqAiRunning = true;
    var scanSteps = [0.10, 0.22, 0.35, 0.48, 0.62, 0.76, 0.90, 1.0];
    var stepDelay = getHumanSearchStepMs();
    var totalScanMs = scanSteps.length * stepDelay;
    var scanIdx = 0;

    function performHumanSearchStep() {
      if (!window.__ofoqAiAutoEnabled) {
        window.__ofoqAiRunning = false;
        notifyTimer('idle', 0, 0);
        return;
      }
      if (scanIdx >= 4) {
        var foundAfterBrowse = collectDeletedCards();
        if (foundAfterBrowse.length > 0) {
          window.__ofoqAiBrowsedHref = currentHref;
          runDeleteQueue(foundAfterBrowse);
          return;
        }
      }
      if (scanIdx >= scanSteps.length) {
        window.__ofoqAiBrowsedHref = currentHref;
        window.__ofoqAiScannedHref = currentHref;
        window.__ofoqAiRunning = false;
        notifyTimer('idle', 0, 0);
        var finalQueue = collectDeletedCards();
        if (finalQueue.length > 0) {
          runDeleteQueue(finalQueue);
          return;
        }
        cleanViaPixivApiIfNeeded(0, 0);
        return;
      }
      var ratio = scanSteps[scanIdx++];
      var maxScroll = Math.max(
        0,
        (document.documentElement ? document.documentElement.scrollHeight : document.body.scrollHeight) -
          (window.innerHeight || 640)
      );
      try {
        window.scrollTo({ top: Math.round(maxScroll * ratio), behavior: 'smooth' });
      } catch (e) {}
      var remaining = Math.max(0, totalScanMs - scanIdx * stepDelay);
      notifyTimer('searching', remaining, totalScanMs);
      window.__ofoqAiTimer = setTimeout(performHumanSearchStep, stepDelay);
    }

    notifyTimer('searching', totalScanMs, totalScanMs);
    performHumanSearchStep();
  }

  ensurePageLoadedBeforeCleaning(startCleaningCycle);
})();`;
