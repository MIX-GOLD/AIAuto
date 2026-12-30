import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import type {
  ExtractImagesResponse,
  ExtractedImageItem,
  GoogleMode,
  SiteViewerData,
} from './types/gallery';
import {
  buildGoogleEmbedUrl,
  buildGoogleExternalUrl,
  looksLikeWebsiteUrl,
  resolveInputToTarget,
} from './utils/urlSafety';
import { TopBar } from './components/TopBar';
import { ExtractedImagesView } from './components/ExtractedImagesView';
import { BlockedSiteViewer } from './components/BlockedSiteViewer';
import { MobileAppModal } from './components/MobileAppModal';
import {
  ImgbbUploadModal,
  type ImgbbBatchSummary,
  type ImgbbFolderBatchConfig,
} from './components/ImgbbUploadModal';
import {
  PixivFilesFoldersModal,
  type PendingAutoFolderDraft,
} from './components/PixivFilesFoldersModal';
import { AppSettingsModal } from './components/AppSettingsModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AiHumanCursorOverlay } from './components/AiHumanCursorOverlay';
import {
  humanClickElement,
  resetHumanCursor,
  runSmartCursorTour,
  scheduleHideHumanCursor,
} from './utils/aiHumanActor';
import { BottomTabBar } from './components/BottomTabBar';
import { TabGroupModal } from './components/TabGroupModal';
import {
  TabSwitcherModal,
  type TabPreviewMeta,
} from './components/TabSwitcherModal';
import { BrowserMenuSheet } from './components/BrowserMenuSheet';
import {
  ContextActionMenu,
  type ContextMenuTarget,
} from './components/ContextActionMenu';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  buildProxyImageUrl,
  downloadExtractedImage,
} from './utils/imageDownload';
import {
  MAX_AI_CLEANED_LOG,
  buildGoogleHistoryTitle,
  isUrlBookmarked,
  loadAiAutoCleanFromStorage,
  loadAiCleanSpeedFromStorage,
  loadAiCleanedLogFromStorage,
  loadAiPageDirectionFromStorage,
  loadAiPageSpeedFromStorage,
  loadBookmarksFromStorage,
  loadHistoryFromStorage,
  loadRecentClosedFromStorage,
  parseGoogleSearchUrl,
  pushRecentlyClosedTab,
  recordHistoryEntry,
  removeBookmark,
  saveAiAutoCleanToStorage,
  saveAiCleanSpeedToStorage,
  saveAiCleanedLogToStorage,
  saveAiPageDirectionToStorage,
  saveAiPageSpeedToStorage,
  saveBookmarksToStorage,
  saveHistoryToStorage,
  saveRecentClosedFromStorage,
  toggleBookmark,
  type AiAutoPageDirection,
  type AiCleanedRecord,
  type BrowserBookmarkItem,
  type BrowserHistoryEntry,
  type RecentlyClosedTabEntry,
} from './utils/browserData';
import {
  clampAiDeleteSpeedMs,
  clampAiPageSpeedMs,
  formatCountdownSeconds,
  getAiSpeedLabelAr,
  type AiLiveTimerState,
} from './utils/pixivBookmarksCleaner';
import {
  loadUserSettingsFromStorage,
  saveUserSettingsToStorage,
  type UserAppSettings,
} from './utils/appSettings';
import {
  buildImgbbAlbumPayloadFromFolder,
  extractBestQualityPostImages,
  isImgbbUserProfileUrl,
  loadAiAutoFolderEnabled,
  loadAiAutoImgbbAlbumEnabled,
  loadAiAutoMode,
  loadImgbbProfileUrl,
  loadPixivFoldersFromStorage,
  saveAiAutoFolderEnabled,
  saveAiAutoImgbbAlbumEnabled,
  saveAiAutoMode,
  saveImgbbProfileUrl,
  savePixivFoldersToStorage,
  updatePixivFolderTags,
  type AiAutoMode,
  type PixivSmartFolder,
} from './utils/pixivAutoFolder';
import {
  createImgbbAlbum,
  createImgbbBatchQueue,
  findExistingImgbbAlbumForFolder,
  loadImgbbAlbumsFromStorage,
  saveImgbbAlbumsToStorage,
  summarizeImgbbBatchProgress,
  updateImgbbAlbum,
} from './utils/imgbbClient';
import {
  resolveEnglishFolderTitle,
  sanitizeEnglishVisionTags,
  selectRepresentativeImageUrls,
} from './utils/aiImageTags';
import {
  buildEnglishCustomFilenamePrefix,
  resolveLinkedToggleFlags,
  resolvePostBatchAction,
} from './utils/aiAutomationPipeline';
import { loadImgbbHistoryFromStorage } from './utils/appSettings';
import {
  addNewTab,
  assignTabToGroup,
  closeTab,
  createTabGroup,
  deleteTabGroup,
  deriveTabTitle,
  isImgbbHostUrl,
  isPixivHostUrl,
  loadTabsWorkspaceFromStorage,
  renameTabGroup,
  resolveOpenOrSwitchImgbbTabAction,
  resolveSwitchBackToPixivTabAction,
  restoreClosedTab,
  saveTabsWorkspaceToStorage,
  switchActiveTab,
  toggleGroupCollapsed,
  updateTabNavigation,
  type BrowserTab,
  type BrowserTabsWorkspace,
  type TabGroupColor,
} from './utils/browserTabs';

interface TabScanState {
  scanning: boolean;
  foundImages: ExtractedImageItem[];
  scannedPageTitle: string;
  scannedPageUrl: string;
  frameBlocked: boolean;
  siteViewer?: SiteViewerData;
  extractError: string | null;
  hasScannedSite: boolean;
  hasOpenedSelectionScan: boolean;
  reloadNonce: number;
}

const EMPTY_SCAN_STATE: TabScanState = {
  scanning: false,
  foundImages: [],
  scannedPageTitle: '',
  scannedPageUrl: '',
  frameBlocked: false,
  siteViewer: undefined,
  extractError: null,
  hasScannedSite: false,
  hasOpenedSelectionScan: false,
  reloadNonce: 0,
};

