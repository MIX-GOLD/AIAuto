import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addNewTab,
  assignTabToGroup,
  buildTabSwitcherItems,
  closeTab,
  createDefaultWorkspace,
  createTabGroup,
  deleteTabGroup,
  deriveTabTitle,
  findExistingTabByHost,
  getFaviconUrlForTab,
  getTabMonogram,
  isBareImgbbRootUrl,
  isImgbbHostUrl,
  isImgbbUserSubdomainUrl,
  isPixivHostUrl,
  renameTabGroup,
  resolveOpenOrSwitchImgbbTabAction,
  resolveSwitchBackToPixivTabAction,
  resolveTargetUrlForExistingImgbbTab,
  restoreClosedTab,
  sanitizeTabsWorkspace,
  switchActiveTab,
  toggleGroupCollapsed,
  updateTabNavigation,
} from './browserTabs';

test('createDefaultWorkspace initializes 1 active tab and empty groups', () => {
  const ws = createDefaultWorkspace('web');
  assert.equal(ws.tabs.length, 1);
  assert.equal(ws.groups.length, 0);
  assert.equal(ws.activeTabId, ws.tabs[0].id);
  assert.equal(ws.tabs[0].kind, 'google');
});

test('addNewTab creates and activates additional tabs', () => {
  let ws = createDefaultWorkspace('web');
  const firstId = ws.activeTabId;
  ws = addNewTab(ws, 'web', {
    queryInput: 'https://www.pixiv.net/',
    kind: 'website',
    url: 'https://www.pixiv.net/',
  });
  assert.equal(ws.tabs.length, 2);
  assert.notEqual(ws.activeTabId, firstId);
  assert.equal(ws.tabs[1].title, 'pixiv.net');

  ws = addNewTab(ws, 'images');
  assert.equal(ws.tabs.length, 3);
  assert.equal(ws.tabs[2].mode, 'images');
});

test('closeTab selects neighbor and replaces last remaining tab cleanly', () => {
  let ws = createDefaultWorkspace('web');
  const t1 = ws.tabs[0].id;
  ws = addNewTab(ws, 'web');
  const t2 = ws.activeTabId;
  ws = addNewTab(ws, 'web');
  const t3 = ws.activeTabId;

  // Close active last tab -> falls back to t2
  ws = closeTab(ws, t3, 'web');
  assert.equal(ws.tabs.length, 2);
  assert.equal(ws.activeTabId, t2);

  // Close t2 -> falls back to t1
  ws = closeTab(ws, t2, 'web');
  assert.equal(ws.tabs.length, 1);
  assert.equal(ws.activeTabId, t1);

  // Close last remaining tab -> creates fresh fallback tab
  ws = closeTab(ws, t1, 'web');
  assert.equal(ws.tabs.length, 1);
  assert.notEqual(ws.tabs[0].id, t1);
});

test('createTabGroup and assignTabToGroup group tabs and support ungrouping', () => {
  let ws = createDefaultWorkspace('web');
  const t1 = ws.tabs[0].id;
  ws = addNewTab(ws, 'web', {
    queryInput: 'https://www.pixiv.net/',
    kind: 'website',
    url: 'https://www.pixiv.net/',
  });
  const t2 = ws.activeTabId;
  ws = addNewTab(ws, 'images');
  const t3 = ws.activeTabId;

  const created = createTabGroup(ws, 'رسومات Pixiv', 'blue', t2);
  ws = created.workspace;
  const groupId = created.group.id;

  assert.equal(ws.groups.length, 1);
  assert.equal(ws.groups[0].name, 'رسومات Pixiv');
  assert.equal(ws.tabs.find((t) => t.id === t2)?.groupId, groupId);

  // Assign t3 into the same group -> clusters next to t2
  ws = assignTabToGroup(ws, t3, groupId);
  const groupedIndices = ws.tabs
    .map((t, idx) => (t.groupId === groupId ? idx : -1))
    .filter((i) => i >= 0);
  assert.equal(groupedIndices.length, 2);
  assert.equal(groupedIndices[1] - groupedIndices[0], 1);

  // Remove t2 from group
  ws = assignTabToGroup(ws, t2, null);
  assert.equal(ws.tabs.find((t) => t.id === t2)?.groupId, null);
  assert.equal(ws.tabs.find((t) => t.id === t3)?.groupId, groupId);

  // Collapse, rename, switch back into collapsed group expands it
  ws = toggleGroupCollapsed(ws, groupId);
  assert.equal(ws.groups[0].collapsed, true);
  ws = switchActiveTab(ws, t1);
  assert.equal(ws.activeTabId, t1);
  ws = switchActiveTab(ws, t3);
  assert.equal(ws.groups[0].collapsed, false);

  ws = renameTabGroup(ws, groupId, 'أعمالي', 'emerald');
  assert.equal(ws.groups[0].name, 'أعمالي');
  assert.equal(ws.groups[0].color, 'emerald');

  // Delete group ungroups remaining tabs without deleting tabs
  ws = deleteTabGroup(ws, groupId);
  assert.equal(ws.groups.length, 0);
  assert.equal(ws.tabs.length, 3);
  assert.equal(ws.tabs.every((t) => t.groupId === null), true);
});

