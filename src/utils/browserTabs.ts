import type { GoogleMode } from '../types/gallery';
import { buildGoogleEmbedUrl } from './urlSafety';

export const TABS_STORAGE_KEY = 'ofoq_tabs_workspace_v1';
export const MAX_OPEN_TABS = 40;

export type TabGroupColor =
  | 'blue'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'indigo'
  | 'zinc';

export interface TabGroupColorMeta {
  id: TabGroupColor;
  label: string;
  dotClass: string;
  borderClass: string;
  activeBgClass: string;
  hex: string;
}

export const TAB_GROUP_COLORS: Record<TabGroupColor, TabGroupColorMeta> = {
  blue: {
    id: 'blue',
    label: 'أزرق',
    dotClass: 'bg-[#2563EB]',
    borderClass: 'border-[#2563EB]',
    activeBgClass: 'bg-blue-50/80 text-blue-950',
    hex: '#2563EB',
  },
  emerald: {
    id: 'emerald',
    label: 'أخضر',
    dotClass: 'bg-emerald-500',
    borderClass: 'border-emerald-500',
    activeBgClass: 'bg-emerald-50/80 text-emerald-950',
    hex: '#10B981',
  },
  amber: {
    id: 'amber',
    label: 'عنبر',
    dotClass: 'bg-amber-500',
    borderClass: 'border-amber-500',
    activeBgClass: 'bg-amber-50/80 text-amber-950',
    hex: '#F59E0B',
  },
  rose: {
    id: 'rose',
    label: 'وردي',
    dotClass: 'bg-rose-500',
    borderClass: 'border-rose-500',
    activeBgClass: 'bg-rose-50/80 text-rose-950',
    hex: '#F43F5E',
  },
  indigo: {
    id: 'indigo',
    label: 'نيلي',
    dotClass: 'bg-indigo-500',
    borderClass: 'border-indigo-500',
    activeBgClass: 'bg-indigo-50/80 text-indigo-950',
    hex: '#6366F1',
  },
  zinc: {
    id: 'zinc',
    label: 'رمادي',
    dotClass: 'bg-zinc-500',
    borderClass: 'border-zinc-500',
    activeBgClass: 'bg-zinc-100 text-zinc-900',
    hex: '#71717A',
  },
};

export interface BrowserTabGroup {
  id: string;
  name: string;
  color: TabGroupColor;
  collapsed: boolean;
  createdAt: number;
}

export interface BrowserTab {
  id: string;
  title: string;
  queryInput: string;
  mode: GoogleMode;
  kind: 'google' | 'website';
  url: string;
  groupId: string | null;
  incognito?: boolean;
  createdAt: number;
}

export interface BrowserTabsWorkspace {
  tabs: BrowserTab[];
  groups: BrowserTabGroup[];
  activeTabId: string;
}

