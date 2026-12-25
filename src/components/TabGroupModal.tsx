import React, { useState } from 'react';
import {
  Check,
  FolderPlus,
  Globe,
  Layers,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  TAB_GROUP_COLORS,
  type BrowserTab,
  type BrowserTabGroup,
  type TabGroupColor,
} from '../utils/browserTabs';

interface TabGroupModalProps {
  tabs: BrowserTab[];
  groups: BrowserTabGroup[];
  activeTabId: string;
  initialTargetTabId?: string;
  onSelectTab: (tabId: string) => void;
  onNewTab: (groupId?: string | null) => void;
  onCloseTab: (tabId: string) => void;
  onCreateGroup: (
    name: string,
    color: TabGroupColor,
    assignTabId?: string | null,
  ) => void;
  onAssignTabToGroup: (tabId: string, groupId: string | null) => void;
  onRenameGroup: (groupId: string, name: string, color?: TabGroupColor) => void;
  onDeleteGroup: (groupId: string) => void;
  onClose: () => void;
}

const COLOR_OPTIONS: TabGroupColor[] = [
  'blue',
  'emerald',
  'amber',
  'rose',
  'indigo',
  'zinc',
];

export const TabGroupModal: React.FC<TabGroupModalProps> = ({
  tabs,
  groups,
  activeTabId,
  initialTargetTabId,
  onSelectTab,
  onNewTab,
  onCloseTab,
  onCreateGroup,
  onAssignTabToGroup,
  onRenameGroup,
  onDeleteGroup,
  onClose,
}) => {
  const [targetTabId, setTargetTabId] = useState<string>(
    initialTargetTabId && tabs.some((t) => t.id === initialTargetTabId)
      ? initialTargetTabId
      : activeTabId,
  );
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupColor, setNewGroupColor] = useState<TabGroupColor>('blue');
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingGroupName, setEditingGroupName] = useState('');

  const targetTab =
    tabs.find((t) => t.id === targetTabId) ??
    tabs.find((t) => t.id === activeTabId) ??
    tabs[0];

  const handleCreateGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed) return;
    onCreateGroup(trimmed, newGroupColor, targetTab?.id ?? null);
    setNewGroupName('');
  };

  const startRename = (group: BrowserTabGroup) => {
    setEditingGroupId(group.id);
    setEditingGroupName(group.name);
  };

  const commitRename = (groupId: string) => {
    if (editingGroupName.trim()) {
      onRenameGroup(groupId, editingGroupName.trim());
    }
    setEditingGroupId(null);
    setEditingGroupName('');
  };

  const ungroupedTabs = tabs.filter(
    (t) => !t.groupId || !groups.some((g) => g.id === t.groupId),
  );

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tab-groups-modal-title"
      data-testid="tab-groups-modal"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#141720] text-zinc-100 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#181C27] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB]/20 text-sky-400">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="tab-groups-modal-title"
                className="text-base font-bold text-white"
              >
                التبويبات ومجموعات التبويب
              </h2>
              <p className="text-xs text-zinc-400">
                أضف أي تبويب إلى مجموعة أو أنشئ تبويبات ومجموعات جديدة
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة المجموعات"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#212636] text-zinc-300 transition-colors hover:bg-[#2A3042] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Section 1: Add Selected/Active Tab to a Group */}
          {targetTab && (
            <section className="rounded-2xl border border-white/10 bg-[#1B1F2C] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <FolderPlus className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  <span>إضافة علامة التبويب إلى المجموعة</span>
                </div>

                {tabs.length > 1 && (
                  <select
                    aria-label="اختر التبويب المراد إضافته لمجموعة"
                    value={targetTab.id}
                    onChange={(e) => setTargetTabId(e.target.value)}
                    className="h-8 max-w-[200px] rounded-xl border border-white/10 bg-[#11131B] px-2 text-xs font-medium text-zinc-100 focus:border-[#2563EB] focus:outline-none"
                  >
                    {tabs.map((t, idx) => (
                      <option key={t.id} value={t.id}>
                        {idx + 1}. {t.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <p className="mb-3 truncate rounded-xl border border-white/10 bg-[#11131B] px-3 py-2 text-xs text-zinc-400">
                التبويب المحدد:{' '}
                <strong className="text-white">{targetTab.title}</strong>
              </p>

              {/* Assign to existing group */}
              <div className="mb-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onAssignTabToGroup(targetTab.id, null)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    targetTab.groupId === null
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-white/10 bg-[#11131B] text-zinc-300 hover:bg-[#232838]'
                  }`}
                >
                  {targetTab.groupId === null && (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>بدون مجموعة</span>
                </button>

                {groups.map((grp) => {
                  const meta = TAB_GROUP_COLORS[grp.color];
                  const isAssigned = targetTab.groupId === grp.id;
                  return (
                    <button
                      key={grp.id}
                      type="button"
                      data-testid={`assign-group-btn-${grp.id}`}
                      onClick={() => onAssignTabToGroup(targetTab.id, grp.id)}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                        isAssigned
                          ? 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-white/10 bg-[#11131B] text-zinc-200 hover:bg-[#232838]'
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.dotClass}`}
                        aria-hidden="true"
                      />
                      <span>{grp.name}</span>
                      {isAssigned && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>

              {/* Create new group + assign */}
              <form
                onSubmit={handleCreateGroupSubmit}
                className="space-y-2.5 border-t border-white/10 pt-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    data-testid="new-group-name-input"
                    placeholder="اسم المجموعة الجديدة (مثل: Pixiv، مراجع...)"
                    maxLength={28}
                    className="h-10 min-w-[180px] flex-1 rounded-xl border border-white/10 bg-[#11131B] px-3 text-xs text-white placeholder:text-zinc-500 focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="submit"
                    data-testid="create-group-submit-btn"
                    disabled={!newGroupName.trim()}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#2563EB] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-[#252938] disabled:text-zinc-500"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>إنشاء وإضافة</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-zinc-400">
                    لون المجموعة:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {COLOR_OPTIONS.map((colorId) => {
                      const meta = TAB_GROUP_COLORS[colorId];
                      const selected = newGroupColor === colorId;
                      return (
                        <button
                          key={colorId}
                          type="button"
                          onClick={() => setNewGroupColor(colorId)}
                          aria-label={`لون ${meta.label}`}
                          title={meta.label}
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-full border transition-transform ${
                            selected
                              ? 'scale-110 border-white ring-2 ring-white/25'
                              : 'border-white/15 hover:scale-105'
                          }`}
                        >
                          <span
                            className={`h-4 w-4 rounded-full ${meta.dotClass}`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </form>
            </section>
          )}

          {/* Section 2: Groups & Tabs Overview */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-zinc-300">
                كل التبويبات والمجموعات ({tabs.length})
              </h3>
              <button
                type="button"
                data-testid="modal-new-tab-btn"
                onClick={() => {
                  onNewTab(null);
                  onClose();
                }}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/10 bg-[#1B1F2C] px-3 text-xs font-semibold text-zinc-100 hover:bg-[#24293A]"
              >
                <Plus className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                <span>فتح تبويب جديد</span>
              </button>
            </div>

            {groups.map((grp) => {
              const meta = TAB_GROUP_COLORS[grp.color];
              const groupTabs = tabs.filter((t) => t.groupId === grp.id);
              const isEditing = editingGroupId === grp.id;

              return (
                <div
                  key={grp.id}
                  data-testid={`group-card-${grp.id}`}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#1B1F2C]"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#161924] px-3.5 py-2.5">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <span
                        className={`h-3 w-3 shrink-0 rounded-full ${meta.dotClass}`}
                        aria-hidden="true"
                      />
                      {isEditing ? (
                        <input
                          type="text"
                          value={editingGroupName}
                          onChange={(e) => setEditingGroupName(e.target.value)}
                          onBlur={() => commitRename(grp.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(grp.id);
                          }}
                          autoFocus
                          className="h-8 w-full max-w-[180px] rounded-lg border border-[#2563EB] bg-[#11131B] px-2 text-xs font-semibold text-white focus:outline-none"
                        />
                      ) : (
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span
                            dir="auto"
                            className="truncate text-xs font-bold text-white"
                          >
                            {grp.name}
                          </span>
                          <span className="shrink-0 text-xs font-medium text-zinc-400 tabular-nums">
                            ({groupTabs.length})
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onNewTab(grp.id);
                          onClose();
                        }}
                        title="فتح تبويب جديد داخل المجموعة"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-[#11131B] px-2 text-[11px] font-semibold text-zinc-200 hover:bg-[#232838]"
                      >
                        <Plus className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                        <span>تبويب</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => startRename(grp)}
                        aria-label={`إعادة تسمية مجموعة ${grp.name}`}
                        title="تعديل الاسم"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        data-testid={`delete-group-${grp.id}`}
                        onClick={() => onDeleteGroup(grp.id)}
                        aria-label={`فك مجموعة ${grp.name}`}
                        title="حذف المجموعة (مع بقاء التبويبات)"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-rose-500/15 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {groupTabs.length === 0 ? (
                    <p className="px-3.5 py-3 text-xs text-zinc-400">
                      لا توجد تبويبات داخل هذه المجموعة بعد.
                    </p>
                  ) : (
                    <ul className="divide-y divide-white/5">
                      {groupTabs.map((tab) => {
                        const isActive = tab.id === activeTabId;
                        return (
                          <li
                            key={tab.id}
                            className="flex items-center justify-between gap-2 px-3.5 py-2"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onSelectTab(tab.id);
                                onClose();
                              }}
                              className="flex min-w-0 flex-1 items-center gap-2 text-right"
                            >
                              {tab.kind === 'website' ? (
                                <Globe
                                  className="h-4 w-4 shrink-0 text-sky-400"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Search
                                  className="h-4 w-4 shrink-0 text-zinc-400"
                                  aria-hidden="true"
                                />
                              )}
                              <span
                                className={`truncate text-xs ${
                                  isActive
                                    ? 'font-bold text-sky-300'
                                    : 'font-medium text-zinc-200'
                                }`}
                              >
                                {tab.title}
                              </span>
                            </button>

                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onAssignTabToGroup(tab.id, null)}
                                title="إخراج من المجموعة"
                                className="rounded-md px-2 py-1 text-[11px] font-medium text-zinc-400 hover:bg-white/10 hover:text-white"
                              >
                                إزالة
                              </button>
                              <button
                                type="button"
                                onClick={() => onCloseTab(tab.id)}
                                aria-label={`إغلاق ${tab.title}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-white"
                              >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}

            {ungroupedTabs.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1B1F2C]">
                <div className="border-b border-white/10 bg-[#161924] px-3.5 py-2 text-xs font-bold text-zinc-300">
                  تبويبات غير مجمّعة ({ungroupedTabs.length})
                </div>
                <ul className="divide-y divide-white/5">
                  {ungroupedTabs.map((tab) => {
                    const isActive = tab.id === activeTabId;
                    return (
                      <li
                        key={tab.id}
                        className="flex items-center justify-between gap-2 px-3.5 py-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectTab(tab.id);
                            onClose();
                          }}
                          className="flex min-w-0 flex-1 items-center gap-2 text-right"
                        >
                          {tab.kind === 'website' ? (
                            <Globe
                              className="h-4 w-4 shrink-0 text-sky-400"
                              aria-hidden="true"
                            />
                          ) : (
                            <Search
                              className="h-4 w-4 shrink-0 text-zinc-400"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`truncate text-xs ${
                              isActive
                                ? 'font-bold text-sky-300'
                                : 'font-medium text-zinc-200'
                            }`}
                          >
                            {tab.title}
                          </span>
                        </button>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setTargetTabId(tab.id)}
                            title="تحديد لإضافته لمجموعة"
                            className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                              targetTab?.id === tab.id
                                ? 'bg-[#2563EB]/25 text-sky-300'
                                : 'text-zinc-400 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            إضافة لمجموعة
                          </button>
                          <button
                            type="button"
                            onClick={() => onCloseTab(tab.id)}
                            aria-label={`إغلاق ${tab.title}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