test('updateTabNavigation updates tab URL, kind, and derived title', () => {
  let ws = createDefaultWorkspace('web');
  const id = ws.activeTabId;
  ws = updateTabNavigation(ws, id, {
    kind: 'website',
    url: 'https://www.pixiv.net/en/artworks/12345',
    queryInput: 'https://www.pixiv.net/en/artworks/12345',
  });
  assert.equal(ws.tabs[0].title, 'pixiv.net');
  assert.equal(
    deriveTabTitle({
      kind: 'website',
      url: 'https://example.com',
      mode: 'web',
      pageTitle: 'معرض فني',
    }),
    'معرض فني',
  );
});

test('sanitizeTabsWorkspace drops broken references and preserves valid state', () => {
  const sanitized = sanitizeTabsWorkspace(
    {
      groups: [
        { id: 'g1', name: 'مفضل', color: 'rose', collapsed: false },
        { id: '', name: 'bad' },
      ],
      tabs: [
        {
          id: 't1',
          title: 'Pixiv',
          queryInput: 'https://www.pixiv.net/',
          mode: 'web',
          kind: 'website',
          url: 'https://www.pixiv.net/',
          groupId: 'g1',
        },
        {
          id: 't2',
          queryInput: 'anime',
          mode: 'images',
          kind: 'google',
          groupId: 'missing-group',
        },
      ],
      activeTabId: 'non-existent',
    },
    'web',
  );

  assert.equal(sanitized.groups.length, 1);
  assert.equal(sanitized.tabs.length, 2);
  assert.equal(sanitized.tabs[0].groupId, 'g1');
  assert.equal(sanitized.tabs[1].groupId, null);
  assert.equal(sanitized.activeTabId, 't1');
});

test('getFaviconUrlForTab and getTabMonogram return valid favicon URLs and fallbacks', () => {
  assert.equal(
    getFaviconUrlForTab({ kind: 'website', url: 'https://www.pixiv.net/artworks/1' }),
    'https://www.google.com/s2/favicons?domain=pixiv.net&sz=64',
  );
  assert.equal(
    getFaviconUrlForTab({ kind: 'google', url: 'https://www.google.com/webhp?igu=1' }),
    'https://www.google.com/s2/favicons?domain=google.com&sz=64',
  );
  assert.equal(
    getTabMonogram({ kind: 'website', url: 'https://github.com/user/repo', title: 'GitHub' }),
    'G',
  );
  assert.equal(
    getTabMonogram({ kind: 'google', url: 'https://www.google.com', title: 'تبويب جديد' }),
    'G',
  );
});

