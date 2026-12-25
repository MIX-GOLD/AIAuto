export type GoogleMode = 'web' | 'images';

export type DownloadFormat = 'original' | 'jpeg' | 'png' | 'webp';

export type DetectedImageFormat = 'jpg' | 'png' | 'webp' | 'gif' | 'avif' | 'other';

export type ImageFormatFilter = 'all' | 'jpg' | 'png' | 'webp' | 'gif';

export type ImageDimensionFilter = 'all' | 'large' | 'medium' | 'small';

export type ImageSizeFilter = 'all' | 'large' | 'small';

export type ImageSortOption =
  | 'default'
  | 'dimensions-desc'
  | 'dimensions-asc'
  | 'size-desc'
  | 'size-asc'
  | 'format';

export type GallerySortKey =
  | 'order1'
  | 'order2'
  | 'area'
  | 'bytes'
  | 'url'
  | 'format'
  | 'width'
  | 'height';

export type GallerySortDirection = 'asc' | 'desc';

export type GalleryViewLayout = 'grid' | 'masonry';

export type DuplicateQualityPreference = 'best' | 'lowest';

export type DownloadPriorityMode = 'order' | 'speed';

export type FilenameRuleMode = 'default' | 'original' | 'custom' | 'template';

export type SaveFolderTarget = 'WebImage' | 'SDCard' | 'NewFolder' | 'Download' | 'ZipArchive';

export interface CustomFilenameConfig {
  prefix: string;
  startIndex: number;
  zeroPad: boolean;
}

export interface DownloadExecutionOptions {
  priority: DownloadPriorityMode;
  filenameMode: FilenameRuleMode;
  customConfig: CustomFilenameConfig;
  templatePattern: string;
  outputFormat: DownloadFormat;
  folderTarget: SaveFolderTarget;
  customFolderName?: string;
  incognitoSave?: boolean;
}

export interface ExtractedImageItem {
  id: string;
  url: string;
  previewUrl?: string;
  requiresProxyPreview?: boolean;
  alt: string;
  initialWidth?: number;
  initialHeight?: number;
}

export interface ImageRuntimeMetadata {
  width?: number;
  height?: number;
  sizeBytes?: number;
  format: DetectedImageFormat;
}

export interface PixivArtworkViewerData {
  kind: 'pixiv-artwork';
  artworkId: string;
  title: string;
  author: string;
  tags: string[];
  totalPages: number;
}

export interface PixivFeedItem {
  id: string;
  title: string;
  author: string;
  thumbUrl: string;
  artworkUrl: string;
  width?: number;
  height?: number;
  pageCount: number;
  isDeletedOrPrivate?: boolean;
  isBookmarked?: boolean;
}

export interface PixivFeedViewerData {
  kind: 'pixiv-feed';
  section: 'home' | 'illustrations' | 'manga' | 'discovery' | 'search' | 'bookmarks';
  heading: string;
  searchQuery?: string;
  items: PixivFeedItem[];
}

export interface PixivLoginViewerData {
  kind: 'pixiv-login';
}

export type SiteViewerData =
  | PixivArtworkViewerData
  | PixivFeedViewerData
  | PixivLoginViewerData;

export interface ExtractImagesResponse {
  pageUrl: string;
  pageTitle: string;
  frameBlocked: boolean;
  images: ExtractedImageItem[];
  siteViewer?: SiteViewerData;
}
