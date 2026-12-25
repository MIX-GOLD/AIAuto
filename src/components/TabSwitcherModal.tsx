import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  EyeOff,
  FolderPlus,
  Globe,
  LayoutGrid,
  MoreVertical,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  TAB_GROUP_COLORS,
  buildTabSwitcherItems,
  getFaviconUrlForTab,
  getTabHostname,
  getTabMonogram,
  type BrowserTab,
  type BrowserTabGroup,
  type BrowserTabsWorkspace,
  type TabGroupColor,
  type TabSwitcherFilterMode,
} from '../utils/browserTabs';

export interface TabPreviewMeta {
  imageUrl?: string;
  imageCount?: number;
}

interface TabSwitcherModalProps {
  workspace: BrowserTabsWorkspace;
  tabPreviews: Record<string, TabPreviewMeta>;
  lastClosedSnapshot: { tab: BrowserTab; index: number } | null;
  onSelectTab: (tabId: string) => void;
  onNewTab: (groupId?: string | null) => void;
  onCloseTab: (tabId: string) => void;
  onUndoCloseTab: () => void;
  onDismissUndo: () => void;
  onOpenGroupModal: (targetTabId?: string) => void;
  onAssignTabToGroup: (tabId: string, groupId: string | null) => void;
  onDeleteGroup: (groupId: string) => void;
  onClose: () => void;
}

const GROUP_CARD_PALETTE: Record<
  TabGroupColor,
  { surface: string; tile: string; border: string }
> = {
  blue: {
    surface: 'bg-[#1D3252]',
    tile: 'bg-[#13223A]',
    border: 'border-[#3B82F6]/45',
  },
  emerald: {
    surface: 'bg-[#143D33]',
    tile: 'bg-[#0D2B24]',
    border: 'border-[#10B981]/45',
  },
  amber: {
    surface: 'bg-[#463614]',
    tile: 'bg-[#2E230C]',
    border: 'border-[#F59E0B]/50',
  },
  rose: {
    surface: 'bg-[#561D2A]',
    tile: 'bg-[#3C131D]',
    border: 'border-[#F43F5E]/45',
  },
  indigo: {
    surface: 'bg-[#2A285B]',
    tile: 'bg-[#1D1B41]',
    border: 'border-[#6366F1]/45',
  },
  zinc: {
    surface: 'bg-[#2A2C36]',
    tile: 'bg-[#1D1E26]',
    border: 'border-zinc-500/45',
  },
};