test('buildTabSwitcherItems builds single and group cards with search and mode filters', () => {
  let ws = createDefaultWorkspace('web');
  const tGoogle = ws.tabs[0].id;
  ws = addNewTab(ws, 'web', {
    kind: 'website',
    url: 'https://www.pixiv.net/',
    title: 'Pixiv',
  });
  const tPixiv = ws.activeTabId;
  ws = addNewTab(ws, 'web', {
    kind: 'website',
    url: 'https://imgbb.com/',
    title: 'ImgBB',
  });
  const tImgbb = ws.activeTabId;

  const created = createTabGroup(ws, 'أعمالي', 'amber', tPixiv);
  ws = created.workspace;
  ws = assignTabToGroup(ws, tImgbb, created.group.id);

  const allItems = buildTabSwitcherItems(ws, '', 'all');
  assert.equal(allItems.length, 2);
  assert.equal(allItems[0].type, 'single');
  assert.equal(allItems[0].tab.id, tGoogle);
  assert.equal(allItems[1].type, 'group');
  assert.equal(allItems[1].tabs.length, 2);

  const groupsOnly = buildTabSwitcherItems(ws, '', 'groups');
  assert.equal(groupsOnly.length, 1);
  assert.equal(groupsOnly[0].type, 'group');

  const searchPixiv = buildTabSwitcherItems(ws, 'pixiv', 'all');
  assert.equal(searchPixiv.length, 1);
  assert.equal(searchPixiv[0].type, 'group');
  assert.equal(searchPixiv[0].tabs.length, 1);
  assert.equal(searchPixiv[0].tabs[0].id, tPixiv);
});

test('restoreClosedTab restores tab with group intact or null if group was removed', () => {
  let ws = createDefaultWorkspace('web');
  ws = addNewTab(ws, 'web', {
    kind: 'website',
    url: 'https://github.com/',
    title: 'GitHub',
  });
  const closedSnapshot = { ...ws.tabs[1] };
  ws = closeTab(ws, closedSnapshot.id, 'web');
  assert.equal(ws.tabs.length, 1);

  ws = restoreClosedTab(ws, closedSnapshot, 1);
  assert.equal(ws.tabs.length, 2);
  assert.equal(ws.activeTabId, closedSnapshot.id);
  assert.equal(ws.tabs[1].url, 'https://github.com/');
});

test('addNewTab and sanitizeTabsWorkspace preserve incognito state', () => {
  let ws = createDefaultWorkspace('web');
  ws = addNewTab(ws, 'web', {
    kind: 'website',
    url: 'https://www.pixiv.net/',
    title: 'Pixiv خاص',
    incognito: true,
  });
  assert.equal(ws.tabs[1].incognito, true);

  const sanitized = sanitizeTabsWorkspace(ws, 'web');
  assert.equal(sanitized.tabs[0].incognito, false);
  assert.equal(sanitized.tabs[1].incognito, true);
});

test('host matchers accurately identify ImgBB, user subdomains, bare root, and Pixiv URLs', () => {
  assert.equal(isImgbbHostUrl('https://imgbb.com/'), true);
  assert.equal(isImgbbHostUrl('https://s-e-x-nsfw.imgbb.com/'), true);
  assert.equal(isImgbbHostUrl('https://www.pixiv.net/'), false);
  assert.equal(isImgbbUserSubdomainUrl('https://s-e-x-nsfw.imgbb.com/'), true);
  assert.equal(isImgbbUserSubdomainUrl('https://www.imgbb.com/'), false);
  assert.equal(isImgbbUserSubdomainUrl('https://imgbb.com/'), false);
  assert.equal(isBareImgbbRootUrl('https://imgbb.com/'), true);
  assert.equal(isBareImgbbRootUrl('https://imgbb.com/album/abc'), false);
  assert.equal(isBareImgbbRootUrl('https://s-e-x-nsfw.imgbb.com/'), false);
  assert.equal(isPixivHostUrl('https://www.pixiv.net/en/artworks/123'), true);
  assert.equal(isPixivHostUrl('https://s-e-x-nsfw.imgbb.com/'), false);
});

test('resolveOpenOrSwitchImgbbTabAction switches to existing ImgBB tab without overwriting Pixiv', () => {
  let ws = createDefaultWorkspace('web');
  const firstId = ws.tabs[0].id;
  ws = updateTabNavigation(ws, firstId, {
    kind: 'website',
    url: 'https://s-e-x-nsfw.imgbb.com/',
    title: 'ImgBB Profile',
  });
  ws = addNewTab(ws, 'web', {
    kind: 'website',
    url: 'https://www.pixiv.net/en/users/1/bookmarks/artworks?p=2',
    title: 'Pixiv',
  });
  const pixivId = ws.activeTabId;

  const action = resolveOpenOrSwitchImgbbTabAction(ws, 'https://imgbb.com/');
  assert.equal(action.action, 'switch');
  if (action.action === 'switch') {
    assert.equal(action.tabId, firstId);
    assert.equal(action.expandGroupId, null);
    assert.equal(action.targetUrl, 'https://s-e-x-nsfw.imgbb.com/');
    assert.equal(action.shouldNavigate, false);
  }
  assert.equal(ws.tabs.find((t) => t.id === pixivId)?.url.includes('pixiv.net'), true);
});