let uidCounter = 1;
function createId(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter}`;
}

export function isValidGroupColor(value: unknown): value is TabGroupColor {
  return typeof value === 'string' && value in TAB_GROUP_COLORS;
}

export function deriveTabTitle(params: {
  queryInput?: string;
  kind: 'google' | 'website';
  url: string;
  mode: GoogleMode;
  pageTitle?: string;
}): string {
  const cleanPageTitle = params.pageTitle?.trim();
  if (cleanPageTitle) {
    return cleanPageTitle.slice(0, 42);
  }

  if (params.kind === 'website') {
    try {
      const host = new URL(params.url).hostname.replace(/^www\./i, '');
      if (host) return host;
    } catch {
      // fall through
    }
  }

  const trimmedQuery = params.queryInput?.trim();
  if (trimmedQuery) {
    return trimmedQuery.slice(0, 32);
  }

  return params.mode === 'images' ? 'صور جوجل' : 'تبويب جديد';
}

export function getTabHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return '';
  }
}

export function getFaviconUrlForTab(tab: Pick<BrowserTab, 'kind' | 'url'>): string | null {
  if (tab.kind === 'google') {
    return 'https://www.google.com/s2/favicons?domain=google.com&sz=64';
  }
  const host = getTabHostname(tab.url);
  if (!host) return null;
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
}

export function getTabMonogram(tab: Pick<BrowserTab, 'kind' | 'url' | 'title'>): string {
  if (tab.kind === 'google') return 'G';
  const host = getTabHostname(tab.url);
  if (host) return host.charAt(0).toUpperCase();
  const ch = tab.title.trim().charAt(0);
  return ch ? ch.toUpperCase() : 'W';
}

export function createDefaultTab(
  defaultMode: GoogleMode,
  groupId: string | null = null,
): BrowserTab {
  const url = buildGoogleEmbedUrl('', defaultMode);
  return {
    id: createId('tab'),
    title: defaultMode === 'images' ? 'صور جوجل' : 'تبويب جديد',
    queryInput: '',
    mode: defaultMode,
    kind: 'google',
    url,
    groupId,
    createdAt: Date.now(),
  };
}

export function createDefaultWorkspace(
  defaultMode: GoogleMode,
): BrowserTabsWorkspace {
  const firstTab = createDefaultTab(defaultMode, null);
  return {
    tabs: [firstTab],
    groups: [],
    activeTabId: firstTab.id,
  };
}

export function addNewTab(
  workspace: BrowserTabsWorkspace,
  defaultMode: GoogleMode,
  options?: {
    groupId?: string | null;
    queryInput?: string;
    mode?: GoogleMode;
    kind?: 'google' | 'website';
    url?: string;
    title?: string;
    incognito?: boolean;
  },
): BrowserTabsWorkspace {
  if (workspace.tabs.length >= MAX_OPEN_TABS) {
    return workspace;
  }

  const targetGroupId =
    options?.groupId &&
    workspace.groups.some((group) => group.id === options.groupId)
      ? options.groupId
      : null;

  const mode = options?.mode ?? defaultMode;
  const kind = options?.kind ?? 'google';
  const queryInput = options?.queryInput ?? '';
  const url = options?.url ?? buildGoogleEmbedUrl(queryInput, mode);
  const title =
    options?.title?.trim() ||
    deriveTabTitle({ queryInput, kind, url, mode });

  const newTab: BrowserTab = {
    id: createId('tab'),
    title,
    queryInput,
    mode,
    kind,
    url,
    groupId: targetGroupId,
    incognito: Boolean(options?.incognito),
    createdAt: Date.now(),
  };

  let nextTabs: BrowserTab[];
  if (targetGroupId) {
    let lastGroupIndex = -1;
    workspace.tabs.forEach((t, idx) => {
      if (t.groupId === targetGroupId) lastGroupIndex = idx;
    });
    if (lastGroupIndex >= 0) {
      nextTabs = [
        ...workspace.tabs.slice(0, lastGroupIndex + 1),
        newTab,
        ...workspace.tabs.slice(lastGroupIndex + 1),
      ];
    } else {
      nextTabs = [...workspace.tabs, newTab];
    }
  } else {
    nextTabs = [...workspace.tabs, newTab];
  }

  const nextGroups = targetGroupId
    ? workspace.groups.map((g) =>
        g.id === targetGroupId ? { ...g, collapsed: false } : g,
      )
    : workspace.groups;

  return {
    tabs: nextTabs,
    groups: nextGroups,
    activeTabId: newTab.id,
  };
}

export function closeTab(
  workspace: BrowserTabsWorkspace,
  tabId: string,
  defaultMode: GoogleMode,
): BrowserTabsWorkspace {
  const index = workspace.tabs.findIndex((t) => t.id === tabId);
  if (index === -1) return workspace;

  const remaining = workspace.tabs.filter((t) => t.id !== tabId);
  if (remaining.length === 0) {
    const fallback = createDefaultTab(defaultMode, null);
    return {
      tabs: [fallback],
      groups: workspace.groups,
      activeTabId: fallback.id,
    };
  }

  let nextActiveId = workspace.activeTabId;
  if (workspace.activeTabId === tabId) {
    const neighbor = remaining[Math.min(index, remaining.length - 1)];
    nextActiveId = neighbor.id;
  }

  return {
    ...workspace,
    tabs: remaining,
    activeTabId: nextActiveId,
  };
}

export function switchActiveTab(
  workspace: BrowserTabsWorkspace,
  tabId: string,
): BrowserTabsWorkspace {
  const target = workspace.tabs.find((t) => t.id === tabId);
  if (!target) return workspace;

  const nextGroups =
    target.groupId !== null
      ? workspace.groups.map((g) =>
          g.id === target.groupId && g.collapsed
            ? { ...g, collapsed: false }
            : g,
        )
      : workspace.groups;

  return {
    ...workspace,
    groups: nextGroups,
    activeTabId: tabId,
  };
}

export function updateTabNavigation(
  workspace: BrowserTabsWorkspace,
  tabId: string,
  patch: Partial<
    Pick<BrowserTab, 'title' | 'queryInput' | 'mode' | 'kind' | 'url'>
  >,
): BrowserTabsWorkspace {
  let changed = false;
  const nextTabs = workspace.tabs.map((tab) => {
    if (tab.id !== tabId) return tab;
    changed = true;
    const nextKind = patch.kind ?? tab.kind;
    const nextMode = patch.mode ?? tab.mode;
    const nextUrl = patch.url ?? tab.url;
    const nextQuery = patch.queryInput ?? tab.queryInput;
    const nextTitle =
      patch.title !== undefined
        ? patch.title
        : deriveTabTitle({
            queryInput: nextQuery,
            kind: nextKind,
            url: nextUrl,
            mode: nextMode,
          });
    return {
      ...tab,
      kind: nextKind,
      mode: nextMode,
      url: nextUrl,
      queryInput: nextQuery,
      title: nextTitle,
    };
  });

  if (!changed) return workspace;
  return {
    ...workspace,
    tabs: nextTabs,
  };
}

export function createTabGroup(
  workspace: BrowserTabsWorkspace,
  name: string,
  color: TabGroupColor = 'blue',
  assignTabId?: string | null,
): { workspace: BrowserTabsWorkspace; group: BrowserTabGroup } {
  const cleanName = name.trim().slice(0, 28) || 'مجموعة جديدة';
  const group: BrowserTabGroup = {
    id: createId('grp'),
    name: cleanName,
    color: isValidGroupColor(color) ? color : 'blue',
    collapsed: false,
    createdAt: Date.now(),
  };

  let nextWorkspace: BrowserTabsWorkspace = {
    ...workspace,
    groups: [...workspace.groups, group],
  };

  if (assignTabId) {
    nextWorkspace = assignTabToGroup(nextWorkspace, assignTabId, group.id);
  }

  return { workspace: nextWorkspace, group };
}

export function assignTabToGroup(
  workspace: BrowserTabsWorkspace,
  tabId: string,
  groupId: string | null,
): BrowserTabsWorkspace {
  const targetGroupExists =
    groupId === null || workspace.groups.some((g) => g.id === groupId);
  if (!targetGroupExists) return workspace;

  const targetTab = workspace.tabs.find((t) => t.id === tabId);
  if (!targetTab) return workspace;

  const updatedTab: BrowserTab = {
    ...targetTab,
    groupId,
  };

  const withoutTab = workspace.tabs.filter((t) => t.id !== tabId);
  let nextTabs: BrowserTab[];
  if (groupId) {
    let lastGroupIdx = -1;
    withoutTab.forEach((t, idx) => {
      if (t.groupId === groupId) lastGroupIdx = idx;
    });
    if (lastGroupIdx >= 0) {
      nextTabs = [
        ...withoutTab.slice(0, lastGroupIdx + 1),
        updatedTab,
        ...withoutTab.slice(lastGroupIdx + 1),
      ];
    } else {
      // Preserve relative position if this is the first tab in the group
      const origIndex = workspace.tabs.findIndex((t) => t.id === tabId);
      nextTabs = [
        ...withoutTab.slice(0, origIndex),
        updatedTab,
        ...withoutTab.slice(origIndex),
      ];
    }
  } else {
    const origIndex = workspace.tabs.findIndex((t) => t.id === tabId);
    nextTabs = [
      ...withoutTab.slice(0, origIndex),
      updatedTab,
      ...withoutTab.slice(origIndex),
    ];
  }

  const nextGroups = groupId
    ? workspace.groups.map((g) =>
        g.id === groupId && g.collapsed ? { ...g, collapsed: false } : g,
      )
    : workspace.groups;

  return {
    ...workspace,
    tabs: nextTabs,
    groups: nextGroups,
  };
}

export function toggleGroupCollapsed(
  workspace: BrowserTabsWorkspace,
  groupId: string,
): BrowserTabsWorkspace {
  return {
    ...workspace,
    groups: workspace.groups.map((g) =>
      g.id === groupId ? { ...g, collapsed: !g.collapsed } : g,
    ),
  };
}

export function renameTabGroup(
  workspace: BrowserTabsWorkspace,
  groupId: string,
  name: string,
  color?: TabGroupColor,
): BrowserTabsWorkspace {
  const cleanName = name.trim().slice(0, 28);
  if (!cleanName) return workspace;
  return {
    ...workspace,
    groups: workspace.groups.map((g) =>
      g.id === groupId
        ? {
            ...g,
            name: cleanName,
            color: color && isValidGroupColor(color) ? color : g.color,
          }
        : g,
    ),
  };
}

export function deleteTabGroup(
  workspace: BrowserTabsWorkspace,
  groupId: string,
): BrowserTabsWorkspace {
  return {
    ...workspace,
    groups: workspace.groups.filter((g) => g.id !== groupId),
    tabs: workspace.tabs.map((t) =>
      t.groupId === groupId ? { ...t, groupId: null } : t,
    ),
  };
}

export function sanitizeTabsWorkspace(
  raw: unknown,
  defaultMode: GoogleMode,
): BrowserTabsWorkspace {
  if (!raw || typeof raw !== 'object') {
    return createDefaultWorkspace(defaultMode);
  }
  const obj = raw as Record<string, unknown>;

  const rawGroups = Array.isArray(obj.groups) ? obj.groups : [];
  const groups: BrowserTabGroup[] = [];
  const groupIds = new Set<string>();
  for (const item of rawGroups) {
    if (!item || typeof item !== 'object') continue;
    const g = item as Record<string, unknown>;
    if (typeof g.id !== 'string' || !g.id.trim() || groupIds.has(g.id)) continue;
    const name =
      typeof g.name === 'string' && g.name.trim()
        ? g.name.trim().slice(0, 28)
        : 'مجموعة';
    const color = isValidGroupColor(g.color) ? g.color : 'blue';
    groups.push({
      id: g.id,
      name,
      color,
      collapsed: Boolean(g.collapsed),
      createdAt:
        typeof g.createdAt === 'number' && Number.isFinite(g.createdAt)
          ? g.createdAt
          : Date.now(),
    });
    groupIds.add(g.id);
  }

  const rawTabs = Array.isArray(obj.tabs) ? obj.tabs : [];
  const tabs: BrowserTab[] = [];
  const tabIds = new Set<string>();
  for (const item of rawTabs.slice(0, MAX_OPEN_TABS)) {
    if (!item || typeof item !== 'object') continue;
    const t = item as Record<string, unknown>;
    if (typeof t.id !== 'string' || !t.id.trim() || tabIds.has(t.id)) continue;
    const mode: GoogleMode = t.mode === 'images' ? 'images' : 'web';
    const kind: 'google' | 'website' =
      t.kind === 'website' ? 'website' : 'google';
    const queryInput = typeof t.queryInput === 'string' ? t.queryInput : '';
    const url =
      typeof t.url === 'string' && t.url.trim()
        ? t.url.trim()
        : buildGoogleEmbedUrl(queryInput, mode);
    const title =
      typeof t.title === 'string' && t.title.trim()
        ? t.title.trim().slice(0, 42)
        : deriveTabTitle({ queryInput, kind, url, mode });
    const groupId =
      typeof t.groupId === 'string' && groupIds.has(t.groupId)
        ? t.groupId
        : null;

    tabs.push({
      id: t.id,
      title,
      queryInput,
      mode,
      kind,
      url,
      groupId,
      incognito: Boolean(t.incognito),
      createdAt:
        typeof t.createdAt === 'number' && Number.isFinite(t.createdAt)
          ? t.createdAt
          : Date.now(),
    });
    tabIds.add(t.id);
  }

  if (tabs.length === 0) {
    const fallback = createDefaultTab(defaultMode, null);
    return {
      tabs: [fallback],
      groups,
      activeTabId: fallback.id,
    };
  }

  const activeTabId =
    typeof obj.activeTabId === 'string' && tabIds.has(obj.activeTabId)
      ? obj.activeTabId
      : tabs[0].id;

  return {
    tabs,
    groups,
    activeTabId,
  };
}

export function loadTabsWorkspaceFromStorage(
  defaultMode: GoogleMode,
): BrowserTabsWorkspace {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultWorkspace(defaultMode);
    }
    const raw = window.localStorage.getItem(TABS_STORAGE_KEY);
    if (!raw) return createDefaultWorkspace(defaultMode);
    return sanitizeTabsWorkspace(JSON.parse(raw), defaultMode);
  } catch {
    return createDefaultWorkspace(defaultMode);
  }
}

export function saveTabsWorkspaceToStorage(
  workspace: BrowserTabsWorkspace,
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(TABS_STORAGE_KEY, JSON.stringify(workspace));
  } catch {
    // Ignore storage quota errors
  }
}

export type TabSwitcherFilterMode = 'all' | 'groups';

export type TabSwitcherCardItem =
  | { type: 'group'; group: BrowserTabGroup; tabs: BrowserTab[] }
  | { type: 'single'; tab: BrowserTab };

export function buildTabSwitcherItems(
  workspace: BrowserTabsWorkspace,
  searchQuery = '',
  filterMode: TabSwitcherFilterMode = 'all',
): TabSwitcherCardItem[] {
  const q = searchQuery.trim().toLowerCase();
  const groupMap = new Map<string, BrowserTabGroup>();
  for (const g of workspace.groups) {
    groupMap.set(g.id, g);
  }

  const emittedGroupIds = new Set<string>();
  const items: TabSwitcherCardItem[] = [];

  for (const tab of workspace.tabs) {
    if (tab.groupId && groupMap.has(tab.groupId)) {
      const grp = groupMap.get(tab.groupId)!;
      if (emittedGroupIds.has(grp.id)) continue;
      emittedGroupIds.add(grp.id);

      const groupTabs = workspace.tabs.filter((t) => t.groupId === grp.id);
      if (!q) {
        items.push({ type: 'group', group: grp, tabs: groupTabs });
      } else {
        const groupNameMatches = grp.name.toLowerCase().includes(q);
        const matchingTabs = groupTabs.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.url.toLowerCase().includes(q) ||
            t.queryInput.toLowerCase().includes(q),
        );
        if (groupNameMatches) {
          items.push({ type: 'group', group: grp, tabs: groupTabs });
        } else if (matchingTabs.length > 0) {
          items.push({ type: 'group', group: grp, tabs: matchingTabs });
        }
      }
    } else if (filterMode === 'all') {
      const matches =
        !q ||
        tab.title.toLowerCase().includes(q) ||
        tab.url.toLowerCase().includes(q) ||
        tab.queryInput.toLowerCase().includes(q);
      if (matches) {
        items.push({ type: 'single', tab });
      }
    }
  }

  return items;
}

export function restoreClosedTab(
  workspace: BrowserTabsWorkspace,
  closedTab: BrowserTab,
  insertIndex = workspace.tabs.length,
): BrowserTabsWorkspace {
  if (workspace.tabs.some((t) => t.id === closedTab.id)) {
    return switchActiveTab(workspace, closedTab.id);
  }
  if (workspace.tabs.length >= MAX_OPEN_TABS) {
    return workspace;
  }

  const validGroupId =
    closedTab.groupId && workspace.groups.some((g) => g.id === closedTab.groupId)
      ? closedTab.groupId
      : null;

  const restored: BrowserTab = {
    ...closedTab,
    groupId: validGroupId,
  };

  const safeIdx = Math.max(0, Math.min(insertIndex, workspace.tabs.length));
  const nextTabs = [
    ...workspace.tabs.slice(0, safeIdx),
    restored,
    ...workspace.tabs.slice(safeIdx),
  ];

  return {
    ...workspace,
    tabs: nextTabs,
    activeTabId: restored.id,
  };
}

export function isImgbbHostUrl(url: string): boolean {
  const host = getTabHostname(url);
  return host === 'imgbb.com' || host.endsWith('.imgbb.com');
}

export function isPixivHostUrl(url: string): boolean {
  const host = getTabHostname(url);
  return host === 'pixiv.net' || host.endsWith('.pixiv.net');
}

export function isBareImgbbRootUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    const path = parsed.pathname.replace(/\/+$/g, '');
    return host === 'imgbb.com' && (path === '' || path === '/');
  } catch {
    return false;
  }
}

export function isImgbbUserSubdomainUrl(url: string): boolean {
  const host = getTabHostname(url);
  if (!host.endsWith('.imgbb.com')) return false;
  const sub = host.slice(0, -'.imgbb.com'.length);
  return Boolean(sub) && !['www', 'api', 'i', 'ibb'].includes(sub);
}

export function findExistingTabByHost(
  workspace: BrowserTabsWorkspace,
  matchesUrl: (url: string) => boolean,
  options?: {
    preferredGroupId?: string | null;
    preferSubdomain?: (url: string) => boolean;
  },
): BrowserTab | null {
  const candidates = workspace.tabs.filter((t) => matchesUrl(t.url));
  if (candidates.length === 0) return null;

  const preferredGroupId = options?.preferredGroupId ?? null;
  const preferSubdomain = options?.preferSubdomain;

  const scoreTab = (tab: BrowserTab): number => {
    let score = 0;
    if (preferredGroupId && tab.groupId === preferredGroupId) {
      score += 10;
    }
    if (preferSubdomain && preferSubdomain(tab.url)) {
      score += 5;
    }
    if (tab.id === workspace.activeTabId) {
      score += 1;
    }
    return score;
  };

  let best = candidates[0];
  let bestScore = scoreTab(best);
  for (let i = 1; i < candidates.length; i += 1) {
    const candidate = candidates[i];
    const candidateScore = scoreTab(candidate);
    if (candidateScore > bestScore) {
      best = candidate;
      bestScore = candidateScore;
    }
  }
  return best;
}

export function resolveTargetUrlForExistingImgbbTab(
  existingUrl: string,
  requestedUrl: string,
): string {
  const cleanRequested = requestedUrl.trim() || 'https://imgbb.com/';
  if (isBareImgbbRootUrl(cleanRequested) && isImgbbHostUrl(existingUrl)) {
    return existingUrl;
  }
  return cleanRequested;
}

export type OpenOrSwitchTabAction =
  | {
      action: 'switch';
      tabId: string;
      expandGroupId: string | null;
      targetUrl: string;
      shouldNavigate: boolean;
    }
  | {
      action: 'create_new';
      groupId: string | null;
      targetUrl: string;
    };

export function resolveOpenOrSwitchImgbbTabAction(
  workspace: BrowserTabsWorkspace,
  requestedUrl: string,
): OpenOrSwitchTabAction {
  const cleanTarget = requestedUrl.trim() || 'https://imgbb.com/';
  const activeTab =
    workspace.tabs.find((t) => t.id === workspace.activeTabId) ?? null;
  const activeGroupId =
    activeTab?.groupId &&
    workspace.groups.some((g) => g.id === activeTab.groupId)
      ? activeTab.groupId
      : null;

  const existing = findExistingTabByHost(workspace, isImgbbHostUrl, {
    preferredGroupId: activeGroupId,
    preferSubdomain: isImgbbUserSubdomainUrl,
  });

  if (existing) {
    const group =
      existing.groupId !== null
        ? workspace.groups.find((g) => g.id === existing.groupId) ?? null
        : null;
    const resolvedUrl = resolveTargetUrlForExistingImgbbTab(
      existing.url,
      cleanTarget,
    );
    return {
      action: 'switch',
      tabId: existing.id,
      expandGroupId: group?.collapsed ? group.id : null,
      targetUrl: resolvedUrl,
      shouldNavigate: resolvedUrl !== existing.url,
    };
  }

  return {
    action: 'create_new',
    groupId: activeGroupId,
    targetUrl: cleanTarget,
  };
}

export function resolveSwitchBackToPixivTabAction(
  workspace: BrowserTabsWorkspace,
  originPixivTabId: string | null,
  returnUrl: string,
): OpenOrSwitchTabAction {
  const cleanTarget = returnUrl.trim();
  const originMatch = originPixivTabId
    ? workspace.tabs.find(
        (t) => t.id === originPixivTabId && isPixivHostUrl(t.url),
      ) ?? null
    : null;

  const activeTab =
    workspace.tabs.find((t) => t.id === workspace.activeTabId) ?? null;
  const activeGroupId =
    activeTab?.groupId &&
    workspace.groups.some((g) => g.id === activeTab.groupId)
      ? activeTab.groupId
      : null;

  const existing =
    originMatch ??
    findExistingTabByHost(workspace, isPixivHostUrl, {
      preferredGroupId: activeGroupId,
    });

  if (existing) {
    const group =
      existing.groupId !== null
        ? workspace.groups.find((g) => g.id === existing.groupId) ?? null
        : null;
    const finalUrl = cleanTarget || existing.url;
    return {
      action: 'switch',
      tabId: existing.id,
      expandGroupId: group?.collapsed ? group.id : null,
      targetUrl: finalUrl,
      shouldNavigate: Boolean(cleanTarget) && cleanTarget !== existing.url,
    };
  }

  return {
    action: 'create_new',
    groupId: activeGroupId,
    targetUrl: cleanTarget,
  };
}