const TabFaviconBadge: React.FC<{
  tab: BrowserTab;
  sizeClass?: string;
  imgClass?: string;
}> = ({ tab, sizeClass = 'h-6 w-6', imgClass = 'h-4 w-4' }) => {
  const [failed, setFailed] = useState(false);
  const faviconUrl = getFaviconUrlForTab(tab);
  const monogram = getTabMonogram(tab);

  useEffect(() => {
    setFailed(false);
  }, [faviconUrl]);

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-xs ${sizeClass}`}
    >
      {faviconUrl && !failed ? (
        <img
          src={faviconUrl}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className={`rounded-sm object-contain ${imgClass}`}
        />
      ) : (
        <span className="text-[11px] font-extrabold text-zinc-900">
          {monogram}
        </span>
      )}
    </span>
  );
};

interface SingleTabCardProps {
  tab: BrowserTab;
  isActive: boolean;
  preview?: TabPreviewMeta;
  groupDotClass?: string;
  onSelect: () => void;
  onClose: () => void;
  onOpenGroupPicker: () => void;
}

const SingleTabCard: React.FC<SingleTabCardProps> = ({
  tab,
  isActive,
  preview,
  groupDotClass,
  onSelect,
  onClose,
  onOpenGroupPicker,
}) => {
  const [previewFailed, setPreviewFailed] = useState(false);
  const host = getTabHostname(tab.url);
  const displayDomain =
    tab.kind === 'google'
      ? tab.mode === 'images'
        ? 'images.google.com'
        : 'google.com'
      : host || tab.url;

  useEffect(() => {
    setPreviewFailed(false);
  }, [preview?.imageUrl]);

  const showImagePreview = Boolean(preview?.imageUrl && !previewFailed);

  return (
    <div
      data-testid={`switcher-single-card-${tab.id}`}
      className={`group relative flex flex-col overflow-hidden rounded-2xl bg-[#23252E] transition-all ${
        isActive
          ? 'ring-2 ring-[#A8C7FA] shadow-lg shadow-black/40'
          : 'border border-zinc-700/60 hover:border-zinc-500'
      }`}
    >
      {/* Card Header */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-1 bg-[#2A2C37] px-2">
        <button
          type="button"
          onClick={onSelect}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-right focus-visible:outline-none"
        >
          {tab.incognito ? (
            <span
              title="تبويب متخفي"
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-zinc-200"
            >
              <EyeOff className="h-3 w-3" aria-hidden="true" />
            </span>
          ) : (
            <TabFaviconBadge tab={tab} sizeClass="h-5 w-5" imgClass="h-3.5 w-3.5" />
          )}
          <span className="truncate text-xs font-semibold text-zinc-100">
            {tab.title}
          </span>
        </button>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            data-testid={`switcher-card-group-btn-${tab.id}`}
            onClick={onOpenGroupPicker}
            aria-label={`إضافة ${tab.title} إلى مجموعة`}
            title="إضافة لمجموعة"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-700/70 hover:text-white"
          >
            {groupDotClass ? (
              <span className={`h-2.5 w-2.5 rounded-full ${groupDotClass}`} />
            ) : (
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            data-testid={`switcher-close-card-${tab.id}`}
            onClick={onClose}
            aria-label={`إغلاق ${tab.title}`}
            title="إغلاق علامة التبويب"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-zinc-300 transition-colors hover:bg-rose-600/80 hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Card Visual Body */}
      <button
        type="button"
        onClick={onSelect}
        aria-label={`فتح تبويب ${tab.title}`}
        className="relative block aspect-[4/3.6] w-full overflow-hidden bg-[#181920] text-right focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#A8C7FA]"
      >
        {showImagePreview ? (
          <>
            <img
              src={preview!.imageUrl}
              alt={tab.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setPreviewFailed(true)}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-2.5 pb-2 pt-6 text-[11px] text-zinc-200">
              <span className="truncate font-medium" dir="ltr">
                {displayDomain}
              </span>
              {typeof preview?.imageCount === 'number' && preview.imageCount > 0 && (
                <span className="shrink-0 font-semibold text-[#A8C7FA] tabular-nums">
                  {preview.imageCount} صورة
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="flex h-full w-full flex-col justify-between p-3">
            {/* Simulated browser address mini-bar */}
            <div className="flex items-center gap-1.5 rounded-full bg-[#242632] px-2.5 py-1 text-[10px] text-zinc-400">
              <Globe className="h-3 w-3 shrink-0 text-[#60A5FA]" aria-hidden="true" />
              <span className="truncate" dir="ltr">
                {displayDomain}
              </span>
            </div>

            {/* Center Site Emblem */}
            <div className="my-auto flex flex-col items-center justify-center gap-2 py-2">
              <TabFaviconBadge
                tab={tab}
                sizeClass="h-11 w-11 shadow-md"
                imgClass="h-7 w-7"
              />
              <span className="max-w-full truncate px-2 text-xs font-medium text-zinc-300">
                {tab.queryInput?.trim() ? tab.queryInput : tab.title}
              </span>
            </div>

            {/* Bottom status hint */}
            <div className="flex items-center justify-between text-[10px] text-zinc-500">
              <span>{tab.kind === 'google' ? 'متصفح Google' : 'صفحة ويب'}</span>
              {isActive && (
                <span className="font-semibold text-[#A8C7FA]">النشط الآن</span>
              )}
            </div>
          </div>
        )}
      </button>
    </div>
  );
};

interface GroupCollageCardProps {
  group: BrowserTabGroup;
  groupTabs: BrowserTab[];
  hasActiveTab: boolean;
  tabPreviews: Record<string, TabPreviewMeta>;
  onOpenGroup: () => void;
  onOpenGroupMenu: () => void;
}

const GroupCollageCard: React.FC<GroupCollageCardProps> = ({
  group,
  groupTabs,
  hasActiveTab,
  tabPreviews,
  onOpenGroup,
  onOpenGroupMenu,
}) => {
  const colorMeta = TAB_GROUP_COLORS[group.color];
  const palette = GROUP_CARD_PALETTE[group.color];
  const overflowCount = groupTabs.length > 4 ? groupTabs.length - 3 : 0;
  const visibleSlots = overflowCount > 0 ? groupTabs.slice(0, 3) : groupTabs.slice(0, 4);

  return (
    <div
      data-testid={`switcher-group-card-${group.id}`}
      className={`flex flex-col overflow-hidden rounded-2xl border ${palette.surface} ${palette.border} ${
        hasActiveTab ? 'ring-2 ring-[#A8C7FA] shadow-lg shadow-black/40' : ''
      }`}
    >
      {/* Header */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 px-2.5">
        <button
          type="button"
          onClick={onOpenGroup}
          className="flex min-w-0 flex-1 items-center gap-2 text-right focus-visible:outline-none"
        >
          <span
            className={`h-3.5 w-3.5 shrink-0 rounded-full ring-2 ring-white/25 ${colorMeta.dotClass}`}
            aria-hidden="true"
          />
          <span dir="auto" className="truncate text-xs font-bold text-white">
            {group.name}
          </span>
          <span className="shrink-0 text-[11px] font-medium text-white/75 tabular-nums">
            ({groupTabs.length})
          </span>
        </button>

        <button
          type="button"
          data-testid={`switcher-group-menu-${group.id}`}
          onClick={onOpenGroupMenu}
          aria-label={`خيارات مجموعة ${group.name}`}
          title="إدارة المجموعة"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-black/20 hover:text-white"
        >
          <MoreVertical className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* 2x2 Mini-Tiles Collage */}
      <button
        type="button"
        onClick={onOpenGroup}
        aria-label={`عرض ${groupTabs.length} تبويبات في مجموعة ${group.name}`}
        className="relative block aspect-[4/3.6] w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#A8C7FA]"
      >
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-[minmax(0,1fr)_minmax(0,1fr)] gap-1.5 p-2 pt-0.5">
          {[0, 1, 2, 3].map((slotIdx) => {
            if (overflowCount > 0 && slotIdx === 3) {
              return (
                <div
                  key={`overflow-${slotIdx}`}
                  className={`flex min-h-0 items-center justify-center overflow-hidden rounded-xl ${palette.tile} text-sm font-bold text-white/95 tabular-nums`}
                >
                  +{overflowCount}
                </div>
              );
            }

            const slotTab = visibleSlots[slotIdx];
            if (!slotTab) {
              return (
                <div
                  key={`empty-${slotIdx}`}
                  className={`min-h-0 rounded-xl ${palette.tile} opacity-45`}
                />
              );
            }

            const thumbUrl = tabPreviews[slotTab.id]?.imageUrl;
            return (
              <div
                key={slotTab.id}
                className={`relative flex min-h-0 items-center justify-center overflow-hidden rounded-xl ${palette.tile}`}
              >
                {thumbUrl ? (
                  <>
                    <img
                      src={thumbUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-80"
                    />
                    <div className="relative z-10 flex items-center justify-center rounded-full bg-black/25 p-1">
                      <TabFaviconBadge tab={slotTab} sizeClass="h-6 w-6 shadow" imgClass="h-4 w-4" />
                    </div>
                  </>
                ) : (
                  <div className="flex min-w-0 flex-col items-center justify-center gap-1 p-1">
                    <TabFaviconBadge tab={slotTab} sizeClass="h-7 w-7 shadow" imgClass="h-4 w-4" />
                    <span className="max-w-full truncate px-1 text-[9px] text-white/75">
                      {slotTab.title}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </button>
    </div>
  );
};

export const TabSwitcherModal: React.FC<TabSwitcherModalProps> = ({
  workspace,
  tabPreviews,
  lastClosedSnapshot,
  onSelectTab,
  onNewTab,
  onCloseTab,
  onUndoCloseTab,
  onDismissUndo,
  onOpenGroupModal,
  onAssignTabToGroup,
  onDeleteGroup,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<TabSwitcherFilterMode>('all');
  const [focusedGroupId, setFocusedGroupId] = useState<string | null>(null);

  const focusedGroup = useMemo(
    () =>
      focusedGroupId
        ? workspace.groups.find((g) => g.id === focusedGroupId) ?? null
        : null,
    [focusedGroupId, workspace.groups],
  );

  // If focused group was deleted, exit group view cleanly
  useEffect(() => {
    if (focusedGroupId && !focusedGroup) {
      setFocusedGroupId(null);
    }
  }, [focusedGroupId, focusedGroup]);

  const cards = useMemo(
    () => buildTabSwitcherItems(workspace, searchQuery, filterMode),
    [workspace, searchQuery, filterMode],
  );

  const focusedGroupTabs = useMemo(() => {
    if (!focusedGroup) return [];
    const q = searchQuery.trim().toLowerCase();
    return workspace.tabs.filter((t) => {
      if (t.groupId !== focusedGroup.id) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.url.toLowerCase().includes(q) ||
        t.queryInput.toLowerCase().includes(q)
      );
    });
  }, [focusedGroup, workspace.tabs, searchQuery]);

  const tabCountLabel =
    workspace.tabs.length > 99 ? '99' : String(workspace.tabs.length);

  return (
    <div
      data-testid="tab-switcher-modal"
      role="dialog"
      aria-modal="true"
      aria-label="التبويبات والمجموعات"
      className="fixed inset-0 z-50 flex flex-col bg-[#15161B] text-zinc-100"
    >
      {/* Top Bar */}
      <header className="shrink-0 border-b border-zinc-800/80 bg-[#15161B] px-3 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
          {/* Start: '+' New Tab Button (Chrome pastel pill) + Back when inside group */}
          <div className="flex items-center gap-2">
            {focusedGroup ? (
              <button
                type="button"
                data-testid="switcher-back-from-group-btn"
                onClick={() => setFocusedGroupId(null)}
                aria-label="العودة لكل البطاقات"
                className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-2xl bg-[#252731] px-3 text-xs font-semibold text-zinc-100 transition-colors hover:bg-[#313442]"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                <span>العودة</span>
              </button>
            ) : null}

            <button
              type="button"
              data-testid="switcher-new-tab-btn"
              onClick={() => {
                onNewTab(focusedGroup?.id ?? null);
                onClose();
              }}
              aria-label={
                focusedGroup
                  ? `تبويب جديد داخل ${focusedGroup.name}`
                  : 'فتح تبويب جديد'
              }
              title={
                focusedGroup
                  ? `تبويب جديد داخل ${focusedGroup.name}`
                  : 'تبويب جديد'
              }
              className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-2xl bg-[#A8C7FA] px-3 text-sm font-bold text-[#041E49] transition-colors hover:bg-[#C2D8FC] active:scale-95"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              <span className="hidden sm:inline">تبويب جديد</span>
            </button>
          </div>

          {/* Center: Chrome-style Segmented Switcher OR Active Group Title */}
          {focusedGroup ? (
            <div className="flex min-w-0 items-center gap-2 rounded-2xl bg-[#22242D] px-3.5 py-2">
              <span
                className={`h-3 w-3 shrink-0 rounded-full ${TAB_GROUP_COLORS[focusedGroup.color].dotClass}`}
                aria-hidden="true"
              />
              <span dir="auto" className="truncate text-sm font-bold text-white">
                {focusedGroup.name}
              </span>
              <span className="text-xs text-zinc-400 tabular-nums">
                ({focusedGroupTabs.length})
              </span>
            </div>
          ) : (
            <div className="flex items-center rounded-2xl border border-zinc-700/60 bg-[#22242D] p-1">
              <button
                type="button"
                data-testid="switcher-filter-all"
                onClick={() => setFilterMode('all')}
                aria-label="عرض كل التبويبات والمجموعات"
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
                  filterMode === 'all'
                    ? 'bg-[#343746] text-white shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-[5px] border-2 border-current px-1 text-[10px] font-bold leading-none tabular-nums">
                  {tabCountLabel}
                </span>
                <span className="hidden sm:inline">كل التبويبات</span>
              </button>

              <button
                type="button"
                data-testid="switcher-filter-groups"
                onClick={() => setFilterMode('groups')}
                aria-label="عرض المجموعات فقط"
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
                  filterMode === 'groups'
                    ? 'bg-[#343746] text-white shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">المجموعات</span>
              </button>
            </div>
          )}

          {/* End: Manage Groups & Close */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="switcher-manage-groups-btn"
              onClick={() => onOpenGroupModal(workspace.activeTabId)}
              aria-label="إدارة وإنشاء مجموعات التبويب"
              title="إنشاء أو إدارة المجموعات"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-[#252731] px-3 text-xs font-semibold text-zinc-200 transition-colors hover:bg-[#313442] hover:text-white"
            >
              <FolderPlus className="h-4 w-4 text-[#A8C7FA]" aria-hidden="true" />
              <span className="hidden md:inline">مجموعة جديدة</span>
            </button>

            <button
              type="button"
              data-testid="switcher-close-btn"
              onClick={onClose}
              aria-label="العودة للمتصفح"
              title="إغلاق"
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl text-zinc-300 transition-colors hover:bg-[#252731] hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Search Tabs Pill */}
        <div className="mx-auto mt-2.5 max-w-6xl">
          <div className="relative">
            <Search
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              data-testid="switcher-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="البحث في علامات التبويب..."
              className="h-11 w-full rounded-full border border-zinc-700/60 bg-[#23252E] pl-4 pr-10 text-sm text-zinc-100 placeholder:text-zinc-400 focus:border-[#A8C7FA] focus:outline-none"
            />
          </div>
        </div>
      </header>

      {/* Grid Canvas */}
      <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-6">
        <div className="mx-auto max-w-6xl">
          {focusedGroup ? (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-800 bg-[#1D1F27] px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-xs text-zinc-300">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${TAB_GROUP_COLORS[focusedGroup.color].dotClass}`}
                    aria-hidden="true"
                  />
                  <span>
                    مجموعة <strong className="text-white">{focusedGroup.name}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{focusedGroupTabs.length} تبويب</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenGroupModal(focusedGroupTabs[0]?.id)}
                    className="rounded-lg bg-[#2A2D39] px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-[#353948]"
                  >
                    إعادة تسمية / إضافة
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteGroup(focusedGroup.id);
                      setFocusedGroupId(null);
                    }}
                    className="rounded-lg bg-rose-950/60 px-2.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-900/70"
                  >
                    فك المجموعة
                  </button>
                </div>
              </div>

              {focusedGroupTabs.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-800 py-14 text-center">
                  <p className="text-sm text-zinc-400">
                    لا توجد تبويبات مطابقة داخل هذه المجموعة.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onNewTab(focusedGroup.id);
                      onClose();
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#A8C7FA] px-4 text-xs font-bold text-[#041E49]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>فتح تبويب في المجموعة</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {focusedGroupTabs.map((tab) => (
                    <div key={tab.id} className="flex flex-col gap-1.5">
                      <SingleTabCard
                        tab={tab}
                        isActive={tab.id === workspace.activeTabId}
                        preview={tabPreviews[tab.id]}
                        groupDotClass={TAB_GROUP_COLORS[focusedGroup.color].dotClass}
                        onSelect={() => {
                          onSelectTab(tab.id);
                          onClose();
                        }}
                        onClose={() => onCloseTab(tab.id)}
                        onOpenGroupPicker={() => onOpenGroupModal(tab.id)}
                      />
                      <button
                        type="button"
                        onClick={() => onAssignTabToGroup(tab.id, null)}
                        className="self-center text-[11px] font-medium text-zinc-400 hover:text-zinc-200"
                      >
                        إخراج من المجموعة
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : cards.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-800 py-16 text-center">
              <p className="text-sm font-medium text-zinc-300">
                {filterMode === 'groups'
                  ? 'لا توجد مجموعات تبويب بعد'
                  : 'لا توجد نتائج مطابقة لبحثك'}
              </p>
              {filterMode === 'groups' && (
                <button
                  type="button"
                  onClick={() => onOpenGroupModal(workspace.activeTabId)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#A8C7FA] px-4 text-xs font-bold text-[#041E49]"
                >
                  <FolderPlus className="h-4 w-4" aria-hidden="true" />
                  <span>إنشاء مجموعة الآن</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {cards.map((item) => {
                if (item.type === 'group') {
                  const hasActive = item.tabs.some(
                    (t) => t.id === workspace.activeTabId,
                  );
                  return (
                    <GroupCollageCard
                      key={`group-card-${item.group.id}`}
                      group={item.group}
                      groupTabs={item.tabs}
                      hasActiveTab={hasActive}
                      tabPreviews={tabPreviews}
                      onOpenGroup={() => setFocusedGroupId(item.group.id)}
                      onOpenGroupMenu={() =>
                        onOpenGroupModal(item.tabs[0]?.id ?? workspace.activeTabId)
                      }
                    />
                  );
                }

                const { tab } = item;
                return (
                  <SingleTabCard
                    key={`single-card-${tab.id}`}
                    tab={tab}
                    isActive={tab.id === workspace.activeTabId}
                    preview={tabPreviews[tab.id]}
                    onSelect={() => {
                      onSelectTab(tab.id);
                      onClose();
                    }}
                    onClose={() => onCloseTab(tab.id)}
                    onOpenGroupPicker={() => onOpenGroupModal(tab.id)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Undo Closed Tab Snackbar */}
      {lastClosedSnapshot && (
        <div
          data-testid="switcher-undo-bar"
          className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4"
        >
          <div className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border border-zinc-700 bg-[#282A36] px-4 py-3 text-xs text-zinc-100 shadow-2xl">
            <span className="truncate">
              تم إغلاق <strong className="text-white">{lastClosedSnapshot.tab.title}</strong>
            </span>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                data-testid="switcher-undo-close-btn"
                onClick={onUndoCloseTab}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-bold text-[#A8C7FA] transition-colors hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>تراجع</span>
              </button>
              <button
                type="button"
                onClick={onDismissUndo}
                aria-label="إخفاء الإشعار"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