test('resolveOpenOrSwitchImgbbTabAction finds ImgBB inside a collapsed group and expands it', () => {
  let ws = createDefaultWorkspace('web');
  const pixivId = ws.tabs[0].id;
  ws = updateTabNavigation(ws, pixivId, {
    kind: 'website',
    url: 'https://www.pixiv.net/',
    title: 'Pixiv',
  });
  ws = addNewTab(ws, 'web', {
    kind: 'website',
    url: 'https://imgbb.com/',
    title: 'ImgBB Home',
  });
  const imgbbRootId = ws.activeTabId;
  ws = addNewTab(ws, 'web', {
    kind: 'website',
    url: 'https://s-e-x-nsfw.imgbb.com/',
    title: 'ImgBB Profile',
  });
  const imgbbSubId = ws.activeTabId;

  const created = createTabGroup(ws, 'مجموعة الصور', 'blue', imgbbSubId);
  ws = created.workspace;
  ws = switchActiveTab(ws, pixivId);
  ws = toggleGroupCollapsed(ws, created.group.id);

  assert.notEqual(imgbbRootId, imgbbSubId);
  const found = findExistingTabByHost(ws, isImgbbHostUrl, {
    preferSubdomain: isImgbbUserSubdomainUrl,
  });
  assert.equal(found?.id, imgbbSubId);

  const action = resolveOpenOrSwitchImgbbTabAction(
    ws,
    'https://s-e-x-nsfw.imgbb.com/album/xyz',
  );
  assert.equal(action.action, 'switch');
  if (action.action === 'switch') {
    assert.equal(action.tabId, imgbbSubId);
    assert.equal(action.expandGroupId, created.group.id);
    assert.equal(action.targetUrl, 'https://s-e-x-nsfw.imgbb.com/album/xyz');
    assert.equal(action.shouldNavigate, true);
  }
});

test('resolveOpenOrSwitchImgbbTabAction opens a new tab only when no ImgBB tab exists', () => {
  let ws = createDefaultWorkspace('web');
  const pixivId = ws.tabs[0].id;
  ws = updateTabNavigation(ws, pixivId, {
    kind: 'website',
    url: 'https://www.pixiv.net/',
    title: 'Pixiv',
  });
  const action = resolveOpenOrSwitchImgbbTabAction(ws, 'https://imgbb.com/');
  assert.equal(action.action, 'create_new');
  assert.equal(action.groupId, null);
  assert.equal(action.targetUrl, 'https://imgbb.com/');

  assert.equal(
    resolveTargetUrlForExistingImgbbTab(
      'https://s-e-x-nsfw.imgbb.com/',
      'https://imgbb.com/',
    ),
    'https://s-e-x-nsfw.imgbb.com/',
  );
});

test('resolveSwitchBackToPixivTabAction returns to originating Pixiv tab instead of overwriting ImgBB', () => {
  let ws = createDefaultWorkspace('web');
  const pixivId = ws.tabs[0].id;
  ws = updateTabNavigation(ws, pixivId, {
    kind: 'website',
    url: 'https://www.pixiv.net/en/users/1/bookmarks/artworks?p=1',
    title: 'Pixiv',
  });
  ws = addNewTab(ws, 'web', {
    kind: 'website',
    url: 'https://s-e-x-nsfw.imgbb.com/',
    title: 'ImgBB',
  });
  const imgbbId = ws.activeTabId;

  const back = resolveSwitchBackToPixivTabAction(
    ws,
    pixivId,
    'https://www.pixiv.net/en/users/1/bookmarks/artworks?p=2',
  );
  assert.equal(back.action, 'switch');
  if (back.action === 'switch') {
    assert.equal(back.tabId, pixivId);
    assert.notEqual(back.tabId, imgbbId);
    assert.equal(back.shouldNavigate, true);
    assert.equal(
      back.targetUrl,
      'https://www.pixiv.net/en/users/1/bookmarks/artworks?p=2',
    );
  }
});