export default function App() {
  const [userSettings, setUserSettings] = useState<UserAppSettings>(() =>
    loadUserSettingsFromStorage(),
  );
  const [workspace, setWorkspace] = useState<BrowserTabsWorkspace>(() =>
    loadTabsWorkspaceFromStorage(loadUserSettingsFromStorage().defaultGoogleMode),
  );
  const [tabScans, setTabScans] = useState<Record<string, TabScanState>>({});

  const [isSelectionOpen, setIsSelectionOpen] = useState(false);
  const [isMobileAppModalOpen, setIsMobileAppModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isTabSwitcherOpen, setIsTabSwitcherOpen] = useState(false);
  const [isBrowserMenuOpen, setIsBrowserMenuOpen] = useState(false);
  const [contextMenuTarget, setContextMenuTarget] =
    useState<ContextMenuTarget | null>(null);
  const [isFindBarOpen, setIsFindBarOpen] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [toastNotice, setToastNotice] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<BrowserBookmarkItem[]>(() =>
    loadBookmarksFromStorage(),
  );
  const [history, setHistory] = useState<BrowserHistoryEntry[]>(() =>
    loadHistoryFromStorage(),
  );
  const [recentClosed, setRecentClosed] = useState<RecentlyClosedTabEntry[]>(() =>
    loadRecentClosedFromStorage(),
  );
  const [aiAutoCleanEnabled, setAiAutoCleanEnabled] = useState<boolean>(() =>
    loadAiAutoCleanFromStorage(),
  );
  const [aiPageDirection, setAiPageDirection] = useState<AiAutoPageDirection>(() =>
    loadAiPageDirectionFromStorage(),
  );
  const [aiDeleteSpeed, setAiDeleteSpeed] = useState<number>(() =>
    loadAiCleanSpeedFromStorage(),
  );
  const [aiPageSpeed, setAiPageSpeed] = useState<number>(() =>
    loadAiPageSpeedFromStorage(),
  );
  const [aiTimerState, setAiTimerState] = useState<AiLiveTimerState>({
    phase: 'idle',
    remainingMs: 0,
    totalMs: 0,
    pendingCount: 0,
  });
  const [aiCleanedLog, setAiCleanedLog] = useState<AiCleanedRecord[]>(() =>
    loadAiCleanedLogFromStorage(),
  );
  const [aiAutoMode, setAiAutoMode] = useState<AiAutoMode>(() =>
    loadAiAutoMode(),
  );
  const [aiAutoFolderEnabled, setAiAutoFolderEnabled] = useState<boolean>(() =>
    loadAiAutoFolderEnabled(),
  );
  const [aiAutoImgbbAlbumEnabled, setAiAutoImgbbAlbumEnabled] = useState<boolean>(
    () => loadAiAutoImgbbAlbumEnabled(),
  );
  const [imgbbProfileUrl, setImgbbProfileUrl] = useState<string>(() =>
    loadImgbbProfileUrl(),
  );
  const [pixivFolders, setPixivFolders] = useState<PixivSmartFolder[]>(() =>
    loadPixivFoldersFromStorage(),
  );
  const [isFilesModalOpen, setIsFilesModalOpen] = useState(false);
  const [autoTaggingFolderId, setAutoTaggingFolderId] = useState<string | null>(
    null,
  );
  const [pendingAutoFolderDraft, setPendingAutoFolderDraft] =
    useState<PendingAutoFolderDraft | null>(null);
  const [autoGalleryDownloadState, setAutoGalleryDownloadState] = useState<{
    active: boolean;
    customPrefix: string;
  }>({ active: false, customPrefix: '' });
  const [smartCursorTaskState, setSmartCursorTaskState] = useState<{
    label: string;
    progressPct: number | null;
  } | null>(null);
  const smartCursorTourCancelRef = useRef(false);
  const [tabNavStacks, setTabNavStacks] = useState<
    Record<string, { urls: string[]; index: number }>
  >({});
  const [lastClosedSnapshot, setLastClosedSnapshot] = useState<{
    tab: BrowserTab;
    index: number;
  } | null>(null);
  const [tabGroupModalState, setTabGroupModalState] = useState<{
    open: boolean;
    targetTabId?: string;
  }>({ open: false });
  const [imgbbModalState, setImgbbModalState] = useState<{
    open: boolean;
    imageUrl?: string;
    title?: string;
    initialTab?: 'upload' | 'albums';
    initialAlbumId?: string;
    initialAlbumNotice?: string;
    batchUpload?: ImgbbFolderBatchConfig;
  }>({ open: false });

  const activeTab = useMemo(
    () =>
      workspace.tabs.find((t) => t.id === workspace.activeTabId) ??
      workspace.tabs[0],
    [workspace],
  );
  const activeScan = tabScans[activeTab.id] ?? EMPTY_SCAN_STATE;
  const mode = activeTab.mode;
  const queryInput = activeTab.queryInput;

  const workspaceRef = useRef<BrowserTabsWorkspace>(workspace);
  const originPixivTabIdRef = useRef<string | null>(null);

  useEffect(() => {
    workspaceRef.current = workspace;
    saveTabsWorkspaceToStorage(workspace);
  }, [workspace]);

  useEffect(() => {
    saveBookmarksToStorage(bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    saveHistoryToStorage(history);
  }, [history]);

  useEffect(() => {
    saveRecentClosedFromStorage(recentClosed);
  }, [recentClosed]);

  useEffect(() => {
    saveAiAutoCleanToStorage(aiAutoCleanEnabled);
  }, [aiAutoCleanEnabled]);

  useEffect(() => {
    saveAiPageDirectionToStorage(aiPageDirection);
  }, [aiPageDirection]);

  useEffect(() => {
    saveAiCleanSpeedToStorage(aiDeleteSpeed);
  }, [aiDeleteSpeed]);

  useEffect(() => {
    saveAiPageSpeedToStorage(aiPageSpeed);
  }, [aiPageSpeed]);

  useEffect(() => {
    saveAiCleanedLogToStorage(aiCleanedLog);
  }, [aiCleanedLog]);

  useEffect(() => {
    saveAiAutoMode(aiAutoMode);
  }, [aiAutoMode]);

  useEffect(() => {
    saveAiAutoFolderEnabled(aiAutoFolderEnabled);
  }, [aiAutoFolderEnabled]);

  useEffect(() => {
    saveAiAutoImgbbAlbumEnabled(aiAutoImgbbAlbumEnabled);
  }, [aiAutoImgbbAlbumEnabled]);

  useEffect(() => {
    saveImgbbProfileUrl(imgbbProfileUrl);
  }, [imgbbProfileUrl]);

  useEffect(() => {
    savePixivFoldersToStorage(pixivFolders);
  }, [pixivFolders]);

  // Automatically remember user's personal https://<username>.imgbb.com/ profile URL when opened
  useEffect(() => {
    const candidate = activeTab.url || '';
    if (isImgbbUserProfileUrl(candidate) && candidate !== imgbbProfileUrl) {
      setImgbbProfileUrl(candidate);
    }
  }, [activeTab.url, imgbbProfileUrl]);

  const handleUpdateSettings = useCallback((next: UserAppSettings) => {
    setUserSettings(next);
    saveUserSettingsToStorage(next);
  }, []);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const scanAbortsRef = useRef<Map<string, AbortController>>(new Map());
  const lastOpenedUrlByTabRef = useRef<Map<string, string | null>>(new Map());
  const restoredScanAttemptedRef = useRef<Set<string>>(new Set());
  const lastAutoFolderArtworkKeyRef = useRef<string | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const tabsRef = useRef<BrowserTab[]>(workspace.tabs);
  tabsRef.current = workspace.tabs;

  const showToast = useCallback((msg: string) => {
    setToastNotice(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastNotice(null);
    }, 3200);
  }, []);

  useEffect(() => {
    const aborts = scanAbortsRef.current;
    return () => {
      aborts.forEach((ctrl) => ctrl.abort());
      aborts.clear();
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const externalUrl = useMemo(() => {
    if (activeTab.kind === 'website') {
      return activeScan.scannedPageUrl || activeTab.url;
    }
    return buildGoogleExternalUrl(queryInput, mode);
  }, [activeTab.kind, activeTab.url, activeScan.scannedPageUrl, queryInput, mode]);

  const updateTabScan = useCallback(
    (tabId: string, updater: (prev: TabScanState) => TabScanState) => {
      setTabScans((prev) => {
        const current = prev[tabId] ?? EMPTY_SCAN_STATE;
        return {
          ...prev,
          [tabId]: updater(current),
        };
      });
    },
    [],
  );

  const scanWebsiteForImages = useCallback(
    async (websiteUrl: string, targetTabId: string) => {
      scanAbortsRef.current.get(targetTabId)?.abort();
      const controller = new AbortController();
      scanAbortsRef.current.set(targetTabId, controller);

      updateTabScan(targetTabId, (prev) => ({
        ...prev,
        scanning: true,
        foundImages: [],
        scannedPageTitle: '',
        scannedPageUrl: websiteUrl,
        frameBlocked: false,
        siteViewer: undefined,
        extractError: null,
        hasScannedSite: false,
        hasOpenedSelectionScan: false,
      }));
      setIsSelectionOpen(false);

      try {
        const res = await fetch(
          `/api/extract-images?url=${encodeURIComponent(websiteUrl)}`,
          { signal: controller.signal },
        );

        if (!res.ok) {
          const errData = (await res.json().catch(() => null)) as
            | { error?: string }
            | null;
          throw new Error(errData?.error ?? 'تعذر فحص الصور في هذا الموقع.');
        }

        const data = (await res.json()) as ExtractImagesResponse;
        if (controller.signal.aborted) return;

        const cleanPageTitle = data.pageTitle || '';
        const cleanPageUrl = data.pageUrl || websiteUrl;

        updateTabScan(targetTabId, (prev) => ({
          ...prev,
          foundImages: Array.isArray(data.images) ? data.images : [],
          scannedPageTitle: cleanPageTitle,
          scannedPageUrl: cleanPageUrl,
          frameBlocked: Boolean(data.frameBlocked),
          siteViewer: data.siteViewer,
          hasScannedSite: true,
          hasOpenedSelectionScan: false,
        }));

        if (cleanPageTitle) {
          setWorkspace((ws) =>
            updateTabNavigation(ws, targetTabId, {
              title: deriveTabTitle({
                kind: 'website',
                url: cleanPageUrl,
                mode: 'web',
                pageTitle: cleanPageTitle,
              }),
            }),
          );
        }

        const firstExtracted = Array.isArray(data.images)
          ? data.images[0]
          : undefined;
        const feedThumbItem =
          data.siteViewer?.kind === 'pixiv-feed'
            ? data.siteViewer.items.find(
                (it) => !it.isDeletedOrPrivate && Boolean(it.thumbUrl),
              )
            : undefined;
        const historyThumb =
          firstExtracted?.previewUrl ||
          firstExtracted?.url ||
          feedThumbItem?.thumbUrl;
        const historyThumbProxy = Boolean(
          firstExtracted ? firstExtracted.requiresProxyPreview : feedThumbItem,
        );

        const tabObj = tabsRef.current.find((t) => t.id === targetTabId);
        if (!tabObj?.incognito) {
          setHistory((prev) =>
            recordHistoryEntry(prev, {
              title: cleanPageTitle || cleanPageUrl,
              url: cleanPageUrl,
              incognito: false,
              thumbnailUrl: historyThumb,
              requiresProxyPreview: historyThumbProxy,
            }),
          );
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        updateTabScan(targetTabId, (prev) => ({
          ...prev,
          foundImages: [],
          frameBlocked: false,
          siteViewer: undefined,
          hasScannedSite: true,
          extractError:
            err instanceof Error
              ? err.message
              : 'تعذر فحص الصور في هذا الموقع.',
        }));
      } finally {
        if (!controller.signal.aborted) {
          updateTabScan(targetTabId, (prev) => ({
            ...prev,
            scanning: false,
          }));
        }
      }
    },
    [updateTabScan],
  );

  const handleDiscoverImagesOnDemand = useCallback(
    async (
      websiteUrl: string,
      targetTabId: string,
    ): Promise<ExtractedImageItem[]> => {
      try {
        const res = await fetch(
          `/api/extract-images?url=${encodeURIComponent(websiteUrl)}&allQualities=1`,
        );
        if (!res.ok) {
          return tabScans[targetTabId]?.foundImages ?? [];
        }
        const data = (await res.json()) as ExtractImagesResponse;
        const images = Array.isArray(data.images) ? data.images : [];
        updateTabScan(targetTabId, (prev) => ({
          ...prev,
          foundImages: images,
          scannedPageTitle: data.pageTitle || prev.scannedPageTitle,
          scannedPageUrl: data.pageUrl || prev.scannedPageUrl || websiteUrl,
          frameBlocked:
            typeof data.frameBlocked === 'boolean'
              ? data.frameBlocked
              : prev.frameBlocked,
          siteViewer: data.siteViewer ?? prev.siteViewer,
          hasScannedSite: true,
          hasOpenedSelectionScan: true,
        }));
        return images;
      } catch {
        const fallback = tabScans[targetTabId]?.foundImages ?? [];
        updateTabScan(targetTabId, (prev) => ({
          ...prev,
          hasOpenedSelectionScan: true,
        }));
        return fallback;
      }
    },
    [tabScans, updateTabScan],
  );

  const handleOpenSelectionWithDeepScan = useCallback(() => {
    if (activeTab.kind !== 'website') return;
    setIsSelectionOpen(true);
  }, [activeTab.kind]);

  // Trigger scan when restoring an active website tab that hasn't been scanned yet in this session
  useEffect(() => {
    if (
      activeTab.kind === 'website' &&
      !activeScan.hasScannedSite &&
      !activeScan.scanning &&
      !restoredScanAttemptedRef.current.has(activeTab.id)
    ) {
      restoredScanAttemptedRef.current.add(activeTab.id);
      lastOpenedUrlByTabRef.current.set(activeTab.id, activeTab.url);
      void scanWebsiteForImages(activeTab.url, activeTab.id);
    }
  }, [
    activeTab.id,
    activeTab.kind,
    activeTab.url,
    activeScan.hasScannedSite,
    activeScan.scanning,
    scanWebsiteForImages,
  ]);

  const navigateFromInput = useCallback(
    (
      rawInput: string,
      currentMode: GoogleMode,
      force = false,
      targetTabId = activeTab.id,
    ) => {
      const resolved = resolveInputToTarget(rawInput, currentMode);
      if (
        !force &&
        resolved.kind === 'website' &&
        lastOpenedUrlByTabRef.current.get(targetTabId) === resolved.url
      ) {
        return;
      }

      if (resolved.kind === 'website') {
        lastOpenedUrlByTabRef.current.set(targetTabId, resolved.url);
        restoredScanAttemptedRef.current.add(targetTabId);
        const derivedTitle = deriveTabTitle({
          queryInput: rawInput,
          kind: 'website',
          url: resolved.url,
          mode: currentMode,
        });
        const targetTab = tabsRef.current.find((t) => t.id === targetTabId);
        if (!targetTab?.incognito) {
          setHistory((prev) =>
            recordHistoryEntry(prev, {
              title: derivedTitle,
              url: resolved.url,
              incognito: false,
            }),
          );
        }
        setTabNavStacks((prev) => {
          const cur = prev[targetTabId] ?? { urls: [], index: -1 };
          const sliced = cur.urls.slice(0, cur.index + 1);
          if (sliced[sliced.length - 1] === resolved.url) return prev;
          const nextUrls = [...sliced, resolved.url];
          return {
            ...prev,
            [targetTabId]: { urls: nextUrls, index: nextUrls.length - 1 },
          };
        });
        setWorkspace((ws) =>
          updateTabNavigation(ws, targetTabId, {
            kind: 'website',
            url: resolved.url,
            queryInput: rawInput,
            mode: currentMode,
            title: derivedTitle,
          }),
        );
        updateTabScan(targetTabId, (prev) => ({
          ...prev,
          reloadNonce: prev.reloadNonce + 1,
        }));
        void scanWebsiteForImages(resolved.url, targetTabId);
      } else {
        lastOpenedUrlByTabRef.current.set(targetTabId, null);
        scanAbortsRef.current.get(targetTabId)?.abort();
        const targetTab = tabsRef.current.find((t) => t.id === targetTabId);
        if (!targetTab?.incognito && (rawInput.trim().length > 0 || force)) {
          setHistory((prev) =>
            recordHistoryEntry(prev, {
              title: buildGoogleHistoryTitle(rawInput, currentMode),
              url: buildGoogleExternalUrl(rawInput, currentMode),
              incognito: false,
            }),
          );
        }
        setWorkspace((ws) =>
          updateTabNavigation(ws, targetTabId, {
            kind: 'google',
            url: resolved.url,
            queryInput: rawInput,
            mode: currentMode,
            title: deriveTabTitle({
              queryInput: rawInput,
              kind: 'google',
              url: resolved.url,
              mode: currentMode,
            }),
          }),
        );
        updateTabScan(targetTabId, (prev) => ({
          ...EMPTY_SCAN_STATE,
          reloadNonce: prev.reloadNonce + 1,
        }));
        setIsSelectionOpen(false);
      }
    },
    [activeTab.id, scanWebsiteForImages, updateTabScan],
  );

  // Auto-open website URLs directly when enabled in user settings
  useEffect(() => {
    if (!userSettings.autoOpenPastedUrl) {
      return;
    }
    const trimmed = queryInput.trim();
    if (!looksLikeWebsiteUrl(trimmed)) {
      return;
    }

    const currentTabId = activeTab.id;
    const currentMode = activeTab.mode;
    const timer = window.setTimeout(() => {
      navigateFromInput(trimmed, currentMode, false, currentTabId);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [
    queryInput,
    activeTab.id,
    activeTab.mode,
    userSettings.autoOpenPastedUrl,
    navigateFromInput,
  ]);

  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      navigateFromInput(queryInput, mode, true, activeTab.id);
    },
    [queryInput, mode, activeTab.id, navigateFromInput],
  );

  const handleSelectMode = useCallback(
    (nextMode: GoogleMode) => {
      const targetTabId = activeTab.id;
      lastOpenedUrlByTabRef.current.set(targetTabId, null);
      scanAbortsRef.current.get(targetTabId)?.abort();

      const queryForGoogle = activeTab.kind === 'website' ? '' : queryInput;
      const nextUrl = buildGoogleEmbedUrl(queryForGoogle, nextMode);
      const targetTab = tabsRef.current.find((t) => t.id === targetTabId);
      if (!targetTab?.incognito) {
        setHistory((prev) =>
          recordHistoryEntry(prev, {
            title: buildGoogleHistoryTitle(queryForGoogle, nextMode),
            url: buildGoogleExternalUrl(queryForGoogle, nextMode),
            incognito: false,
          }),
        );
      }

      setWorkspace((ws) =>
        updateTabNavigation(ws, targetTabId, {
          kind: 'google',
          mode: nextMode,
          queryInput: queryForGoogle,
          url: nextUrl,
          title: deriveTabTitle({
            queryInput: queryForGoogle,
            kind: 'google',
            url: nextUrl,
            mode: nextMode,
          }),
        }),
      );
      updateTabScan(targetTabId, (prev) => ({
        ...EMPTY_SCAN_STATE,
        reloadNonce: prev.reloadNonce + 1,
      }));
      setIsSelectionOpen(false);
    },
    [activeTab.id, activeTab.kind, queryInput, updateTabScan],
  );

  const handleReload = useCallback(() => {
    const targetTabId = activeTab.id;
    updateTabScan(targetTabId, (prev) => ({
      ...prev,
      reloadNonce: prev.reloadNonce + 1,
    }));
    if (activeTab.kind === 'website') {
      void scanWebsiteForImages(activeTab.url, targetTabId);
    }
  }, [activeTab.id, activeTab.kind, activeTab.url, scanWebsiteForImages, updateTabScan]);

  const handleNewTab = useCallback(
    (groupId?: string | null, incognito = false) => {
      setIsSelectionOpen(false);
      setWorkspace((ws) =>
        addNewTab(ws, userSettings.defaultGoogleMode, {
          groupId: groupId ?? null,
          incognito,
          title: incognito ? 'تبويب متخفي' : undefined,
        }),
      );
    },
    [userSettings.defaultGoogleMode],
  );

  const handleOpenUrlInNewTab = useCallback(
    (
      url: string,
      options?: { inGroup?: boolean; incognito?: boolean; title?: string },
    ) => {
      const resolved = resolveInputToTarget(url, mode);
      let targetGroupId: string | null = null;
      let nextWsSnapshot: BrowserTabsWorkspace | null = null;

      setWorkspace((ws) => {
        let baseWs = ws;
        if (options?.inGroup) {
          const curActive = baseWs.tabs.find((t) => t.id === baseWs.activeTabId);
          if (curActive?.groupId && baseWs.groups.some((g) => g.id === curActive.groupId)) {
            targetGroupId = curActive.groupId;
          } else {
            const created = createTabGroup(
              baseWs,
              'مجموعة التصفح',
              'blue',
              curActive?.id ?? null,
            );
            baseWs = created.workspace;
            targetGroupId = created.group.id;
          }
        }
        const added = addNewTab(baseWs, userSettings.defaultGoogleMode, {
          groupId: targetGroupId,
          kind: resolved.kind,
          url: resolved.url,
          queryInput: url,
          mode,
          title: options?.title,
          incognito: options?.incognito,
        });
        nextWsSnapshot = added;
        return added;
      });

      window.setTimeout(() => {
        const createdTab = nextWsSnapshot?.tabs.find(
          (t) => t.id === nextWsSnapshot?.activeTabId,
        );
        if (createdTab && !createdTab.incognito) {
          if (createdTab.kind === 'website') {
            setHistory((prev) =>
              recordHistoryEntry(prev, {
                title: createdTab.title || createdTab.url,
                url: createdTab.url,
                incognito: false,
              }),
            );
            lastOpenedUrlByTabRef.current.set(createdTab.id, createdTab.url);
            restoredScanAttemptedRef.current.add(createdTab.id);
            void scanWebsiteForImages(createdTab.url, createdTab.id);
          } else {
            setHistory((prev) =>
              recordHistoryEntry(prev, {
                title: buildGoogleHistoryTitle(url, mode),
                url: buildGoogleExternalUrl(url, mode),
                incognito: false,
              }),
            );
          }
        }
      }, 0);
    },
    [mode, scanWebsiteForImages, userSettings.defaultGoogleMode],
  );

  const handleSelectTab = useCallback((tabId: string) => {
    setIsSelectionOpen(false);
    setWorkspace((ws) => switchActiveTab(ws, tabId));
  }, []);

  const handleOpenOrSwitchToImgbbTab = useCallback(
    (requestedUrl?: string) => {
      const ws = workspaceRef.current;
      const currentActive =
        ws.tabs.find((t) => t.id === ws.activeTabId) ?? ws.tabs[0];
      if (currentActive && isPixivHostUrl(currentActive.url)) {
        originPixivTabIdRef.current = currentActive.id;
      }

      const rawTarget = (
        requestedUrl ||
        imgbbProfileUrl ||
        'https://imgbb.com/'
      ).trim();
      const action = resolveOpenOrSwitchImgbbTabAction(ws, rawTarget);

      void (async () => {
        if (action.action === 'switch') {
          if (action.expandGroupId) {
            const grpHeader = document.querySelector(
              `[data-testid="tab-group-header-${action.expandGroupId}"]`,
            );
            if (grpHeader) {
              await humanClickElement(grpHeader, {
                label: 'فتح مجموعة تبويب ImgBB...',
                moveDurationMs: 220,
                pressDurationMs: 120,
                dispatchClick: false,
                scrollIntoView: false,
              });
            }
            setWorkspace((curr) => {
              const targetGrp = curr.groups.find(
                (g) => g.id === action.expandGroupId,
              );
              return targetGrp?.collapsed
                ? toggleGroupCollapsed(curr, action.expandGroupId!)
                : curr;
            });
            await new Promise((r) => window.setTimeout(r, 140));
          }

          const tabEl = document.querySelector(
            `[data-testid="bottom-tab-${action.tabId}"]`,
          );
          if (tabEl) {
            await humanClickElement(tabEl, {
              label: 'الانتقال إلى تبويب ImgBB المفتوح...',
              moveDurationMs: 220,
              pressDurationMs: 120,
              dispatchClick: false,
              scrollIntoView: false,
            });
          }

          handleSelectTab(action.tabId);
          if (action.shouldNavigate) {
            navigateFromInput(action.targetUrl, mode, true, action.tabId);
          }
          showToast('تم الانتقال إلى تبويب ImgBB المفتوح دون تغيير صفحة Pixiv');
          scheduleHideHumanCursor(500);
          return;
        }

        const addBtn =
          (action.groupId
            ? document.querySelector(
                `[data-testid="group-add-tab-${action.groupId}"]`,
              )
            : null) ?? document.querySelector('[data-testid="bottom-new-tab-btn"]');
        if (addBtn) {
          await humanClickElement(addBtn, {
            label: 'فتح تبويب جديد لموقع ImgBB...',
            moveDurationMs: 220,
            pressDurationMs: 120,
            dispatchClick: false,
            scrollIntoView: false,
          });
        }

        handleOpenUrlInNewTab(action.targetUrl, {
          inGroup: Boolean(action.groupId),
          title: 'ImgBB',
        });
        showToast('لم يوجد تبويب ImgBB — تم فتح تبويب جديد دون تغيير صفحة Pixiv');
        scheduleHideHumanCursor(500);
      })();
    },
    [
      handleOpenUrlInNewTab,
      handleSelectTab,
      imgbbProfileUrl,
      mode,
      navigateFromInput,
      showToast,
    ],
  );

  const handleSwitchToPixivTabAndNavigate = useCallback(
    (nextUrl: string) => {
      const ws = workspaceRef.current;
      const action = resolveSwitchBackToPixivTabAction(
        ws,
        originPixivTabIdRef.current,
        nextUrl,
      );

      void (async () => {
        if (action.action === 'switch') {
          if (action.expandGroupId) {
            const grpHeader = document.querySelector(
              `[data-testid="tab-group-header-${action.expandGroupId}"]`,
            );
            if (grpHeader) {
              await humanClickElement(grpHeader, {
                label: 'فتح مجموعة تبويب Pixiv...',
                moveDurationMs: 200,
                pressDurationMs: 110,
                dispatchClick: false,
                scrollIntoView: false,
              });
            }
            setWorkspace((curr) => {
              const targetGrp = curr.groups.find(
                (g) => g.id === action.expandGroupId,
              );
              return targetGrp?.collapsed
                ? toggleGroupCollapsed(curr, action.expandGroupId!)
                : curr;
            });
            await new Promise((r) => window.setTimeout(r, 140));
          }

          const tabEl = document.querySelector(
            `[data-testid="bottom-tab-${action.tabId}"]`,
          );
          if (tabEl) {
            await humanClickElement(tabEl, {
              label: 'العودة إلى تبويب Pixiv...',
              moveDurationMs: 200,
              pressDurationMs: 110,
              dispatchClick: false,
              scrollIntoView: false,
            });
          }

          handleSelectTab(action.tabId);
          if (action.shouldNavigate) {
            navigateFromInput(action.targetUrl, mode, true, action.tabId);
          }
          scheduleHideHumanCursor(500);
          return;
        }

        if (action.targetUrl) {
          handleOpenUrlInNewTab(action.targetUrl, {
            inGroup: Boolean(action.groupId),
            title: 'Pixiv',
          });
        }
        scheduleHideHumanCursor(500);
      })();
    },
    [handleOpenUrlInNewTab, handleSelectTab, mode, navigateFromInput],
  );

  const handleCloseTab = useCallback(
    (tabId: string) => {
      const closedIdx = workspace.tabs.findIndex((t) => t.id === tabId);
      const closedTarget = closedIdx >= 0 ? workspace.tabs[closedIdx] : null;
      if (closedTarget) {
        if (!closedTarget.incognito) {
          setRecentClosed((prev) => pushRecentlyClosedTab(prev, closedTarget));
        }
        setLastClosedSnapshot({ tab: closedTarget, index: closedIdx });
        if (undoTimerRef.current !== null) {
          window.clearTimeout(undoTimerRef.current);
        }
        undoTimerRef.current = window.setTimeout(() => {
          setLastClosedSnapshot(null);
        }, 6500);
      }

      scanAbortsRef.current.get(tabId)?.abort();
      scanAbortsRef.current.delete(tabId);
      lastOpenedUrlByTabRef.current.delete(tabId);
      restoredScanAttemptedRef.current.delete(tabId);

      setTabScans((prev) => {
        if (!(tabId in prev)) return prev;
        const copy = { ...prev };
        delete copy[tabId];
        return copy;
      });

      if (tabId === activeTab.id) {
        setIsSelectionOpen(false);
      }

      setWorkspace((ws) => closeTab(ws, tabId, userSettings.defaultGoogleMode));
    },
    [activeTab.id, userSettings.defaultGoogleMode, workspace.tabs],
  );

  const activeNavStack = tabNavStacks[activeTab.id];
  const canGoBackInTab = Boolean(activeNavStack && activeNavStack.index > 0);
  const canGoForwardInTab = Boolean(
    activeNavStack && activeNavStack.index < activeNavStack.urls.length - 1,
  );

  const handleStepNavHistory = useCallback(
    (delta: -1 | 1) => {
      const stack = tabNavStacks[activeTab.id];
      if (!stack) return;
      const nextIdx = stack.index + delta;
      if (nextIdx < 0 || nextIdx >= stack.urls.length) return;
      const targetUrl = stack.urls[nextIdx];
      setTabNavStacks((prev) => ({
        ...prev,
        [activeTab.id]: { ...stack, index: nextIdx },
      }));
      lastOpenedUrlByTabRef.current.set(activeTab.id, targetUrl);
      if (!activeTab.incognito) {
        setHistory((prev) =>
          recordHistoryEntry(prev, {
            title: deriveTabTitle({
              kind: 'website',
              url: targetUrl,
              mode,
            }),
            url: targetUrl,
            incognito: false,
          }),
        );
      }
      setWorkspace((ws) =>
        updateTabNavigation(ws, activeTab.id, {
          kind: 'website',
          url: targetUrl,
          queryInput: targetUrl,
        }),
      );
      void scanWebsiteForImages(targetUrl, activeTab.id);
    },
    [activeTab.id, activeTab.incognito, mode, scanWebsiteForImages, tabNavStacks],
  );

  const activeBookmarked = useMemo(
    () => isUrlBookmarked(bookmarks, externalUrl),
    [bookmarks, externalUrl],
  );

  const handleToggleBookmark = useCallback(() => {
    const res = toggleBookmark(bookmarks, {
      title: activeScan.scannedPageTitle || activeTab.title,
      url: externalUrl,
    });
    setBookmarks(res.bookmarks);
    showToast(
      res.added
        ? 'تمت إضافة الصفحة إلى الإشارات المرجعية'
        : 'تمت إزالة الصفحة من الإشارات المرجعية',
    );
  }, [activeScan.scannedPageTitle, activeTab.title, bookmarks, externalUrl, showToast]);

  const handleClearBrowsingData = useCallback(() => {
    setHistory([]);
    setRecentClosed([]);
    setLastClosedSnapshot(null);
    showToast('تم حذف سجل التصفح والتبويبات المغلقة');
  }, [showToast]);

  const handleAiCleanedItem = useCallback(
    (record: { id: string; title: string; url: string; reason: string }) => {
      setAiCleanedLog((prev) => {
        if (prev.some((existing) => existing.id === record.id)) {
          return prev;
        }
        return [
          {
            ...record,
            cleanedAt: Date.now(),
          },
          ...prev,
        ].slice(0, MAX_AI_CLEANED_LOG);
      });
    },
    [],
  );

  const handleScanSavedBookmarksAi = useCallback(async (): Promise<{
    checked: number;
    removed: number;
    error?: string;
  }> => {
    if (bookmarks.length === 0) {
      return { checked: 0, removed: 0 };
    }
    try {
      const res = await fetch('/api/ai/check-bookmarks-health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookmarks: bookmarks.map((b) => ({ id: b.id, url: b.url })),
        }),
      });
      if (!res.ok) {
        return {
          checked: 0,
          removed: 0,
          error: 'تعذر فحص حالة الإشارات المرجعية حالياً.',
        };
      }
      const data = (await res.json()) as {
        results?: Array<{
          id: string;
          url: string;
          isDeletedOrPrivate: boolean;
          reason: string;
        }>;
      };
      const results = Array.isArray(data.results) ? data.results : [];
      const deadResults = results.filter((r) => r.isDeletedOrPrivate);
      if (deadResults.length > 0) {
        const deadIds = new Set(deadResults.map((r) => r.id));
        const removedItems = bookmarks.filter((b) => deadIds.has(b.id));
        setBookmarks((prev) => prev.filter((b) => !deadIds.has(b.id)));
        const reasonById = new Map(
          deadResults.map((r) => [r.id, r.reason]),
        );
        setAiCleanedLog((prev) => {
          const added: AiCleanedRecord[] = removedItems.map((item) => ({
            id: item.id,
            title: item.title,
            url: item.url,
            reason:
              reasonById.get(item.id) ??
              'عمل محذوف أو خاص في الإشارات المرجعية',
            cleanedAt: Date.now(),
          }));
          return [...added, ...prev].slice(0, MAX_AI_CLEANED_LOG);
        });
      }
      return { checked: results.length, removed: deadResults.length };
    } catch {
      return {
        checked: 0,
        removed: 0,
        error: 'تعذر الاتصال بالخادم لفحص الإشارات المرجعية.',
      };
    }
  }, [bookmarks]);

  const applyLinkedAutomationFlags = useCallback(
    (
      action: Parameters<typeof resolveLinkedToggleFlags>[1],
      onEnabledClean?: () => void,
    ) => {
      const { next, toastAr } = resolveLinkedToggleFlags(
        {
          aiAutoCleanEnabled,
          aiAutoFolderEnabled,
          aiAutoImgbbAlbumEnabled,
          aiAutoMode,
          aiPageDirection,
        },
        action,
      );
      setAiAutoCleanEnabled(next.aiAutoCleanEnabled);
      setAiAutoFolderEnabled(next.aiAutoFolderEnabled);
      setAiAutoImgbbAlbumEnabled(next.aiAutoImgbbAlbumEnabled);
      setAiAutoMode(next.aiAutoMode);
      setAiPageDirection(next.aiPageDirection);
      showToast(toastAr);
      if (next.aiAutoCleanEnabled && !aiAutoCleanEnabled) {
        onEnabledClean?.();
      }
    },
    [
      aiAutoCleanEnabled,
      aiAutoFolderEnabled,
      aiAutoImgbbAlbumEnabled,
      aiAutoMode,
      aiPageDirection,
      showToast,
    ],
  );

  const handleToggleAiAutoClean = useCallback(() => {
    applyLinkedAutomationFlags('toggle_auto_clean', () => {
      if (bookmarks.length > 0) {
        void handleScanSavedBookmarksAi().then((res) => {
          if (res.removed > 0) {
            showToast(`تمت إزالة ${res.removed} إشارة مرجعية محذوفة تلقائياً`);
          }
        });
      }
    });
  }, [
    applyLinkedAutomationFlags,
    bookmarks.length,
    handleScanSavedBookmarksAi,
    showToast,
  ]);

  const handleChangeAiAutoMode = useCallback((nextMode: AiAutoMode) => {
    setAiAutoMode(nextMode);
  }, []);

  const handleToggleAiAutoFolder = useCallback(() => {
    applyLinkedAutomationFlags('toggle_auto_folder');
  }, [applyLinkedAutomationFlags]);

  const handleToggleAllAiLinked = useCallback(() => {
    const isAllOn =
      aiAutoCleanEnabled && aiAutoFolderEnabled && aiAutoImgbbAlbumEnabled;
    applyLinkedAutomationFlags(
      isAllOn ? 'disable_all_linked' : 'enable_all_linked',
      () => {
        if (bookmarks.length > 0) {
          void handleScanSavedBookmarksAi().then((res) => {
            if (res.removed > 0) {
              showToast(`تمت إزالة ${res.removed} إشارة مرجعية محذوفة تلقائياً`);
            }
          });
        }
      },
    );
  }, [
    aiAutoCleanEnabled,
    aiAutoFolderEnabled,
    aiAutoImgbbAlbumEnabled,
    applyLinkedAutomationFlags,
    bookmarks.length,
    handleScanSavedBookmarksAi,
    showToast,
  ]);

  const buildCurrentPostFolderDraft = useCallback(
    (autoSubmitAfterTyping: boolean): PendingAutoFolderDraft | null => {
      const viewer = activeScan.siteViewer;
      const sourceUrl = activeScan.scannedPageUrl || activeTab.url || '';
      const bestImages = extractBestQualityPostImages(activeScan.foundImages);

      if (viewer?.kind === 'pixiv-artwork') {
        const rawTags = viewer.tags ?? [];
        const englishTags = sanitizeEnglishVisionTags(rawTags, 30);
        const englishTitle = resolveEnglishFolderTitle(
          viewer.title || activeScan.scannedPageTitle || '',
          rawTags,
          viewer.artworkId,
        );
        return {
          artworkId: viewer.artworkId,
          sourceUrl,
          extractedTitle: englishTitle,
          author: viewer.author,
          tags: englishTags,
          images: bestImages,
          autoSubmitAfterTyping,
        };
      }

      if (activeTab.kind === 'website' && bestImages.length > 0) {
        return {
          sourceUrl,
          extractedTitle: resolveEnglishFolderTitle(
            activeScan.scannedPageTitle || activeTab.title || '',
            [],
          ),
          tags: [],
          images: bestImages,
          autoSubmitAfterTyping,
        };
      }

      return null;
    },
    [activeScan.foundImages, activeScan.scannedPageTitle, activeScan.scannedPageUrl, activeScan.siteViewer, activeTab.kind, activeTab.title, activeTab.url],
  );

  const handleRunAiCreatePixivFolderNow = useCallback(() => {
    const viewer = activeScan.siteViewer;
    const rawTitle =
      viewer?.kind === 'pixiv-artwork'
        ? viewer.title || activeScan.scannedPageTitle || ''
        : activeScan.scannedPageTitle || activeTab.title || '';
    const rawTags = viewer?.kind === 'pixiv-artwork' ? viewer.tags || [] : [];
    const fallbackId = viewer?.kind === 'pixiv-artwork' ? viewer.artworkId : '';
    const customPrefix = buildEnglishCustomFilenamePrefix(
      rawTitle,
      rawTags,
      fallbackId,
    );

    if (activeTab.kind !== 'website' || activeScan.foundImages.length === 0) {
      showToast('افتح صفحة صور أو منشور Pixiv أولاً ثم اضغط زر التحميل');
      setIsFilesModalOpen(true);
      return;
    }

    setAutoGalleryDownloadState({ active: true, customPrefix });
    const downloadBtn = document.querySelector('[data-testid="floating-download-btn"]');
    if (downloadBtn) {
      void humanClickElement(downloadBtn, {
        label: 'فتح زر التحميل وعرض الصور...',
        moveDurationMs: 220,
        pressDurationMs: 120,
        dispatchClick: false,
        scrollIntoView: false,
      }).then(() => {
        setIsSelectionOpen(true);
      });
    } else {
      setIsSelectionOpen(true);
    }
  }, [
    activeScan.foundImages.length,
    activeScan.scannedPageTitle,
    activeScan.siteViewer,
    activeTab.kind,
    activeTab.title,
    showToast,
  ]);

  const handleAutoDownloadSequenceConsumed = useCallback(() => {
    setAutoGalleryDownloadState((prev) =>
      prev.active ? { active: false, customPrefix: prev.customPrefix } : prev,
    );
  }, []);

  // Auto-open the Download button & Gallery (NOT the folder-title dialog) on Pixiv artworks
  useEffect(() => {
    if (!aiAutoFolderEnabled) return;
    if (activeScan.scanning) return;
    const viewer = activeScan.siteViewer;
    if (viewer?.kind !== 'pixiv-artwork') return;
    const visitKey = `${activeTab.id}:${viewer.artworkId}:${activeScan.reloadNonce}`;
    if (lastAutoFolderArtworkKeyRef.current === visitKey) return;
    lastAutoFolderArtworkKeyRef.current = visitKey;

    const customPrefix = buildEnglishCustomFilenamePrefix(
      viewer.title || activeScan.scannedPageTitle || '',
      viewer.tags || [],
      viewer.artworkId,
    );

    void (async () => {
      const downloadBtn = document.querySelector('[data-testid="floating-download-btn"]');
      if (downloadBtn) {
        await humanClickElement(downloadBtn, {
          label: 'النقر على زر التحميل تلقائياً...',
          moveDurationMs: 240,
          pressDurationMs: 130,
          dispatchClick: false,
          scrollIntoView: false,
        });
      }
      setAutoGalleryDownloadState({ active: true, customPrefix });
      setIsSelectionOpen(true);
    })();
  }, [
    activeScan.reloadNonce,
    activeScan.scannedPageTitle,
    activeScan.scanning,
    activeScan.siteViewer,
    activeTab.id,
    aiAutoFolderEnabled,
  ]);

  const handleToggleAiAutoImgbbAlbum = useCallback(() => {
    applyLinkedAutomationFlags('toggle_imgbb_album');
  }, [applyLinkedAutomationFlags]);

  const handleImgbbBatchComplete = useCallback(
    (summary: ImgbbBatchSummary) => {
      const currentPageUrl = activeScan.scannedPageUrl || externalUrl || '';
      const decision = resolvePostBatchAction({
        aiAutoCleanEnabled,
        aiAutoFolderEnabled,
        aiAutoImgbbAlbumEnabled,
        aiPageDirection,
        uploadedCount: summary.uploaded,
        skippedCount: summary.skipped,
        failedCount: summary.failed,
        currentUrl: currentPageUrl,
      });

      showToast(decision.toastAr);
      if (!decision.shouldCloseModal) return;

      window.setTimeout(() => {
        setImgbbModalState((prev) => (prev.open ? { open: false } : prev));
        if (decision.action === 'advance_page' && decision.nextUrl) {
          handleSwitchToPixivTabAndNavigate(decision.nextUrl);
        }
      }, 900);
    },
    [
      activeScan.scannedPageUrl,
      aiAutoCleanEnabled,
      aiAutoFolderEnabled,
      aiAutoImgbbAlbumEnabled,
      aiPageDirection,
      externalUrl,
      handleSwitchToPixivTabAndNavigate,
      showToast,
    ],
  );

  const handleOpenImgbbWithFolder = useCallback(
    (folder: PixivSmartFolder) => {
      if (isPixivHostUrl(activeTab.url)) {
        originPixivTabIdRef.current = activeTab.id;
      }
      const payload = buildImgbbAlbumPayloadFromFolder(folder);
      const sourceFolderKey = folder.artworkId || folder.id;
      const existingAlbums = loadImgbbAlbumsFromStorage();
      const matched = findExistingImgbbAlbumForFolder(existingAlbums, {
        title: payload.albumName,
        sourceFolderKey,
      });
      let targetAlbumId: string;
      const reusedExistingAlbum = Boolean(matched);
      if (matched) {
        const updated = updateImgbbAlbum(existingAlbums, matched.id, {
          title: payload.albumName,
          description: payload.albumDescription,
          privacy: payload.privacy,
          imgbbAlbumUrl: imgbbProfileUrl || matched.imgbbAlbumUrl,
          sourceFolderKey,
        });
        saveImgbbAlbumsToStorage(updated);
        targetAlbumId = matched.id;
      } else {
        const created = createImgbbAlbum(existingAlbums, {
          title: payload.albumName,
          description: payload.albumDescription,
          privacy: payload.privacy,
          imgbbAlbumUrl: imgbbProfileUrl || undefined,
          sourceFolderKey,
        });
        saveImgbbAlbumsToStorage(created.albums);
        targetAlbumId = created.album.id;
      }

      const existingHistory = loadImgbbHistoryFromStorage();
      const batchPreview = createImgbbBatchQueue(
        folder.title,
        folder.images.map((img) => ({
          url: img.url,
          previewUrl: img.previewUrl,
          title: img.alt,
        })),
        existingHistory,
      );
      const previewSummary = summarizeImgbbBatchProgress(batchPreview);

      const candidateUrls = selectRepresentativeImageUrls(
        folder.images.map((img) => img.previewUrl ?? img.url),
        4,
      );

      let albumBannerText: string;
      if (folder.images.length === 0) {
        albumBannerText = reusedExistingAlbum
          ? `الألبوم "${payload.albumName}" موجود مسبقاً — تم تحديث وصفه بوسوم إنجليزية دون تكرار.`
          : `تم تجهيز ألبوم ImgBB بعنوان "${payload.albumName}" بوسوم إنجليزية مفصولة بفواصل.`;
      } else if (previewSummary.pending === 0 && previewSummary.skipped > 0) {
        albumBannerText = `الألبوم "${payload.albumName}" موجود مسبقاً وجميع صوره (${previewSummary.skipped} صورة) مرفوعة بالفعل على ImgBB — تم منع التكرار تلقائياً.`;
      } else if (previewSummary.skipped > 0) {
        albumBannerText = `${reusedExistingAlbum ? 'تم فتح الألبوم الموجود' : 'تم إنشاء ألبوم'} "${payload.albumName}" — جاري توليد الوسوم الإنجليزية للألبوم ورفع ${previewSummary.pending} صورة جديدة وتخطي ${previewSummary.skipped} مرفوعة مسبقاً...`;
      } else {
        albumBannerText = `${reusedExistingAlbum ? 'تم تحديث الألبوم الموجود' : 'تم إنشاء ألبوم'} "${payload.albumName}" — جاري توليد الوسوم الإنجليزية تلقائياً في وصف ImgBB ورفع ${folder.images.length} صورة...`;
      }

      setIsFilesModalOpen(false);
      setImgbbModalState({
        open: true,
        imageUrl: folder.images[0]?.url,
        title: payload.albumName,
        initialTab: 'albums',
        initialAlbumId: targetAlbumId,
        initialAlbumNotice: albumBannerText,
        batchUpload:
          folder.images.length > 0
            ? {
                folderTitle: folder.title,
                albumId: targetAlbumId,
                images: folder.images.map((img) => ({
                  url: img.url,
                  previewUrl: img.previewUrl,
                  title: img.alt,
                })),
                referer: folder.sourceUrl || undefined,
                autoStart: true,
              }
            : undefined,
      });

      // Automatically generate accurate English-only tags DURING ImgBB album creation
      if (candidateUrls.length > 0) {
        setAutoTaggingFolderId(folder.id);
        void (async () => {
          try {
            const res = await fetch('/api/ai/generate-image-tags', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                imageUrls: candidateUrls,
                referer: folder.sourceUrl,
                folderTitle: payload.albumName,
                maxTags: 16,
              }),
            });
            const data = (await res.json().catch(() => null)) as
              | { tags?: unknown }
              | null;
            if (res.ok && data) {
              const englishTags = sanitizeEnglishVisionTags(data.tags, 24);
              if (englishTags.length > 0) {
                const commaDesc = englishTags.join(', ');
                const latestAlbums = loadImgbbAlbumsFromStorage();
                saveImgbbAlbumsToStorage(
                  updateImgbbAlbum(latestAlbums, targetAlbumId, {
                    description: commaDesc,
                  }),
                );
                setPixivFolders((prev) =>
                  updatePixivFolderTags(prev, folder.id, englishTags),
                );
                const updatedNotice = `تم توليد ${englishTags.length} وسماً إنجليزياً تلقائياً لألبوم ImgBB «${payload.albumName}»: ${commaDesc}`;
                setImgbbModalState((prev) =>
                  prev.open && prev.initialAlbumId === targetAlbumId
                    ? { ...prev, initialAlbumNotice: updatedNotice }
                    : prev,
                );
                showToast(
                  `تم توليد ${englishTags.length} وسماً إنجليزياً أثناء إنشاء ألبوم ImgBB «${payload.albumName}»`,
                );
              }
            }
          } catch {
            // Keep English fallback description if vision endpoint is unreachable
          } finally {
            setAutoTaggingFolderId((curr) => (curr === folder.id ? null : curr));
          }
        })();
      }
    },
    [activeTab.id, activeTab.url, imgbbProfileUrl, showToast],
  );

  const handlePixivFolderCreated = useCallback(
    (folder: PixivSmartFolder) => {
      if (aiAutoImgbbAlbumEnabled) {
        void (async () => {
          await new Promise((r) => window.setTimeout(r, 140));
          const imgbbBtn = document.querySelector(
            '[data-testid="create-imgbb-album-from-folder-btn"]',
          );
          if (imgbbBtn) {
            await humanClickElement(imgbbBtn, {
              label: 'نقر إنشاء ألبوم ImgBB وتوليد الوسوم الإنجليزية...',
              moveDurationMs: 220,
              pressDurationMs: 130,
              dispatchClick: false,
              scrollIntoView: false,
            });
          }
          handleOpenImgbbWithFolder(folder);
        })();
      } else {
        scheduleHideHumanCursor(500);
      }
    },
    [aiAutoImgbbAlbumEnabled, handleOpenImgbbWithFolder],
  );

  const handleChangeAiPageDirection = useCallback(
    (dir: AiAutoPageDirection) => {
      setAiPageDirection(dir);
      const label =
        dir === 'next'
          ? 'التبديل التلقائي للصفحات: الصفحة التالية'
          : dir === 'prev'
            ? 'التبديل التلقائي للصفحات: الصفحة السابقة'
            : 'تم إيقاف التبديل التلقائي للصفحات';
      showToast(label);
    },
    [showToast],
  );

  const handleChangeAiDeleteSpeed = useCallback(
    (speedMs: number) => {
      const clamped = clampAiDeleteSpeedMs(speedMs);
      setAiDeleteSpeed(clamped);
      showToast(
        `سرعة حذف المحذوفات: ${formatCountdownSeconds(clamped)} (${getAiSpeedLabelAr(clamped)})`,
      );
    },
    [showToast],
  );

  const handleChangeAiPageSpeed = useCallback(
    (speedMs: number) => {
      const clamped = clampAiPageSpeedMs(speedMs);
      setAiPageSpeed(clamped);
      showToast(
        `سرعة التنقل بين الصفحات: ${formatCountdownSeconds(clamped)} (${getAiSpeedLabelAr(clamped)})`,
      );
    },
    [showToast],
  );

  useEffect(() => {
    if (aiAutoCleanEnabled && activeTab.kind === 'website' && activeScan.scanning) {
      setAiTimerState({
        phase: 'loading_page',
        remainingMs: 0,
        totalMs: 0,
        pendingCount: 0,
        targetDirection: aiPageDirection,
      });
    }
  }, [activeScan.scanning, activeTab.kind, aiAutoCleanEnabled, aiPageDirection]);

  const handleShareCurrent = useCallback(async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: activeScan.scannedPageTitle || activeTab.title,
          url: externalUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(externalUrl);
      showToast('تم نسخ الرابط للمشاركة');
    } catch {
      showToast('تعذر مشاركة الرابط');
    }
  }, [activeScan.scannedPageTitle, activeTab.title, externalUrl, showToast]);

  const handleContextDownload = useCallback(
    async (
      url: string,
      imageUrl?: string,
      refererUrl?: string,
      title?: string,
    ) => {
      if (imageUrl) {
        showToast('جاري تنزيل الصورة...');
        try {
          await downloadExtractedImage(
            {
              id: `ctx_${Date.now()}`,
              url: imageUrl,
              alt: title || 'image',
              requiresProxyPreview: true,
            },
            'original',
            refererUrl || url,
          );
          showToast('تم تنزيل الصورة بنجاح');
          return;
        } catch {
          showToast('تعذر تنزيل الصورة مباشرة');
          return;
        }
      }
      navigateFromInput(url, mode, true, activeTab.id);
    },
    [activeTab.id, mode, navigateFromInput, showToast],
  );

  const handleUndoCloseTab = useCallback(() => {
    if (!lastClosedSnapshot) return;
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    const { tab, index } = lastClosedSnapshot;
    setLastClosedSnapshot(null);
    setWorkspace((ws) => restoreClosedTab(ws, tab, index));
  }, [lastClosedSnapshot]);

  const tabPreviews = useMemo<Record<string, TabPreviewMeta>>(() => {
    const map: Record<string, TabPreviewMeta> = {};
    for (const tab of workspace.tabs) {
      const scan = tabScans[tab.id];
      if (!scan) continue;
      const firstImg = scan.foundImages[0];
      const firstImageSrc = firstImg
        ? firstImg.requiresProxyPreview
          ? buildProxyImageUrl(firstImg.previewUrl || firstImg.url, scan.scannedPageUrl || tab.url)
          : firstImg.previewUrl || firstImg.url
        : undefined;
      const feedThumbRaw =
        scan.siteViewer?.kind === 'pixiv-feed'
          ? scan.siteViewer.items[0]?.thumbUrl
          : undefined;
      const feedThumbSrc = feedThumbRaw
        ? buildProxyImageUrl(feedThumbRaw, scan.scannedPageUrl || tab.url)
        : undefined;
      const imageUrl = firstImageSrc || feedThumbSrc;
      const imageCount =
        scan.foundImages.length > 0
          ? scan.foundImages.length
          : scan.siteViewer?.kind === 'pixiv-feed'
            ? scan.siteViewer.items.length
            : 0;
      if (imageUrl || imageCount > 0) {
        map[tab.id] = {
          imageUrl,
          imageCount,
        };
      }
    }
    return map;
  }, [workspace.tabs, tabScans]);

  const handleCreateGroup = useCallback(
    (name: string, color: TabGroupColor, assignTabId?: string | null) => {
      setWorkspace((ws) => createTabGroup(ws, name, color, assignTabId).workspace);
    },
    [],
  );

  const handleAssignTabToGroup = useCallback(
    (tabId: string, groupId: string | null) => {
      setWorkspace((ws) => assignTabToGroup(ws, tabId, groupId));
    },
    [],
  );

  const handleToggleGroupCollapsed = useCallback((groupId: string) => {
    setWorkspace((ws) => toggleGroupCollapsed(ws, groupId));
  }, []);

  const handleRenameGroup = useCallback(
    (groupId: string, name: string, color?: TabGroupColor) => {
      setWorkspace((ws) => renameTabGroup(ws, groupId, name, color));
    },
    [],
  );

  const handleDeleteGroup = useCallback((groupId: string) => {
    setWorkspace((ws) => deleteTabGroup(ws, groupId));
  }, []);

  const handleStopLiveTask = useCallback(() => {
    smartCursorTourCancelRef.current = true;
    resetHumanCursor();
    setSmartCursorTaskState(null);
    if (aiAutoCleanEnabled || aiAutoFolderEnabled || aiAutoImgbbAlbumEnabled) {
      applyLinkedAutomationFlags('disable_all_linked');
    }
  }, [
    aiAutoCleanEnabled,
    aiAutoFolderEnabled,
    aiAutoImgbbAlbumEnabled,
    applyLinkedAutomationFlags,
  ]);

  const handleRunSmartCursorTour = useCallback(() => {
    smartCursorTourCancelRef.current = false;
    setSmartCursorTaskState({
      label: 'تشغيل المؤشر الذكي...',
      progressPct: 12,
    });
    void runSmartCursorTour(
      (label, progressPct) => {
        if (!smartCursorTourCancelRef.current) {
          setSmartCursorTaskState({ label, progressPct });
        }
      },
      () => smartCursorTourCancelRef.current,
    ).finally(() => {
      window.setTimeout(() => {
        if (!smartCursorTourCancelRef.current) {
          setSmartCursorTaskState(null);
        }
      }, 650);
    });
  }, []);

  const liveBannerLabel =
    smartCursorTaskState?.label ??
    (activeScan.scanning
      ? 'جاري فتح الصفحة واستخراج الصور...'
      : aiTimerState.phase === 'loading_page'
        ? 'انتظار اكتمال تحميل الصفحة...'
        : aiTimerState.phase === 'searching'
          ? 'المساعد الذكي يفحص عناصر الصفحة...'
          : aiTimerState.phase === 'deleting'
            ? `تنظيف العناصر المحذوفة (${aiTimerState.pendingCount})...`
            : aiTimerState.phase === 'paginating'
              ? 'الانتقال التلقائي إلى الصفحة التالية...'
              : null);

  const liveBannerPct =
    smartCursorTaskState?.progressPct ??
    (aiTimerState.phase !== 'idle' && aiTimerState.totalMs > 0
      ? Math.round(
          ((aiTimerState.totalMs - aiTimerState.remainingMs) /
            aiTimerState.totalMs) *
            100,
        )
      : null);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0B0D13] text-zinc-100">
      <TopBar
        mode={mode}
        queryInput={queryInput}
        externalUrl={externalUrl}
        isWebsite={activeTab.kind === 'website'}
        isIncognito={Boolean(activeTab.incognito)}
        isBookmarked={activeBookmarked}
        canScanImages={activeTab.kind === 'website'}
        hasScannedImages={activeScan.hasOpenedSelectionScan}
        imageCount={activeScan.foundImages.length}
        scanning={activeScan.scanning}
        isInstallable={isInstallable}
        liveTaskLabel={liveBannerLabel}
        liveTaskProgressPct={liveBannerPct}
        onStopLiveTask={handleStopLiveTask}
        onQueryChange={(nextValue) => {
          const currentId = activeTab.id;
          setWorkspace((ws) =>
            updateTabNavigation(ws, currentId, {
              queryInput: nextValue,
              title: activeTab.title,
            }),
          );
        }}
        onPasteUrl={(pasted) => {
          if (userSettings.autoOpenPastedUrl && looksLikeWebsiteUrl(pasted)) {
            navigateFromInput(pasted, mode, true, activeTab.id);
          }
        }}
        onSubmitSearch={handleSearchSubmit}
        onSelectMode={handleSelectMode}
        onReload={handleReload}
        onToggleBookmark={handleToggleBookmark}
        onOpenSelection={handleOpenSelectionWithDeepScan}
        onOpenMobileApp={() => setIsMobileAppModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
      />

      {/* Optional Find in Page Bar & Zero-Images Strip (dark native app strips) */}
      {(isFindBarOpen ||
        (activeTab.kind === 'website' &&
          !activeScan.scanning &&
          activeScan.hasScannedSite &&
          !activeScan.frameBlocked &&
          activeScan.foundImages.length === 0)) && (
        <div className="shrink-0 space-y-1.5 border-b border-white/10 bg-[#12141C] px-3 py-2 sm:px-5">
          {isFindBarOpen && (
            <div
              data-testid="find-in-page-bar"
              className="mx-auto flex max-w-4xl items-center gap-2 rounded-xl border border-white/10 bg-[#1C1F2B] px-3 py-1.5 text-xs text-white"
            >
              <Search className="h-3.5 w-3.5 shrink-0 text-[#A8C7FA]" aria-hidden="true" />
              <input
                type="search"
                data-testid="find-in-page-input"
                autoFocus
                value={findQuery}
                onChange={(e) => setFindQuery(e.target.value)}
                placeholder="البحث في عناصر الصفحة..."
                className="h-8 flex-1 bg-transparent text-xs text-white placeholder:text-zinc-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setFindQuery('');
                  setIsFindBarOpen(false);
                }}
                aria-label="إغلاق البحث في الصفحة"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {activeTab.kind === 'website' &&
            !activeScan.scanning &&
            activeScan.hasScannedSite &&
            !activeScan.frameBlocked &&
            activeScan.foundImages.length === 0 && (
              <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#181B26] px-3 py-1.5 text-xs text-zinc-300">
                <span>
                  {activeScan.extractError
                    ? activeScan.extractError
                    : 'لم يتم العثور على صور قابلة للتحميل في هذه الصفحة.'}
                </span>
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-sky-400 hover:underline"
                >
                  <span>فتح في نافذة جديدة</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            )}
        </div>
      )}

      {/* Main Website / Google App Viewport */}
      <main className="relative flex-1 overflow-hidden bg-[#0E1017]">
        {activeTab.kind === 'website' && activeScan.scanning ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#0E1017] text-zinc-300">
            <Loader2
              className="h-8 w-8 animate-spin text-[#3B82F6]"
              aria-hidden="true"
            />
            <p className="text-sm font-semibold">جاري فتح الموقع واستخراج الصور...</p>
          </div>
        ) : activeTab.kind === 'website' && activeScan.frameBlocked ? (
          <BlockedSiteViewer
            pageUrl={activeScan.scannedPageUrl || activeTab.url}
            pageTitle={activeScan.scannedPageTitle}
            images={activeScan.foundImages}
            hasScannedImages={activeScan.hasOpenedSelectionScan}
            siteViewer={activeScan.siteViewer}
            isPageLoading={activeScan.scanning}
            findQuery={isFindBarOpen ? findQuery : ''}
            aiAutoCleanEnabled={aiAutoCleanEnabled}
            aiPageDirection={aiPageDirection}
            aiDeleteSpeed={aiDeleteSpeed}
            aiPageSpeed={aiPageSpeed}
            aiTimerState={aiTimerState}
            onToggleAiAutoClean={handleToggleAiAutoClean}
            onChangeAiPageDirection={handleChangeAiPageDirection}
            onChangeAiDeleteSpeed={handleChangeAiDeleteSpeed}
            onChangeAiPageSpeed={handleChangeAiPageSpeed}
            onAiTimerChange={setAiTimerState}
            onAiCleanedItem={handleAiCleanedItem}
            onOpenSelection={handleOpenSelectionWithDeepScan}
            onNavigateUrl={(targetUrl) => {
              navigateFromInput(targetUrl, mode, true, activeTab.id);
            }}
            onOpenContextMenu={(target) => setContextMenuTarget(target)}
          />
        ) : (
          <iframe
            key={`${activeTab.id}-${activeTab.url}-${activeScan.reloadNonce}`}
            src={activeTab.url}
            title={
              activeTab.kind === 'website'
                ? 'عرض الموقع داخل الصفحة'
                : 'متصفح جوجل داخل الموقع'
            }
            data-testid="google-embed-iframe"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full border-0 bg-white"
          />
        )}
      </main>

      {/* Two-Tier Native Android App Bottom Dock & Tab Strip */}
      <BottomTabBar
        tabs={workspace.tabs}
        groups={workspace.groups}
        activeTabId={activeTab.id}
        onSelectTab={handleSelectTab}
        onNewTab={(groupId) => handleNewTab(groupId, false)}
        onCloseTab={handleCloseTab}
        onToggleGroupCollapsed={handleToggleGroupCollapsed}
        onOpenGroupModal={(targetTabId) =>
          setTabGroupModalState({
            open: true,
            targetTabId: targetTabId ?? activeTab.id,
          })
        }
        onOpenTabSwitcher={() => setIsTabSwitcherOpen(true)}
        onOpenBrowserMenu={() => setIsBrowserMenuOpen(true)}
        canScanImages={activeTab.kind === 'website'}
        hasScannedImages={activeScan.hasOpenedSelectionScan}
        imageCount={activeScan.foundImages.length}
        scanning={activeScan.scanning}
        canGoBack={canGoBackInTab}
        canGoForward={canGoForwardInTab}
        onOpenSelection={handleOpenSelectionWithDeepScan}
        onGoHome={() => handleSelectMode('web')}
        onGoBack={() => handleStepNavHistory(-1)}
        onGoForward={() => handleStepNavHistory(1)}
        onOpenImgbbModal={() => setImgbbModalState({ open: true })}
        onRunSmartCursorTour={handleRunSmartCursorTour}
        aiAutoMode={aiAutoMode}
        onChangeAiAutoMode={handleChangeAiAutoMode}
        aiAutoFolderEnabled={aiAutoFolderEnabled}
        onToggleAiAutoFolder={handleToggleAiAutoFolder}
        aiAutoImgbbAlbumEnabled={aiAutoImgbbAlbumEnabled}
        onToggleAiAutoImgbbAlbum={handleToggleAiAutoImgbbAlbum}
        imgbbProfileUrl={imgbbProfileUrl}
        onChangeImgbbProfileUrl={setImgbbProfileUrl}
        onRunAiCreatePixivFolderNow={handleRunAiCreatePixivFolderNow}
        onOpenPixivFilesModal={() => setIsFilesModalOpen(true)}
        pixivFoldersCount={pixivFolders.length}
        canCreateFolderFromCurrentPage={
          activeScan.siteViewer?.kind === 'pixiv-artwork' ||
          (activeTab.kind === 'website' && activeScan.foundImages.length > 0)
        }
        aiAutoCleanEnabled={aiAutoCleanEnabled}
        aiCleanedCount={aiCleanedLog.length}
        aiPageDirection={aiPageDirection}
        aiDeleteSpeed={aiDeleteSpeed}
        aiPageSpeed={aiPageSpeed}
        aiTimerState={aiTimerState}
        currentUrl={externalUrl}
        onToggleAiAutoClean={handleToggleAiAutoClean}
        onToggleAllAiLinked={handleToggleAllAiLinked}
        onChangeAiPageDirection={handleChangeAiPageDirection}
        onChangeAiDeleteSpeed={handleChangeAiDeleteSpeed}
        onChangeAiPageSpeed={handleChangeAiPageSpeed}
        onNavigateUrl={(targetUrl) => {
          if (isImgbbHostUrl(targetUrl) && !isImgbbHostUrl(activeTab.url)) {
            handleOpenOrSwitchToImgbbTab(targetUrl);
          } else {
            navigateFromInput(targetUrl, mode, true, activeTab.id);
          }
        }}
      />

      {isBrowserMenuOpen && (
        <BrowserMenuSheet
          currentUrl={externalUrl}
          currentTitle={activeScan.scannedPageTitle || activeTab.title}
          mode={mode}
          isIncognito={Boolean(activeTab.incognito)}
          isBookmarked={activeBookmarked}
          canGoBack={canGoBackInTab}
          canGoForward={canGoForwardInTab}
          detectedImageCount={
            activeScan.hasOpenedSelectionScan ? activeScan.foundImages.length : 0
          }
          bookmarks={bookmarks}
          history={history}
          recentClosed={recentClosed}
          aiAutoCleanEnabled={aiAutoCleanEnabled}
          aiPageDirection={aiPageDirection}
          aiDeleteSpeed={aiDeleteSpeed}
          aiPageSpeed={aiPageSpeed}
          aiTimerState={aiTimerState}
          aiCleanedLog={aiCleanedLog}
          onToggleAiAutoClean={handleToggleAiAutoClean}
          onChangeAiPageDirection={handleChangeAiPageDirection}
          onChangeAiDeleteSpeed={handleChangeAiDeleteSpeed}
          onChangeAiPageSpeed={handleChangeAiPageSpeed}
          onScanSavedBookmarksAi={handleScanSavedBookmarksAi}
          onReload={handleReload}
          onGoBack={() => handleStepNavHistory(-1)}
          onGoForward={() => handleStepNavHistory(1)}
          onToggleBookmark={handleToggleBookmark}
          onOpenDownloads={() => {
            if (activeTab.kind === 'website') {
              handleOpenSelectionWithDeepScan();
            } else {
              setImgbbModalState({ open: true });
            }
          }}
          onNewTab={(incognito) => handleNewTab(null, Boolean(incognito))}
          onOpenGroupModal={() =>
            setTabGroupModalState({ open: true, targetTabId: activeTab.id })
          }
          onOpenHistoryUrl={(url) => {
            const googleTarget = parseGoogleSearchUrl(url);
            if (googleTarget) {
              navigateFromInput(
                googleTarget.query,
                googleTarget.mode,
                true,
                activeTab.id,
              );
              return;
            }
            navigateFromInput(url, mode, true, activeTab.id);
          }}
          onDeleteBookmark={(bmId) =>
            setBookmarks((prev) => removeBookmark(prev, bmId))
          }
          onRestoreRecentTab={(rec) =>
            handleOpenUrlInNewTab(rec.url, { title: rec.title })
          }
          onClearBrowsingData={handleClearBrowsingData}
          onSelectMode={handleSelectMode}
          onTriggerScan={() => {
            if (activeTab.kind === 'website') {
              void scanWebsiteForImages(activeTab.url, activeTab.id);
            } else {
              handleReload();
            }
          }}
          onShareCurrent={() => void handleShareCurrent()}
          onOpenFindInPage={() => setIsFindBarOpen(true)}
          onOpenImgbb={() => setImgbbModalState({ open: true })}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
          onClose={() => setIsBrowserMenuOpen(false)}
        />
      )}

      {contextMenuTarget && (
        <ContextActionMenu
          target={contextMenuTarget}
          hasActiveGroup={Boolean(activeTab.groupId)}
          onOpenInNewTab={handleOpenUrlInNewTab}
          onDownloadUrl={(u, img, ref, t) =>
            void handleContextDownload(u, img, ref, t)
          }
          onUploadToImgbb={(imageUrl) =>
            setImgbbModalState({ open: true, imageUrl })
          }
          onSearchGoogleLens={(imageUrl) =>
            handleOpenUrlInNewTab(
              `https://lens.google.com/uploadbyurl?url=${encodeURIComponent(imageUrl)}`,
              { title: 'عدسة Google' },
            )
          }
          onNotify={showToast}
          onClose={() => setContextMenuTarget(null)}
        />
      )}

      {isTabSwitcherOpen && (
        <TabSwitcherModal
          workspace={workspace}
          tabPreviews={tabPreviews}
          lastClosedSnapshot={lastClosedSnapshot}
          onSelectTab={handleSelectTab}
          onNewTab={(groupId) => handleNewTab(groupId, false)}
          onCloseTab={handleCloseTab}
          onUndoCloseTab={handleUndoCloseTab}
          onDismissUndo={() => setLastClosedSnapshot(null)}
          onOpenGroupModal={(targetTabId) =>
            setTabGroupModalState({
              open: true,
              targetTabId: targetTabId ?? activeTab.id,
            })
          }
          onAssignTabToGroup={handleAssignTabToGroup}
          onDeleteGroup={handleDeleteGroup}
          onClose={() => setIsTabSwitcherOpen(false)}
        />
      )}

      {tabGroupModalState.open && (
        <TabGroupModal
          tabs={workspace.tabs}
          groups={workspace.groups}
          activeTabId={activeTab.id}
          initialTargetTabId={tabGroupModalState.targetTabId}
          onSelectTab={handleSelectTab}
          onNewTab={(groupId) => handleNewTab(groupId, false)}
          onCloseTab={handleCloseTab}
          onCreateGroup={handleCreateGroup}
          onAssignTabToGroup={handleAssignTabToGroup}
          onRenameGroup={handleRenameGroup}
          onDeleteGroup={handleDeleteGroup}
          onClose={() => setTabGroupModalState({ open: false })}
        />
      )}

      {isSelectionOpen && (
        <ExtractedImagesView
          pageUrl={activeScan.scannedPageUrl || activeTab.url}
          pageTitle={activeScan.scannedPageTitle}
          images={activeScan.foundImages}
          onDiscoverImages={() =>
            handleDiscoverImagesOnDemand(
              activeScan.scannedPageUrl || activeTab.url,
              activeTab.id,
            )
          }
          onUploadToImgbb={(imageUrl, title) =>
            setImgbbModalState({ open: true, imageUrl, title })
          }
          onOpenContextMenu={(target) => setContextMenuTarget(target)}
          autoRunDownloadSequence={autoGalleryDownloadState.active}
          autoCustomPrefix={autoGalleryDownloadState.customPrefix}
          autoOpenImgbbAlbumFlow={aiAutoImgbbAlbumEnabled}
          onAutoDownloadSequenceConsumed={handleAutoDownloadSequenceConsumed}
          onClose={() => {
            setAutoGalleryDownloadState({ active: false, customPrefix: '' });
            setIsSelectionOpen(false);
          }}
        />
      )}

      {isMobileAppModalOpen && (
        <MobileAppModal
          isInstallable={isInstallable}
          isInstalled={isInstalled}
          isIOS={isIOS}
          onInstallPWA={install}
          onClose={() => setIsMobileAppModalOpen(false)}
        />
      )}

      {imgbbModalState.open && (
        <ImgbbUploadModal
          initialImageUrl={imgbbModalState.imageUrl}
          initialTitle={imgbbModalState.title}
          initialReferer={activeScan.scannedPageUrl || undefined}
          initialTab={imgbbModalState.initialTab}
          initialAlbumId={imgbbModalState.initialAlbumId}
          initialAlbumNotice={imgbbModalState.initialAlbumNotice}
          batchUpload={imgbbModalState.batchUpload}
          imgbbProfileUrl={imgbbProfileUrl}
          onBrowseImgbb={(targetUrl) => {
            setIsSelectionOpen(false);
            setImgbbModalState({ open: false });
            handleOpenOrSwitchToImgbbTab(
              targetUrl || imgbbProfileUrl || 'https://imgbb.com/',
            );
          }}
          onBatchComplete={handleImgbbBatchComplete}
          onClose={() => setImgbbModalState({ open: false })}
        />
      )}

      {isFilesModalOpen && (
        <PixivFilesFoldersModal
          folders={pixivFolders}
          onChangeFolders={setPixivFolders}
          pendingDraft={pendingAutoFolderDraft}
          onConsumePendingDraft={() => setPendingAutoFolderDraft(null)}
          autoTaggingFolderId={autoTaggingFolderId}
          autoCreateImgbbAlbum={aiAutoImgbbAlbumEnabled}
          onToggleAutoCreateImgbbAlbum={handleToggleAiAutoImgbbAlbum}
          onFolderCreated={handlePixivFolderCreated}
          onOpenImgbbWithFolder={handleOpenImgbbWithFolder}
          onNavigateUrl={(targetUrl) => {
            setIsFilesModalOpen(false);
            if (isImgbbHostUrl(targetUrl) && !isImgbbHostUrl(activeTab.url)) {
              handleOpenOrSwitchToImgbbTab(targetUrl);
            } else {
              navigateFromInput(targetUrl, mode, true, activeTab.id);
            }
          }}
          onClose={() => {
            setPendingAutoFolderDraft(null);
            setIsFilesModalOpen(false);
          }}
        />
      )}

      {isSettingsModalOpen && (
        <AppSettingsModal
          settings={userSettings}
          onUpdateSettings={handleUpdateSettings}
          aiAutoCleanEnabled={aiAutoCleanEnabled}
          onToggleAiAutoClean={handleToggleAiAutoClean}
          onBackupRestored={(restored) => {
            if (restored.presentSections.folders) setPixivFolders(restored.folders);
            if (restored.presentSections.bookmarks) setBookmarks(restored.bookmarks);
            if (restored.presentSections.visits) setHistory(restored.visits);
            if (restored.presentSections.recentClosed) setRecentClosed(restored.recentClosed);
            if (restored.presentSections.aiCleanedLog) setAiCleanedLog(restored.aiCleanedLog);
          }}
          onOpenMobileApp={() => setIsMobileAppModalOpen(true)}
          onClose={() => setIsSettingsModalOpen(false)}
        />
      )}

      {toastNotice && (
        <div
          role="status"
          data-testid="app-toast-notice"
          className="pointer-events-none fixed inset-x-0 bottom-24 z-[80] flex justify-center px-4"
        >
          <div className="rounded-2xl border border-white/15 bg-[#1C202E] px-4 py-2.5 text-xs font-semibold text-white shadow-2xl">
            {toastNotice}
          </div>
        </div>
      )}

      <OfflineIndicator />
      <AiHumanCursorOverlay />
    </div>
  );
}
