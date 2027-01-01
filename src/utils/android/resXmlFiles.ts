import type { AndroidSourceFile } from '../androidTemplateFiles';

export const ANDROID_XML_RESOURCE_FILES: AndroidSourceFile[] = [
  {
    id: 'launcher-icon',
    filename: 'ic_launcher.xml',
    repoPath: 'app/src/main/res/drawable/ic_launcher.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#2563EB"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#00000000"
        android:pathData="M34,42h40a8,8 0,0 1,8 8v22a8,8 0,0 1,-8 8h-40a8,8 0,0 1,-8 -8v-22a8,8 0,0 1,8 -8z"
        android:strokeWidth="4.5"
        android:strokeColor="#FFFFFF" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M54,48m-7,0a7,7 0,1 1,14 0a7,7 0,1 1,-14 0" />
    <path
        android:fillColor="#00000000"
        android:pathData="M54,28v10M48,34l6,6l6,-6"
        android:strokeWidth="4.5"
        android:strokeColor="#FFFFFF"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'bg-dark-card',
    filename: 'bg_dark_card.xml',
    repoPath: 'app/src/main/res/drawable/bg_dark_card.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#23252F" />
    <corners android:radius="16dp" />
    <stroke
        android:width="1dp"
        android:color="#27272A" />
</shape>
`,
  },
  {
    id: 'bg-dark-chip',
    filename: 'bg_dark_chip.xml',
    repoPath: 'app/src/main/res/drawable/bg_dark_chip.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#22242E" />
    <corners android:radius="10dp" />
    <stroke
        android:width="1dp"
        android:color="#3F3F46" />
</shape>
`,
  },
  {
    id: 'ic-settings',
    filename: 'ic_settings.xml',
    repoPath: 'app/src/main/res/drawable/ic_settings.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M19.14,12.94c0.04,-0.3 0.06,-0.61 0.06,-0.94c0,-0.32 -0.02,-0.64 -0.07,-0.94l2.03,-1.58c0.18,-0.14 0.23,-0.41 0.12,-0.61l-1.92,-3.32c-0.12,-0.22 -0.37,-0.29 -0.59,-0.22l-2.39,0.96c-0.5,-0.38 -1.03,-0.7 -1.62,-0.94L14.4,2.81c-0.04,-0.24 -0.24,-0.41 -0.48,-0.41h-3.84c-0.24,0 -0.43,0.17 -0.47,0.41L9.25,5.35C8.66,5.59 8.12,5.92 7.63,6.29L5.24,5.33c-0.22,-0.08 -0.47,0 -0.59,0.22L2.74,8.87C2.62,9.08 2.66,9.34 2.86,9.48l2.03,1.58C4.84,11.36 4.8,11.69 4.8,12s0.02,0.64 0.07,0.94l-2.03,1.58c-0.18,0.14 -0.23,0.41 -0.12,0.61l1.92,3.32c0.12,0.22 0.37,0.29 0.59,0.22l2.39,-0.96c0.5,0.38 1.03,0.7 1.62,0.94l0.36,2.54c0.05,0.24 0.24,0.41 0.48,0.41h3.84c0.24,0 0.44,-0.17 0.47,-0.41l0.36,-2.54c0.59,-0.24 1.13,-0.56 1.62,-0.94l2.39,0.96c0.22,0.08 0.47,0 0.59,-0.22l1.92,-3.32c0.12,-0.22 0.07,-0.47 -0.12,-0.61L19.14,12.94zM12,15.6c-1.98,0 -3.6,-1.62 -3.6,-3.6s1.62,-3.6 3.6,-3.6s3.6,1.62 3.6,3.6S13.98,15.6 12,15.6z" />
</vector>
`,
  },
  {
    id: 'ic-history-top',
    filename: 'ic_history_top.xml',
    repoPath: 'app/src/main/res/drawable/ic_history_top.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M3,12a9,9 0,1 0,3 -6.7L3,8"
        android:strokeWidth="2"
        android:strokeColor="#FFFFFF"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:fillColor="#00000000"
        android:pathData="M3,3v5h5M12,7v5l3,2"
        android:strokeWidth="2"
        android:strokeColor="#FFFFFF"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-share',
    filename: 'ic_share.xml',
    repoPath: 'app/src/main/res/drawable/ic_share.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M18,16.08c-0.76,0 -1.44,0.3 -1.96,0.77L8.91,12.7c0.05,-0.23 0.09,-0.46 0.09,-0.7s-0.04,-0.47 -0.09,-0.7l7.05,-4.11c0.54,0.5 1.25,0.81 2.04,0.81c1.66,0 3,-1.34 3,-3s-1.34,-3 -3,-3s-3,1.34 -3,3c0,0.24 0.04,0.47 0.09,0.7L8.04,9.81C7.5,9.31 6.79,9 6,9c-1.66,0 -3,1.34 -3,3s1.34,3 3,3c0.79,0 1.5,-0.31 2.04,-0.81l7.12,4.16c-0.05,0.21 -0.08,0.43 -0.08,0.65c0,1.61 1.31,2.92 2.92,2.92s2.92,-1.31 2.92,-2.92S19.61,16.08 18,16.08z" />
</vector>
`,
  },
  {
    id: 'ic-help-circle',
    filename: 'ic_help_circle.xml',
    repoPath: 'app/src/main/res/drawable/ic_help_circle.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M12,22a10,10 0,1 0,0 -20a10,10 0,0 0,0 20z"
        android:strokeWidth="1.9"
        android:strokeColor="#D4D4D8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M9.1,9a3,3 0,0 1,5.8 1c0,2 -3,3 -3,3M12,17h0.01"
        android:strokeWidth="1.9"
        android:strokeColor="#D4D4D8"
        android:strokeLineCap="round" />
</vector>
`,
  },
  {
    id: 'ic-clipboard-search',
    filename: 'ic_clipboard_search.xml',
    repoPath: 'app/src/main/res/drawable/ic_clipboard_search.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M9,4h6v3H9zM6,5h3M15,5h3a2,2 0,0 1,2 2v5M6,5a2,2 0,0 0,-2 2v12a2,2 0,0 0,2 2h6"
        android:strokeWidth="1.8"
        android:strokeColor="#D4D4D8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:fillColor="#00000000"
        android:pathData="M16.5,16.5m-3,0a3,3 0,1 1,6 0a3,3 0,1 1,-6 0M18.8,18.8L21,21"
        android:strokeWidth="1.8"
        android:strokeColor="#D4D4D8"
        android:strokeLineCap="round" />
</vector>
`,
  },
  {
    id: 'ic-card-files',
    filename: 'ic_card_files.xml',
    repoPath: 'app/src/main/res/drawable/ic_card_files.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="52dp"
    android:height="52dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M3,7v11a2,2 0,0 0,2 2h12"
        android:strokeWidth="1.9"
        android:strokeLineCap="round"
        android:strokeLineJoin="round">
        <aapt:attr name="android:strokeColor">
            <gradient android:startX="3" android:startY="4" android:endX="21" android:endY="20" android:type="linear">
                <item android:color="#38BDF8" android:offset="0.0" />
                <item android:color="#7C3AED" android:offset="1.0" />
            </gradient>
        </aapt:attr>
    </path>
    <path
        android:fillColor="#00000000"
        android:pathData="M7,5h4l2,2h6a2,2 0,0 1,2 2v6a2,2 0,0 1,-2 2H7a2,2 0,0 1,-2 -2V7a2,2 0,0 1,2 -2z"
        android:strokeWidth="1.9"
        android:strokeLineCap="round"
        android:strokeLineJoin="round">
        <aapt:attr name="android:strokeColor">
            <gradient android:startX="5" android:startY="5" android:endX="21" android:endY="18" android:type="linear">
                <item android:color="#38BDF8" android:offset="0.0" />
                <item android:color="#7C3AED" android:offset="1.0" />
            </gradient>
        </aapt:attr>
    </path>
    <path
        android:fillColor="#60A5FA"
        android:pathData="M9,14l2.5,-3l2,2l2,-2.5L18.5,14z" />
</vector>
`,
  },
  {
    id: 'ic-card-deep',
    filename: 'ic_card_deep.xml',
    repoPath: 'app/src/main/res/drawable/ic_card_deep.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="52dp"
    android:height="52dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M11,19a8,8 0,1 1,7.5 -10.8"
        android:strokeWidth="1.9"
        android:strokeLineCap="round">
        <aapt:attr name="android:strokeColor">
            <gradient android:startX="3" android:startY="3" android:endX="20" android:endY="20" android:type="linear">
                <item android:color="#38BDF8" android:offset="0.0" />
                <item android:color="#7C3AED" android:offset="1.0" />
            </gradient>
        </aapt:attr>
    </path>
    <path
        android:fillColor="#00000000"
        android:pathData="M3.5,11h9M11,3.2c-2.2,2.2 -2.2,13.4 0,15.6M16.5,16.5m-3.2,0a3.2,3.2 0,1 1,6.4 0a3.2,3.2 0,1 1,-6.4 0M18.9,18.9L21.5,21.5"
        android:strokeWidth="1.9"
        android:strokeLineCap="round"
        android:strokeLineJoin="round">
        <aapt:attr name="android:strokeColor">
            <gradient android:startX="4" android:startY="4" android:endX="21" android:endY="21" android:type="linear">
                <item android:color="#38BDF8" android:offset="0.0" />
                <item android:color="#7C3AED" android:offset="1.0" />
            </gradient>
        </aapt:attr>
    </path>
</vector>
`,
  },
  {
    id: 'ic-card-search',
    filename: 'ic_card_search.xml',
    repoPath: 'app/src/main/res/drawable/ic_card_search.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="52dp"
    android:height="52dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M11,5H5a2,2 0,0 0,-2 2v12a2,2 0,0 0,2 2h12a2,2 0,0 0,2 -2v-4"
        android:strokeWidth="1.9"
        android:strokeLineCap="round"
        android:strokeLineJoin="round">
        <aapt:attr name="android:strokeColor">
            <gradient android:startX="3" android:startY="5" android:endX="20" android:endY="21" android:type="linear">
                <item android:color="#38BDF8" android:offset="0.0" />
                <item android:color="#7C3AED" android:offset="1.0" />
            </gradient>
        </aapt:attr>
    </path>
    <path
        android:fillColor="#60A5FA"
        android:pathData="M6,17l3.2,-4l2.4,2.6l2,-2.2l2.9,3.6z" />
    <path
        android:fillColor="#00000000"
        android:pathData="M16.5,7.5m-3.2,0a3.2,3.2 0,1 1,6.4 0a3.2,3.2 0,1 1,-6.4 0M18.9,9.9L21.5,12.5"
        android:strokeWidth="1.9"
        android:strokeLineCap="round">
        <aapt:attr name="android:strokeColor">
            <gradient android:startX="13" android:startY="4" android:endX="21" android:endY="13" android:type="linear">
                <item android:color="#38BDF8" android:offset="0.0" />
                <item android:color="#7C3AED" android:offset="1.0" />
            </gradient>
        </aapt:attr>
    </path>
</vector>
`,
  },
  {
    id: 'ic-card-fast',
    filename: 'ic_card_fast.xml',
    repoPath: 'app/src/main/res/drawable/ic_card_fast.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="52dp"
    android:height="52dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M5.6,18.4A9,9 0,1 1,18.4 18.4z"
        android:strokeWidth="1.9"
        android:strokeLineCap="round"
        android:strokeLineJoin="round">
        <aapt:attr name="android:strokeColor">
            <gradient android:startX="3" android:startY="5" android:endX="21" android:endY="19" android:type="linear">
                <item android:color="#38BDF8" android:offset="0.0" />
                <item android:color="#7C3AED" android:offset="1.0" />
            </gradient>
        </aapt:attr>
    </path>
    <path
        android:fillColor="#00000000"
        android:pathData="M12,14l3.5,-4.5"
        android:strokeWidth="2.2"
        android:strokeLineCap="round">
        <aapt:attr name="android:strokeColor">
            <gradient android:startX="11" android:startY="14" android:endX="16" android:endY="9" android:type="linear">
                <item android:color="#38BDF8" android:offset="0.0" />
                <item android:color="#7C3AED" android:offset="1.0" />
            </gradient>
        </aapt:attr>
    </path>
</vector>
`,
  },
  {
    id: 'ic-card-history',
    filename: 'ic_card_history.xml',
    repoPath: 'app/src/main/res/drawable/ic_card_history.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="32dp"
    android:height="32dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M3,12a9,9 0,1 0,3 -6.7L3,8M3,3v5h5M12,7v5l2.5,1.5M18,16v4m-2,-2l2,2l2,-2"
        android:strokeWidth="1.9"
        android:strokeLineCap="round"
        android:strokeLineJoin="round">
        <aapt:attr name="android:strokeColor">
            <gradient android:startX="3" android:startY="3" android:endX="21" android:endY="21" android:type="linear">
                <item android:color="#38BDF8" android:offset="0.0" />
                <item android:color="#7C3AED" android:offset="1.0" />
            </gradient>
        </aapt:attr>
    </path>
</vector>
`,
  },
  {
    id: 'ic-back',
    filename: 'ic_back.xml',
    repoPath: 'app/src/main/res/drawable/ic_back.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M9,6l6,6l-6,6"
        android:strokeWidth="2.2"
        android:strokeColor="#FFFFFF"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-refresh',
    filename: 'ic_refresh.xml',
    repoPath: 'app/src/main/res/drawable/ic_refresh.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M21,12a9,9 0,1 1,-2.64 -6.36M21,3v6h-6"
        android:strokeWidth="2"
        android:strokeColor="#FFFFFF"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-check',
    filename: 'ic_check.xml',
    repoPath: 'app/src/main/res/drawable/ic_check.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M5,13l4,4L19,7"
        android:strokeWidth="2.6"
        android:strokeColor="#FFFFFF"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-download',
    filename: 'ic_download.xml',
    repoPath: 'app/src/main/res/drawable/ic_download.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M12,3v12m-5,-5l5,5l5,-5M5,20h14"
        android:strokeWidth="2.2"
        android:strokeColor="#FFFFFF"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'bg-active-chip',
    filename: 'bg_active_chip.xml',
    repoPath: 'app/src/main/res/drawable/bg_active_chip.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#2563EB" />
    <corners android:radius="10dp" />
    <stroke
        android:width="1dp"
        android:color="#3B82F6" />
</shape>
`,
  },
  {
    id: 'bg-danger-chip',
    filename: 'bg_danger_chip.xml',
    repoPath: 'app/src/main/res/drawable/bg_danger_chip.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#27171B" />
    <corners android:radius="10dp" />
    <stroke
        android:width="1dp"
        android:color="#7F1D1D" />
</shape>
`,
  },
  {
    id: 'bg-url-pill',
    filename: 'bg_url_pill.xml',
    repoPath: 'app/src/main/res/drawable/bg_url_pill.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#1E1F26" />
    <corners android:radius="22dp" />
    <stroke
        android:width="1dp"
        android:color="#2E313E" />
</shape>
`,
  },
  {
    id: 'bg-gradient-download',
    filename: 'bg_gradient_download.xml',
    repoPath: 'app/src/main/res/drawable/bg_gradient_download.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <gradient
        android:angle="0"
        android:endColor="#2563EB"
        android:startColor="#0891B2" />
    <corners android:radius="24dp" />
</shape>
`,
  },
  {
    id: 'bg-badge-count',
    filename: 'bg_badge_count.xml',
    repoPath: 'app/src/main/res/drawable/bg_badge_count.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#0EA5E9" />
    <corners android:radius="11dp" />
    <stroke
        android:width="1.5dp"
        android:color="#121318" />
</shape>
`,
  },
  {
    id: 'bg-pixiv-pager-bar',
    filename: 'bg_pixiv_pager_bar.xml',
    repoPath: 'app/src/main/res/drawable/bg_pixiv_pager_bar.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#3E78D8" />
    <corners android:radius="8dp" />
</shape>
`,
  },
  {
    id: 'bg-white-circle',
    filename: 'bg_white_circle.xml',
    repoPath: 'app/src/main/res/drawable/bg_white_circle.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#FFFFFF" />
</shape>
`,
  },
  {
    id: 'ic-close',
    filename: 'ic_close.xml',
    repoPath: 'app/src/main/res/drawable/ic_close.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M18,6L6,18M6,6l12,12"
        android:strokeWidth="2.2"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-home',
    filename: 'ic_home.xml',
    repoPath: 'app/src/main/res/drawable/ic_home.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M3,10.5L12,3l9,7.5V20a1,1 0,0 1,-1 1h-5v-6h-6v6H4a1,1 0,0 1,-1 -1z"
        android:strokeWidth="1.9"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-arrow-back-web',
    filename: 'ic_arrow_back_web.xml',
    repoPath: 'app/src/main/res/drawable/ic_arrow_back_web.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M9,14L4,9l5,-5M4,9h10.5a5.5,5.5 0,0 1,0 11H11"
        android:strokeWidth="1.9"
        android:strokeColor="#D4D4D8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-arrow-forward-web',
    filename: 'ic_arrow_forward_web.xml',
    repoPath: 'app/src/main/res/drawable/ic_arrow_forward_web.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M15,14l5,-5l-5,-5M20,9H9.5a5.5,5.5 0,0 0,0 11H13"
        android:strokeWidth="1.9"
        android:strokeColor="#D4D4D8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-gallery-grid',
    filename: 'ic_gallery_grid.xml',
    repoPath: 'app/src/main/res/drawable/ic_gallery_grid.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M7,4h12a2,2 0,0 1,2 2v10a2,2 0,0 1,-2 2H7a2,2 0,0 1,-2 -2V6a2,2 0,0 1,2 -2zM3,8v11a2,2 0,0 0,2 2h11"
        android:strokeWidth="1.9"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:fillColor="#E4E4E7"
        android:pathData="M9,14l2.5,-3l2,2l2,-2.5L18.5,14z" />
</vector>
`,
  },
  {
    id: 'ic-bookmark',
    filename: 'ic_bookmark.xml',
    repoPath: 'app/src/main/res/drawable/ic_bookmark.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M6,4h12v17l-6,-4l-6,4z"
        android:strokeWidth="1.9"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-trash',
    filename: 'ic_trash.xml',
    repoPath: 'app/src/main/res/drawable/ic_trash.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M4,7h16M9,7V4h6v3M6,7l1,13a2,2 0,0 0,2 2h6a2,2 0,0 0,2 -2l1,-13"
        android:strokeWidth="1.9"
        android:strokeColor="#D4D4D8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-sliders',
    filename: 'ic_sliders.xml',
    repoPath: 'app/src/main/res/drawable/ic_sliders.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M4,6h16M4,12h16M4,18h16M8,4v4M15,10v4M10,16v4"
        android:strokeWidth="2"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round" />
</vector>
`,
  },
  {
    id: 'ic-shield-scan',
    filename: 'ic_shield_scan.xml',
    repoPath: 'app/src/main/res/drawable/ic_shield_scan.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#0EA5E9"
        android:pathData="M12,2L4,5v6.1c0,5.2 3.4,10 8,11.4c4.6,-1.4 8,-6.2 8,-11.4V5l-8,-3z" />
    <path
        android:fillColor="#00000000"
        android:pathData="M9,12l2,2l4,-4"
        android:strokeWidth="2.2"
        android:strokeColor="#121318"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'layout-home',
    filename: 'activity_home.xml',
    repoPath: 'app/src/main/res/layout/activity_home.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#121318"
    android:fillViewport="true"
    android:layoutDirection="rtl">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="14dp">

        <!-- Top Dark Action Bar -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:paddingHorizontal="4dp">

            <TextView
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:text="أفق للصور"
                android:textColor="#F4F4F5"
                android:textSize="19sp"
                android:textStyle="bold" />

            <ImageButton
                android:id="@+id/btnShareTop"
                android:layout_width="42dp"
                android:layout_height="42dp"
                android:background="?attr/selectableItemBackgroundBorderless"
                android:contentDescription="مشاركة"
                android:src="@drawable/ic_share" />

            <ImageButton
                android:id="@+id/btnHistoryTop"
                android:layout_width="42dp"
                android:layout_height="42dp"
                android:background="?attr/selectableItemBackgroundBorderless"
                android:contentDescription="السجل"
                android:src="@drawable/ic_history_top" />

            <ImageButton
                android:id="@+id/btnSettingsTop"
                android:layout_width="42dp"
                android:layout_height="42dp"
                android:background="?attr/selectableItemBackgroundBorderless"
                android:contentDescription="الإعدادات"
                android:src="@drawable/ic_settings" />
        </LinearLayout>

        <!-- Row 1: Files & Deep Browser -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="12dp"
            android:orientation="horizontal">

            <!-- الملفات -->
            <FrameLayout
                android:id="@+id/cardFiles"
                android:layout_width="0dp"
                android:layout_height="168dp"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:background="@drawable/bg_dark_card"
                android:clickable="true"
                android:focusable="true">

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:padding="12dp">

                    <ImageView
                        android:layout_width="64dp"
                        android:layout_height="64dp"
                        android:contentDescription="الملفات"
                        android:src="@drawable/ic_card_files" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="12dp"
                        android:text="الملفات"
                        android:textColor="#F4F4F5"
                        android:textSize="18sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>

            <!-- متعمق -->
            <FrameLayout
                android:id="@+id/cardDeep"
                android:layout_width="0dp"
                android:layout_height="168dp"
                android:layout_marginStart="6dp"
                android:layout_weight="1"
                android:background="@drawable/bg_dark_card"
                android:clickable="true"
                android:focusable="true">

                <ImageButton
                    android:id="@+id/btnDeepPaste"
                    android:layout_width="36dp"
                    android:layout_height="36dp"
                    android:layout_gravity="top|start"
                    android:layout_margin="8dp"
                    android:background="?attr/selectableItemBackgroundBorderless"
                    android:contentDescription="لصق رابط وفتح متعمق"
                    android:src="@drawable/ic_clipboard_search" />

                <ImageButton
                    android:id="@+id/btnDeepHelp"
                    android:layout_width="36dp"
                    android:layout_height="36dp"
                    android:layout_gravity="top|end"
                    android:layout_margin="8dp"
                    android:background="?attr/selectableItemBackgroundBorderless"
                    android:contentDescription="مساعدة متعمق"
                    android:src="@drawable/ic_help_circle" />

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:padding="12dp">

                    <ImageView
                        android:layout_width="64dp"
                        android:layout_height="64dp"
                        android:contentDescription="متعمق"
                        android:src="@drawable/ic_card_deep" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="12dp"
                        android:text="متعمق"
                        android:textColor="#F4F4F5"
                        android:textSize="18sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>
        </LinearLayout>

        <!-- Row 2: Search & Fast Extract -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="12dp"
            android:orientation="horizontal">

            <!-- بحث -->
            <FrameLayout
                android:id="@+id/cardSearch"
                android:layout_width="0dp"
                android:layout_height="168dp"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:background="@drawable/bg_dark_card"
                android:clickable="true"
                android:focusable="true">

                <ImageButton
                    android:id="@+id/btnSearchHelp"
                    android:layout_width="36dp"
                    android:layout_height="36dp"
                    android:layout_gravity="top|end"
                    android:layout_margin="8dp"
                    android:background="?attr/selectableItemBackgroundBorderless"
                    android:contentDescription="مساعدة بحث"
                    android:src="@drawable/ic_help_circle" />

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:padding="12dp">

                    <ImageView
                        android:layout_width="64dp"
                        android:layout_height="64dp"
                        android:contentDescription="بحث"
                        android:src="@drawable/ic_card_search" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="12dp"
                        android:text="بحث"
                        android:textColor="#F4F4F5"
                        android:textSize="18sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>

            <!-- سريع -->
            <FrameLayout
                android:id="@+id/cardFast"
                android:layout_width="0dp"
                android:layout_height="168dp"
                android:layout_marginStart="6dp"
                android:layout_weight="1"
                android:background="@drawable/bg_dark_card"
                android:clickable="true"
                android:focusable="true">

                <ImageButton
                    android:id="@+id/btnFastPaste"
                    android:layout_width="36dp"
                    android:layout_height="36dp"
                    android:layout_gravity="top|start"
                    android:layout_margin="8dp"
                    android:background="?attr/selectableItemBackgroundBorderless"
                    android:contentDescription="لصق رابط وفحص سريع"
                    android:src="@drawable/ic_clipboard_search" />

                <ImageButton
                    android:id="@+id/btnFastHelp"
                    android:layout_width="36dp"
                    android:layout_height="36dp"
                    android:layout_gravity="top|end"
                    android:layout_margin="8dp"
                    android:background="?attr/selectableItemBackgroundBorderless"
                    android:contentDescription="مساعدة سريع"
                    android:src="@drawable/ic_help_circle" />

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:padding="12dp">

                    <ImageView
                        android:layout_width="64dp"
                        android:layout_height="64dp"
                        android:contentDescription="سريع"
                        android:src="@drawable/ic_card_fast" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="12dp"
                        android:text="سريع"
                        android:textColor="#F4F4F5"
                        android:textSize="18sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>
        </LinearLayout>

        <!-- Download History Row Card -->
        <LinearLayout
            android:id="@+id/cardDownloadHistory"
            android:layout_width="match_parent"
            android:layout_height="70dp"
            android:layout_marginTop="12dp"
            android:background="@drawable/bg_dark_card"
            android:clickable="true"
            android:focusable="true"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:paddingHorizontal="18dp">

            <ImageView
                android:layout_width="32dp"
                android:layout_height="32dp"
                android:contentDescription="سجل التنزيلات"
                android:src="@drawable/ic_card_history" />

            <TextView
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginStart="14dp"
                android:layout_weight="1"
                android:text="سجل التنزيلات"
                android:textColor="#F4F4F5"
                android:textSize="16sp"
                android:textStyle="bold" />
        </LinearLayout>

        <!-- AI Training Lab -->
        <LinearLayout
            android:id="@+id/cardTrainingLab"
            android:layout_width="match_parent"
            android:layout_height="78dp"
            android:layout_marginTop="12dp"
            android:background="@drawable/bg_dark_card"
            android:clickable="true"
            android:focusable="true"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:paddingHorizontal="18dp">

            <ImageView
                android:layout_width="38dp"
                android:layout_height="38dp"
                android:contentDescription="مختبر تدريب AI"
                android:src="@drawable/ic_ai_sparkle" />

            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginStart="14dp"
                android:layout_weight="1"
                android:orientation="vertical">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="مختبر تدريب AI"
                    android:textColor="#F4F4F5"
                    android:textSize="16sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="3dp"
                    android:text="جمع ومراجعة بيانات نموذج أفق الخاص"
                    android:textColor="#A1A1AA"
                    android:textSize="11sp" />
            </LinearLayout>
        </LinearLayout>

        <!-- Direct Quick Access Card (Pixiv + Google) — 100% Free -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="14dp"
            android:background="@drawable/bg_dark_card"
            android:orientation="vertical"
            android:padding="16dp">

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="وصول سريع للمتصفح والصور (مجاني بالكامل)"
                android:textColor="#A1A1AA"
                android:textSize="13sp"
                android:textStyle="bold" />

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="12dp"
                android:orientation="horizontal">

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnQuickPixivHome"
                    android:layout_width="0dp"
                    android:layout_height="44dp"
                    android:layout_marginEnd="6dp"
                    android:layout_weight="1"
                    android:background="@drawable/bg_dark_chip"
                    android:text="Pixiv الرئيسية"
                    android:textAllCaps="false"
                    android:textColor="#F4F4F5"
                    android:textSize="13sp" />

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnQuickPixivDiscovery"
                    android:layout_width="0dp"
                    android:layout_height="44dp"
                    android:layout_marginStart="6dp"
                    android:layout_weight="1"
                    android:background="@drawable/bg_dark_chip"
                    android:text="Pixiv Discovery"
                    android:textAllCaps="false"
                    android:textColor="#F4F4F5"
                    android:textSize="13sp" />
            </LinearLayout>

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="8dp"
                android:orientation="horizontal">

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnQuickPixivLogin"
                    android:layout_width="0dp"
                    android:layout_height="44dp"
                    android:layout_marginEnd="6dp"
                    android:layout_weight="1"
                    android:background="@drawable/bg_dark_chip"
                    android:text="تسجيل دخول Pixiv"
                    android:textAllCaps="false"
                    android:textColor="#60A5FA"
                    android:textSize="13sp" />

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnQuickGoogle"
                    android:layout_width="0dp"
                    android:layout_height="44dp"
                    android:layout_marginStart="6dp"
                    android:layout_weight="1"
                    android:background="@drawable/bg_dark_chip"
                    android:text="متصفح Google"
                    android:textAllCaps="false"
                    android:textColor="#F4F4F5"
                    android:textSize="13sp" />
            </LinearLayout>
        </LinearLayout>

    </LinearLayout>
</ScrollView>
`,
  },
  {
    id: 'layout',
    filename: 'activity_browser.xml',
    repoPath: 'app/src/main/res/layout/activity_browser.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#121318"
    android:layoutDirection="rtl"
    android:orientation="vertical">

    <!-- Top Dark Browser Controls Bar matching Web (RTL: Refresh | URL Pill + Globe + Go | Mobile/Desktop | Settings) -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="#121318"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="8dp"
        android:paddingVertical="8dp">

        <ImageButton
            android:id="@+id/btnBrowserRefresh"
            android:layout_width="38dp"
            android:layout_height="38dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="تحديث"
            android:padding="7dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_refresh" />

        <LinearLayout
            android:layout_width="0dp"
            android:layout_height="40dp"
            android:layout_marginHorizontal="6dp"
            android:layout_weight="1"
            android:background="@drawable/bg_url_pill"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:paddingStart="10dp"
            android:paddingEnd="4dp">

            <ImageView
                android:layout_width="17dp"
                android:layout_height="17dp"
                android:layout_marginEnd="6dp"
                android:contentDescription="رابط"
                android:src="@drawable/ic_globe_sm" />

            <EditText
                android:id="@+id/urlInput"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_weight="1"
                android:background="@android:color/transparent"
                android:ellipsize="end"
                android:hint="أدخل رابط الموقع أو ابحث..."
                android:imeOptions="actionGo"
                android:inputType="textUri"
                android:paddingHorizontal="2dp"
                android:singleLine="true"
                android:textColor="#F4F4F5"
                android:textColorHint="#9CA3AF"
                android:textDirection="ltr"
                android:textSize="12.5sp" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnUrlGo"
                android:layout_width="wrap_content"
                android:layout_height="30dp"
                android:layout_marginStart="4dp"
                android:background="@drawable/bg_url_go_btn"
                android:minWidth="0dp"
                android:paddingHorizontal="12dp"
                android:text="فتح"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="11.5sp"
                android:textStyle="bold" />
        </LinearLayout>

        <ImageButton
            android:id="@+id/btnWebViewMode"
            android:layout_width="36dp"
            android:layout_height="36dp"
            android:layout_marginEnd="2dp"
            android:background="@drawable/bg_circle_overlay"
            android:contentDescription="تبديل وضع الجوال / سطح المكتب"
            android:padding="8dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_smartphone_web" />

        <ImageButton
            android:id="@+id/btnBrowserSettings"
            android:layout_width="36dp"
            android:layout_height="36dp"
            android:background="@drawable/bg_circle_overlay"
            android:contentDescription="الإعدادات"
            android:padding="8dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_settings" />

        <!-- Hidden legacy IDs preserved for backward compatibility -->
        <ImageButton
            android:id="@+id/btnBrowserClose"
            android:layout_width="0dp"
            android:layout_height="0dp"
            android:contentDescription="إغلاق المتصفح"
            android:src="@drawable/ic_close"
            android:visibility="gone" />

        <ImageButton
            android:id="@+id/btnBrowserBookmarks"
            android:layout_width="0dp"
            android:layout_height="0dp"
            android:contentDescription="روابط سريعة"
            android:src="@drawable/ic_bookmark"
            android:visibility="gone" />
    </LinearLayout>

    <ProgressBar
        android:id="@+id/progressBar"
        style="?android:attr/progressBarStyleHorizontal"
        android:layout_width="match_parent"
        android:layout_height="3dp"
        android:max="100"
        android:progressTint="#2563EB"
        android:visibility="gone" />

    <LinearLayout
        android:id="@+id/llImgbbBatchProgress"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="#1A2030"
        android:orientation="vertical"
        android:paddingHorizontal="12dp"
        android:paddingVertical="8dp"
        android:visibility="gone">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <TextView
                android:id="@+id/tvImgbbBatchStatus"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:ellipsize="end"
                android:maxLines="2"
                android:text="جاري رفع صور المجلد إلى ألبوم ImgBB..."
                android:textColor="#BAE6FD"
                android:textSize="11sp"
                android:textStyle="bold" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnImgbbBatchCancel"
                android:layout_width="wrap_content"
                android:layout_height="26dp"
                android:layout_marginStart="8dp"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:paddingHorizontal="8dp"
                android:text="إيقاف"
                android:textAllCaps="false"
                android:textColor="#FCA5A5"
                android:textSize="10sp"
                android:textStyle="bold" />
        </LinearLayout>

        <ProgressBar
            android:id="@+id/pbImgbbBatch"
            style="?android:attr/progressBarStyleHorizontal"
            android:layout_width="match_parent"
            android:layout_height="4dp"
            android:layout_marginTop="5dp"
            android:max="100"
            android:progress="0"
            android:progressTint="#38BDF8" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/aiStatusBar"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="#064E3B"
        android:orientation="vertical"
        android:paddingHorizontal="12dp"
        android:paddingVertical="6dp"
        android:visibility="gone">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <TextView
                android:id="@+id/tvAiStatusBanner"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:text="التلقائي AI مفعّل — يبحث عن البطاقات المحذوفة (削除済み) ويزيل القلب بهدوء"
                android:textColor="#D1FAE5"
                android:textSize="11sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tvAiTimerBadge"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginStart="6dp"
                android:background="@drawable/bg_dark_chip"
                android:paddingHorizontal="7dp"
                android:paddingVertical="2dp"
                android:text="1.9 ث"
                android:textColor="#6EE7B7"
                android:textSize="10sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tvAiSpeedQuick"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginStart="4dp"
                android:background="@drawable/bg_dark_chip"
                android:paddingHorizontal="8dp"
                android:paddingVertical="3dp"
                android:text="1.9 ث"
                android:textColor="#FCD34D"
                android:textSize="10sp"
                android:textStyle="bold" />
        </LinearLayout>

        <ProgressBar
            android:id="@+id/pbAiTimer"
            style="?android:attr/progressBarStyleHorizontal"
            android:layout_width="match_parent"
            android:layout_height="4dp"
            android:layout_marginTop="4dp"
            android:max="100"
            android:progress="0"
            android:progressTint="#34D399" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginEnd="6dp"
                android:text="تلقائي الصفحة:"
                android:textColor="#A7F3D0"
                android:textSize="10sp"
                android:textStyle="bold" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnAiPagePrev"
                android:layout_width="wrap_content"
                android:layout_height="26dp"
                android:layout_marginEnd="4dp"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:paddingHorizontal="8dp"
                android:text="السابق"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="10sp"
                android:textStyle="bold" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnAiPageOff"
                android:layout_width="wrap_content"
                android:layout_height="26dp"
                android:layout_marginEnd="4dp"
                android:background="@drawable/bg_active_chip"
                android:minWidth="0dp"
                android:paddingHorizontal="8dp"
                android:text="متوقف"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="10sp"
                android:textStyle="bold" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnAiPageNext"
                android:layout_width="wrap_content"
                android:layout_height="26dp"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:paddingHorizontal="8dp"
                android:text="التالي"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="10sp"
                android:textStyle="bold" />
        </LinearLayout>
    </LinearLayout>

    <!-- Page viewport with a movable AI Auto floating button -->
    <FrameLayout
        android:id="@+id/browserContentFrame"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:clipChildren="false"
        android:clipToPadding="false">

        <WebView
            android:id="@+id/webView"
            android:layout_width="match_parent"
            android:layout_height="match_parent" />

        <TextView
            android:id="@+id/tvBrowserOfflineBanner"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_gravity="top"
            android:background="@drawable/bg_offline_banner"
            android:elevation="10dp"
            android:gravity="center"
            android:paddingHorizontal="12dp"
            android:paddingVertical="7dp"
            android:text="لا يوجد اتصال بالإنترنت — قد لا تعمل بعض الصفحات"
            android:textColor="#FECACA"
            android:textSize="11sp"
            android:textStyle="bold"
            android:visibility="gone" />

        <!-- AI Auto pill is now docked inside the bottom toolbar matching Web -->

        <!-- Floating smart AI cursor overlay (non-blocking) -->
        <LinearLayout
            android:id="@+id/llBrowserAiCursorWrap"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:clickable="false"
            android:elevation="24dp"
            android:focusable="false"
            android:gravity="top"
            android:importantForAccessibility="noHideDescendants"
            android:orientation="horizontal"
            android:visibility="gone">

            <FrameLayout
                android:layout_width="52dp"
                android:layout_height="52dp"
                android:clickable="false"
                android:focusable="false">

                <View
                    android:id="@+id/viewBrowserAiRipple"
                    android:layout_width="48dp"
                    android:layout_height="48dp"
                    android:layout_gravity="center"
                    android:alpha="0"
                    android:background="@drawable/bg_smart_ripple" />

                <View
                    android:id="@+id/viewBrowserAiReticle"
                    android:layout_width="28dp"
                    android:layout_height="28dp"
                    android:layout_gravity="center"
                    android:background="@drawable/bg_smart_reticle" />

                <ImageView
                    android:id="@+id/viewBrowserAiCursor"
                    android:layout_width="26dp"
                    android:layout_height="26dp"
                    android:layout_gravity="center"
                    android:contentDescription="مؤشر AI Auto"
                    android:src="@drawable/ic_smart_cursor" />
            </FrameLayout>

            <TextView
                android:id="@+id/tvBrowserAiCursorLabel"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginStart="2dp"
                android:layout_marginTop="24dp"
                android:background="@drawable/bg_smart_cursor_label"
                android:elevation="4dp"
                android:ellipsize="end"
                android:maxLines="1"
                android:maxWidth="240dp"
                android:paddingHorizontal="10dp"
                android:paddingVertical="6dp"
                android:text="تحديد الهدف · AI Auto"
                android:textColor="#F4F4F5"
                android:textDirection="rtl"
                android:textSize="11sp"
                android:textStyle="bold" />
        </LinearLayout>

    </FrameLayout>

    <!-- Bottom Dark Browser Toolbar matching Web (RTL: Download Square | AI تلقائي Pill | Folder | Gallery | Shield | Home | Forward | Back) -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="54dp"
        android:background="#16171D"
        android:clipChildren="false"
        android:clipToPadding="false"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="8dp">

        <!-- Rounded Square Blue Download CTA + Counter Badge -->
        <FrameLayout
            android:id="@+id/fabContainer"
            android:layout_width="46dp"
            android:layout_height="44dp"
            android:layout_marginEnd="6dp"
            android:clipChildren="false"
            android:clipToPadding="false">

            <ImageButton
                android:id="@+id/fabDownload"
                android:layout_width="40dp"
                android:layout_height="36dp"
                android:layout_gravity="center"
                android:background="@drawable/bg_download_square"
                android:contentDescription="تحميل الصور المكتشفة"
                android:padding="8dp"
                android:scaleType="centerInside"
                android:src="@drawable/ic_download" />

            <TextView
                android:id="@+id/tvFabBadge"
                android:layout_width="wrap_content"
                android:layout_height="18dp"
                android:layout_gravity="top|end"
                android:background="@drawable/bg_badge_count"
                android:elevation="6dp"
                android:gravity="center"
                android:minWidth="18dp"
                android:paddingHorizontal="4dp"
                android:text="0"
                android:textColor="#FFFFFF"
                android:textSize="9.5sp"
                android:textStyle="bold"
                android:visibility="gone" />
        </FrameLayout>

        <!-- Docked AI تلقائي Pill matching Web toolbar -->
        <TextView
            android:id="@+id/btnAiAutoToggle"
            android:layout_width="wrap_content"
            android:layout_height="34dp"
            android:layout_marginEnd="6dp"
            android:background="@drawable/bg_browser_ai_pill"
            android:clickable="true"
            android:contentDescription="إعدادات AI Auto"
            android:drawableEnd="@drawable/ic_chevron_down_sm"
            android:drawablePadding="4dp"
            android:drawableStart="@drawable/ic_sparkles_cyan"
            android:focusable="true"
            android:gravity="center"
            android:includeFontPadding="false"
            android:paddingHorizontal="10dp"
            android:text="AI تلقائي"
            android:textColor="#E2E8F0"
            android:textSize="11sp"
            android:textStyle="bold" />

        <View
            android:layout_width="0dp"
            android:layout_height="1dp"
            android:layout_weight="1" />

        <ImageButton
            android:id="@+id/btnWebFiles"
            android:layout_width="34dp"
            android:layout_height="34dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="المجلدات والملفات"
            android:padding="7dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_folder_open_sm" />

        <ImageButton
            android:id="@+id/btnWebGallery"
            android:layout_width="34dp"
            android:layout_height="34dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="معرض الصور المكتشفة"
            android:padding="6dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_gallery_grid" />

        <ImageButton
            android:id="@+id/btnWebQuickScan"
            android:layout_width="34dp"
            android:layout_height="34dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="إعادة فحص الصور"
            android:padding="6dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_shield_scan" />

        <ImageButton
            android:id="@+id/btnWebHome"
            android:layout_width="34dp"
            android:layout_height="34dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="الصفحة الرئيسية"
            android:padding="6dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_home" />

        <ImageButton
            android:id="@+id/btnWebForward"
            android:layout_width="32dp"
            android:layout_height="34dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="التالي"
            android:padding="6dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_arrow_forward_web" />

        <ImageButton
            android:id="@+id/btnWebBack"
            android:layout_width="32dp"
            android:layout_height="34dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="السابق"
            android:padding="6dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_arrow_back_web" />
    </LinearLayout>

    <!-- Divider -->
    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:background="#262833" />

    <!-- Bottom Tab Bar (Chrome-Style Circular Tabs + New Tab + [N] Groups Counter) -->
    <LinearLayout
        android:id="@+id/bottomTabBar"
        android:layout_width="match_parent"
        android:layout_height="54dp"
        android:background="#16171D"
        android:clipChildren="false"
        android:clipToPadding="false"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="8dp">

        <androidx.recyclerview.widget.RecyclerView
            android:id="@+id/rvBottomTabs"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:clipChildren="false"
            android:clipToPadding="false"
            android:paddingVertical="3dp" />

        <ImageButton
            android:id="@+id/btnNewTab"
            android:layout_width="36dp"
            android:layout_height="36dp"
            android:layout_marginStart="6dp"
            android:background="@drawable/bg_tab_circle_inactive"
            android:contentDescription="تبويب جديد"
            android:padding="9dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_plus" />

        <ImageButton
            android:id="@+id/btnTabFolderQuick"
            android:layout_width="36dp"
            android:layout_height="36dp"
            android:layout_marginStart="4dp"
            android:background="@drawable/bg_tab_circle_inactive"
            android:contentDescription="مجموعات التبويبات"
            android:padding="8dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_folder_open_sm" />

        <FrameLayout
            android:id="@+id/btnTabGroups"
            android:layout_width="38dp"
            android:layout_height="38dp"
            android:layout_marginStart="4dp"
            android:clickable="true"
            android:contentDescription="التبويبات والمجموعات"
            android:focusable="true">

            <TextView
                android:id="@+id/tvTabCountBadge"
                android:layout_width="22dp"
                android:layout_height="22dp"
                android:layout_gravity="center"
                android:background="@drawable/bg_tab_count_box"
                android:gravity="center"
                android:text="1"
                android:textColor="#E4E4E7"
                android:textSize="11sp"
                android:textStyle="bold" />
        </FrameLayout>

        <ImageButton
            android:id="@+id/btnBrowserMenu"
            android:layout_width="38dp"
            android:layout_height="40dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="قائمة المتصفح"
            android:padding="8dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_more_vert" />
    </LinearLayout>

</LinearLayout>
`,
  },
  {
    id: 'layout-gallery',
    filename: 'activity_gallery.xml',
    repoPath: 'app/src/main/res/layout/activity_gallery.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#121318"
    android:layoutDirection="rtl"
    android:orientation="vertical">

    <!-- Header matching Web ExtractedImagesView.tsx (#15161D) -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="54dp"
        android:background="#15161D"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="8dp">

        <ImageButton
            android:id="@+id/btnGalleryBack"
            android:layout_width="40dp"
            android:layout_height="40dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="رجوع"
            android:padding="9dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_arrow_right_web" />

        <TextView
            android:id="@+id/tvGalleryTitle"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:layout_weight="1"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="تصفية: 0 / 0"
            android:textAlignment="viewStart"
            android:textColor="#FFFFFF"
            android:textDirection="rtl"
            android:textSize="16sp"
            android:textStyle="bold" />

        <ImageButton
            android:id="@+id/btnRangeSelect"
            android:layout_width="38dp"
            android:layout_height="38dp"
            android:layout_marginEnd="4dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="وضع تحديد النطاق"
            android:padding="7dp"
            android:src="@drawable/ic_layers_range" />

        <ImageButton
            android:id="@+id/btnGalleryFilter"
            android:layout_width="38dp"
            android:layout_height="38dp"
            android:layout_marginEnd="4dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="تصفية وترتيب"
            android:padding="7dp"
            android:src="@drawable/ic_sliders" />

        <ImageButton
            android:id="@+id/btnGalleryMore"
            android:layout_width="38dp"
            android:layout_height="38dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="المزيد"
            android:padding="7dp"
            android:src="@drawable/ic_more_vert" />
    </LinearLayout>

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:background="#27272A" />

    <!-- Sub Status Strip (auto-collapses cleanly when all images load with zero failures, matching Web) -->
    <LinearLayout
        android:id="@+id/llGalleryStatsStrip"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="#1B1C24"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="16dp"
        android:paddingVertical="8dp">

        <TextView
            android:id="@+id/tvGalleryStats"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:text="تم تحميل 0 من 0 صورة"
            android:textAlignment="viewStart"
            android:textColor="#A1A1AA"
            android:textSize="12sp" />

        <!-- Deep scan ring is rendered centered inside the grid FrameLayout matching Web -->

        <TextView
            android:id="@+id/tvRetryFailed"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:background="@drawable/bg_danger_chip"
            android:paddingHorizontal="10dp"
            android:paddingVertical="3dp"
            android:text="إعادة محاولة 0 فاشلة"
            android:textColor="#FCA5A5"
            android:textSize="11sp"
            android:visibility="gone" />
    </LinearLayout>

    <View
        android:id="@+id/viewGalleryStatsDivider"
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:background="#27272A" />

    <!-- Duplicate Removal Quick Toggle Bar matching web screenshot -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="#16171F"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="12dp"
        android:paddingVertical="8dp">

        <Switch
            android:id="@+id/swGalleryDedupe"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layoutDirection="ltr"
            android:minWidth="44dp"
            android:showText="false"
            android:thumb="@drawable/bg_switch_thumb"
            android:track="@drawable/bg_switch_track" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginStart="8dp"
            android:text="إزالة المتكررة"
            android:textColor="#F4F4F5"
            android:textSize="12sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvGalleryDedupeCount"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:layout_weight="1"
            android:text=""
            android:textColor="#38BDF8"
            android:textSize="12sp"
            android:textStyle="bold" />

        <LinearLayout
            android:layout_width="wrap_content"
            android:layout_height="34dp"
            android:background="@drawable/bg_dedupe_group"
            android:orientation="horizontal"
            android:padding="1dp">

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnGalleryDedupeBest"
                android:layout_width="wrap_content"
                android:layout_height="match_parent"
                android:background="@drawable/bg_dedupe_seg_best_active"
                android:minWidth="0dp"
                android:paddingHorizontal="12dp"
                android:text="أفضل جودة"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="11sp"
                android:textStyle="bold" />

            <View
                android:layout_width="1dp"
                android:layout_height="match_parent"
                android:background="#3F3F46" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnGalleryDedupeLowest"
                android:layout_width="wrap_content"
                android:layout_height="match_parent"
                android:background="@android:color/transparent"
                android:minWidth="0dp"
                android:paddingHorizontal="12dp"
                android:text="أقل جودة"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="11sp"
                android:textStyle="bold" />
        </LinearLayout>
    </LinearLayout>

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:background="#262A36" />

    <!-- Offline status banner -->
    <TextView
        android:id="@+id/tvGalleryOfflineBanner"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="@drawable/bg_offline_banner"
        android:gravity="center"
        android:paddingHorizontal="12dp"
        android:paddingVertical="6dp"
        android:text="لا يوجد اتصال بالإنترنت — قد لا تكتمل عمليات التحميل"
        android:textColor="#FECACA"
        android:textSize="11sp"
        android:textStyle="bold"
        android:visibility="gone" />

    <!-- Live ImgBB Upload / Prep Progress Banner -->
    <LinearLayout
        android:id="@+id/llGalleryImgbbBanner"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="@drawable/bg_imgbb_banner"
        android:orientation="vertical"
        android:paddingHorizontal="12dp"
        android:paddingVertical="8dp"
        android:visibility="gone">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <TextView
                android:id="@+id/tvGalleryImgbbStatus"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:ellipsize="end"
                android:maxLines="1"
                android:text="جاري تجهيز الصور للرفع إلى ImgBB..."
                android:textColor="#BAE6FD"
                android:textSize="11sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tvGalleryImgbbPct"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginStart="8dp"
                android:fontFamily="monospace"
                android:text="0%"
                android:textColor="#38BDF8"
                android:textSize="11sp"
                android:textStyle="bold" />
        </LinearLayout>

        <ProgressBar
            android:id="@+id/pbGalleryImgbb"
            style="?android:attr/progressBarStyleHorizontal"
            android:layout_width="match_parent"
            android:layout_height="5dp"
            android:layout_marginTop="6dp"
            android:max="100"
            android:progress="0"
            android:progressTint="#38BDF8" />
    </LinearLayout>

    <!-- Live Smart AI Task Strip -->
    <LinearLayout
        android:id="@+id/llGalleryAiTaskStrip"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="#0F172A"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="12dp"
        android:paddingVertical="6dp"
        android:visibility="gone">

        <ProgressBar
            android:id="@+id/pbGalleryAiTask"
            android:layout_width="16dp"
            android:layout_height="16dp"
            android:indeterminateTint="#38BDF8" />

        <TextView
            android:id="@+id/tvGalleryAiTaskText"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="8dp"
            android:layout_weight="1"
            android:ellipsize="end"
            android:maxLines="2"
            android:text="جاري تنفيذ مهمة AI Auto..."
            android:textColor="#E0F2FE"
            android:textDirection="rtl"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>

    <!-- Grid + Floating Bottom-Center Deep Scan Circular Ring + Smart AI Cursor -->
    <FrameLayout
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1">

        <androidx.recyclerview.widget.RecyclerView
            android:id="@+id/rvGallery"
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:clipToPadding="false"
            android:padding="6dp" />

        <!-- Bottom-Centered Circular Deep Scan Progress Ring matching Web ExtractedImagesView.tsx (96dp, #D4D4D8 inner disk, blue gradient arc) -->
        <FrameLayout
            android:id="@+id/deepScanOverlay"
            android:layout_width="96dp"
            android:layout_height="96dp"
            android:layout_gravity="bottom|center_horizontal"
            android:layout_marginBottom="16dp"
            android:elevation="18dp"
            android:visibility="gone">

            <ProgressBar
                android:id="@+id/pbGalleryDeepRing"
                style="?android:attr/progressBarStyleHorizontal"
                android:layout_width="96dp"
                android:layout_height="96dp"
                android:layout_gravity="center"
                android:indeterminate="false"
                android:max="1000"
                android:progress="0"
                android:progressDrawable="@drawable/pb_deep_blue_arc" />

            <LinearLayout
                android:layout_width="78dp"
                android:layout_height="78dp"
                android:layout_gravity="center"
                android:background="@drawable/bg_deep_circle_gray"
                android:elevation="4dp"
                android:gravity="center"
                android:orientation="vertical">

                <TextView
                    android:id="@+id/tvGalleryDeepPct"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:fontFamily="monospace"
                    android:text="% 0"
                    android:textColor="#111827"
                    android:textDirection="ltr"
                    android:textSize="17sp"
                    android:textStyle="bold" />

                <TextView
                    android:id="@+id/tvGalleryDeepLabel"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="2dp"
                    android:text="متعمق"
                    android:textColor="#1F2937"
                    android:textSize="11sp"
                    android:textStyle="bold" />
            </LinearLayout>
        </FrameLayout>

        <FrameLayout
            android:id="@+id/llGalleryAiCursorWrap"
            android:layout_width="52dp"
            android:layout_height="52dp"
            android:clickable="false"
            android:elevation="24dp"
            android:focusable="false"
            android:importantForAccessibility="noHideDescendants"
            android:visibility="gone">

            <View
                android:id="@+id/viewGalleryAiRipple"
                android:layout_width="48dp"
                android:layout_height="48dp"
                android:layout_gravity="center"
                android:alpha="0"
                android:background="@drawable/bg_smart_ripple" />

            <View
                android:id="@+id/viewGalleryAiReticle"
                android:layout_width="28dp"
                android:layout_height="28dp"
                android:layout_gravity="center"
                android:background="@drawable/bg_smart_reticle" />

            <ImageView
                android:id="@+id/viewGalleryAiCursor"
                android:layout_width="26dp"
                android:layout_height="26dp"
                android:layout_gravity="center"
                android:contentDescription="مؤشر AI Auto"
                android:src="@drawable/ic_smart_cursor" />
        </FrameLayout>

        <TextView
            android:id="@+id/tvGalleryAiCursorLabel"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="@drawable/bg_smart_cursor_label"
            android:clickable="false"
            android:elevation="24dp"
            android:ellipsize="end"
            android:focusable="false"
            android:importantForAccessibility="no"
            android:maxLines="1"
            android:maxWidth="240dp"
            android:paddingHorizontal="12dp"
            android:paddingVertical="5dp"
            android:text="اختيار · AI Auto"
            android:textColor="#F4F4F5"
            android:textDirection="rtl"
            android:textSize="11sp"
            android:textStyle="bold"
            android:visibility="gone" />
    </FrameLayout>

    <!-- Hidden utility strip preserved for existing view bindings (actions moved into overflow menu matching Web clean footer) -->
    <LinearLayout
        android:id="@+id/llGalleryMicroUtilityStrip"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:orientation="horizontal"
        android:visibility="gone">

        <TextView
            android:id="@+id/btnGalleryAiAuto"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="@drawable/bg_ai_auto_pill"
            android:text="AI AUTO"
            android:visibility="gone" />

        <TextView
            android:id="@+id/btnAiTags"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="@drawable/bg_ai_tags_pill"
            android:text="TAGS"
            android:visibility="gone" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnDownloadZip"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="@drawable/bg_gallery_footer_btn"
            android:text="ZIP"
            android:textAllCaps="false"
            android:visibility="gone" />
    </LinearLayout>

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:background="#27272A" />

    <!-- Bottom Action Bar matching Web ExtractedImagesView.tsx (#15161D, 12dp rounded buttons) -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="#15161D"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="16dp"
        android:paddingVertical="12dp">

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnSelectAll"
            android:layout_width="wrap_content"
            android:layout_height="44dp"
            android:layout_marginEnd="10dp"
            android:background="@drawable/bg_gallery_footer_btn"
            android:drawablePadding="6dp"
            android:drawableStart="@drawable/ic_select_all_checks"
            android:minWidth="0dp"
            android:paddingHorizontal="14dp"
            android:text="تحديد الكل"
            android:textAllCaps="false"
            android:textColor="#E4E4E7"
            android:textSize="12sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnDownloadSelected"
            android:layout_width="0dp"
            android:layout_height="44dp"
            android:layout_weight="1"
            android:background="@drawable/bg_gallery_cta_rect"
            android:drawablePadding="8dp"
            android:drawableStart="@drawable/ic_download"
            android:gravity="center"
            android:paddingHorizontal="16dp"
            android:text="تحميل الكل (0)"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="14sp"
            android:textStyle="bold" />
    </LinearLayout>

</LinearLayout>
`,
  },
  {
    id: 'item-gallery',
    filename: 'item_gallery_image.xml',
    repoPath: 'app/src/main/res/layout/item_gallery_image.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_margin="4dp"
    android:background="@drawable/bg_gallery_card"
    android:layoutDirection="rtl"
    android:orientation="vertical">

    <FrameLayout
        android:id="@+id/frameThumbContainer"
        android:layout_width="match_parent"
        android:layout_height="120dp"
        android:background="#101116">

        <ImageView
            android:id="@+id/ivThumb"
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:contentDescription="معاينة الصورة"
            android:scaleType="centerCrop" />

        <View
            android:id="@+id/viewSelectedBorder"
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:background="@drawable/bg_selected_ring"
            android:visibility="gone" />

        <!-- Top-Right (RTL Start): Sky Check Badge matching Web (visible only when selected) -->
        <ImageButton
            android:id="@+id/btnCheckOverlay"
            android:layout_width="24dp"
            android:layout_height="24dp"
            android:layout_gravity="top|start"
            android:layout_margin="8dp"
            android:background="@drawable/bg_circle_check_selected"
            android:contentDescription="تحديد الصورة"
            android:padding="5dp"
            android:src="@drawable/ic_check_dark"
            android:visibility="gone" />

        <!-- Top-Left (RTL End): Translucent Expand Button matching Web bg-zinc-700/75 -->
        <ImageButton
            android:id="@+id/btnExpandOverlay"
            android:layout_width="32dp"
            android:layout_height="32dp"
            android:layout_gravity="top|end"
            android:layout_margin="8dp"
            android:background="@drawable/bg_circle_overlay"
            android:contentDescription="عرض مكبّر"
            android:padding="8dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_expand" />
    </FrameLayout>

    <!-- Clean Web-matched Metadata: Dimensions + Format ONLY (no clutter) -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_horizontal"
        android:layoutDirection="ltr"
        android:orientation="vertical"
        android:paddingHorizontal="6dp"
        android:paddingVertical="7dp">

        <TextView
            android:id="@+id/tvDimensions"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:fontFamily="monospace"
            android:gravity="center"
            android:maxLines="1"
            android:text="..."
            android:textColor="#F4F4F5"
            android:textSize="11sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvTypeSize"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:ellipsize="end"
            android:fontFamily="monospace"
            android:gravity="center"
            android:maxLines="1"
            android:text="IMAGE"
            android:textColor="#A1A1AA"
            android:textSize="10sp" />

        <TextView
            android:id="@+id/tvOrderNo"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="1dp"
            android:fontFamily="monospace"
            android:gravity="center"
            android:maxLines="1"
            android:text="No. 1"
            android:textColor="#A1A1AA"
            android:textSize="10sp" />
    </LinearLayout>

</LinearLayout>
`,
  },
  {
    id: 'layout-files',
    filename: 'activity_files.xml',
    repoPath: 'app/src/main/res/layout/activity_files.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#121318"
    android:layoutDirection="rtl"
    android:orientation="vertical">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="56dp"
        android:background="#121318"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="10dp">

        <ImageButton
            android:id="@+id/btnFilesBack"
            android:layout_width="40dp"
            android:layout_height="40dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="رجوع"
            android:src="@drawable/ic_back" />

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:layout_weight="1"
            android:text="مجلد الصور"
            android:textColor="#F4F4F5"
            android:textSize="18sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnFilesNewFolder"
            android:layout_width="wrap_content"
            android:layout_height="34dp"
            android:layout_marginEnd="6dp"
            android:background="@drawable/bg_active_chip"
            android:minWidth="0dp"
            android:paddingHorizontal="10dp"
            android:text="+ مجلد"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="12sp"
            android:textStyle="bold" />

        <ImageButton
            android:id="@+id/btnFilesRefresh"
            android:layout_width="40dp"
            android:layout_height="40dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="تحديث الملفات"
            android:src="@drawable/ic_refresh" />
    </LinearLayout>

    <TextView
        android:id="@+id/tvFilesSubtitle"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:paddingHorizontal="16dp"
        android:paddingBottom="6dp"
        android:text="يتم حفظ الصور والمجلدات في Downloads/OfoqImages — اضغط للمعاينة أو المشاركة"
        android:textColor="#71717A"
        android:textSize="12sp" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="12dp"
        android:paddingBottom="4dp">

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnUploadImgBB"
            android:layout_width="0dp"
            android:layout_height="40dp"
            android:layout_weight="1"
            android:background="@drawable/bg_active_chip"
            android:text="اختر صورة (ImgBB)"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="11.5sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnUploadFolderImgbb"
            android:layout_width="0dp"
            android:layout_height="40dp"
            android:layout_marginStart="6dp"
            android:layout_weight="1"
            android:background="@drawable/bg_dark_chip"
            android:text="رفع العرض (API)"
            android:textAllCaps="false"
            android:textColor="#38BDF8"
            android:textSize="11.5sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnManageImgbbAlbums"
            android:layout_width="wrap_content"
            android:layout_height="40dp"
            android:layout_marginStart="6dp"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:paddingHorizontal="10dp"
            android:text="الألبومات"
            android:textAllCaps="false"
            android:textColor="#93C5FD"
            android:textSize="11sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnImgBBSettings"
            android:layout_width="wrap_content"
            android:layout_height="40dp"
            android:layout_marginStart="6dp"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:paddingHorizontal="10dp"
            android:text="مفتاح API"
            android:textAllCaps="false"
            android:textColor="#F4F4F5"
            android:textSize="11sp" />
    </LinearLayout>

    <EditText
        android:id="@+id/etFilesSearch"
        android:layout_width="match_parent"
        android:layout_height="40dp"
        android:layout_marginHorizontal="12dp"
        android:layout_marginBottom="6dp"
        android:background="@drawable/bg_dark_chip"
        android:hint="ابحث بالوسوم (#tag) أو اسم المؤلف أو العنوان..."
        android:imeOptions="actionSearch"
        android:inputType="text"
        android:paddingHorizontal="12dp"
        android:singleLine="true"
        android:textColor="#F4F4F5"
        android:textColorHint="#71717A"
        android:textSize="12sp" />

    <HorizontalScrollView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:clipToPadding="false"
        android:paddingHorizontal="12dp"
        android:paddingBottom="6dp"
        android:scrollbars="none">

        <LinearLayout
            android:id="@+id/llFilesFilterChips"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal" />
    </HorizontalScrollView>

    <HorizontalScrollView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:clipToPadding="false"
        android:paddingHorizontal="12dp"
        android:paddingBottom="8dp"
        android:scrollbars="none">

        <LinearLayout
            android:id="@+id/llFilesFoldersBar"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal" />
    </HorizontalScrollView>

    <LinearLayout
        android:id="@+id/llFolderTagsPanel"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginHorizontal="12dp"
        android:layout_marginBottom="8dp"
        android:background="@drawable/bg_menu_surface"
        android:orientation="vertical"
        android:padding="12dp"
        android:visibility="gone">

        <TextView
            android:id="@+id/tvFolderTitleHeader"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="2"
            android:text="مجلد Pixiv"
            android:textColor="#F4F4F5"
            android:textSize="14sp"
            android:textStyle="bold" />

        <HorizontalScrollView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:scrollbars="none">

            <LinearLayout
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:gravity="center_vertical"
                android:orientation="horizontal">

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnGenerateFolderAiTags"
                    android:layout_width="wrap_content"
                    android:layout_height="30dp"
                    android:background="@drawable/bg_dark_chip"
                    android:minWidth="0dp"
                    android:paddingHorizontal="10dp"
                    android:text="وسوم AI"
                    android:textAllCaps="false"
                    android:textColor="#38BDF8"
                    android:textSize="11sp"
                    android:textStyle="bold" />

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnCreateImgbbAlbum"
                    android:layout_width="wrap_content"
                    android:layout_height="30dp"
                    android:layout_marginStart="6dp"
                    android:background="@drawable/bg_active_chip"
                    android:minWidth="0dp"
                    android:paddingHorizontal="10dp"
                    android:text="ألبوم ImgBB"
                    android:textAllCaps="false"
                    android:textColor="#FFFFFF"
                    android:textSize="11sp"
                    android:textStyle="bold" />

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnExportFolderZip"
                    android:layout_width="wrap_content"
                    android:layout_height="30dp"
                    android:layout_marginStart="6dp"
                    android:background="@drawable/bg_dark_chip"
                    android:minWidth="0dp"
                    android:paddingHorizontal="10dp"
                    android:text="تصدير ZIP"
                    android:textAllCaps="false"
                    android:textColor="#34D399"
                    android:textSize="11sp"
                    android:textStyle="bold" />

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnEditFolderTags"
                    android:layout_width="wrap_content"
                    android:layout_height="30dp"
                    android:layout_marginStart="6dp"
                    android:background="@drawable/bg_dark_chip"
                    android:minWidth="0dp"
                    android:paddingHorizontal="10dp"
                    android:text="الوسوم"
                    android:textAllCaps="false"
                    android:textColor="#F4F4F5"
                    android:textSize="11sp"
                    android:textStyle="bold" />

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnRenameFolder"
                    android:layout_width="wrap_content"
                    android:layout_height="30dp"
                    android:layout_marginStart="6dp"
                    android:background="@drawable/bg_dark_chip"
                    android:minWidth="0dp"
                    android:paddingHorizontal="10dp"
                    android:text="تعديل"
                    android:textAllCaps="false"
                    android:textColor="#E4E4E7"
                    android:textSize="11sp"
                    android:textStyle="bold" />

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnCopyFolderTags"
                    android:layout_width="wrap_content"
                    android:layout_height="30dp"
                    android:layout_marginStart="6dp"
                    android:background="@drawable/bg_dark_chip"
                    android:minWidth="0dp"
                    android:paddingHorizontal="10dp"
                    android:text="نسخ"
                    android:textAllCaps="false"
                    android:textColor="#93C5FD"
                    android:textSize="11sp"
                    android:textStyle="bold" />

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnFolderMoreActions"
                    android:layout_width="wrap_content"
                    android:layout_height="30dp"
                    android:layout_marginStart="6dp"
                    android:background="@drawable/bg_dark_chip"
                    android:minWidth="0dp"
                    android:paddingHorizontal="10dp"
                    android:text="المزيد"
                    android:textAllCaps="false"
                    android:textColor="#FBBF24"
                    android:textSize="11sp"
                    android:textStyle="bold" />
            </LinearLayout>
        </HorizontalScrollView>

        <TextView
            android:id="@+id/tvFolderAuthorHeader"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:textColor="#A1A1AA"
            android:textSize="11sp"
            android:visibility="gone" />

        <TextView
            android:id="@+id/tvFolderTags"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:lineSpacingExtra="3dp"
            android:text="لا توجد وسوم محفوظة بعد"
            android:textColor="#93C5FD"
            android:textSize="12sp" />
    </LinearLayout>

    <TextView
        android:id="@+id/tvFilesEmpty"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:gravity="center"
        android:padding="32dp"
        android:text="لا توجد بيانات"
        android:textColor="#71717A"
        android:textSize="15sp"
        android:visibility="gone" />

    <androidx.recyclerview.widget.RecyclerView
        android:id="@+id/rvFiles"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:padding="8dp" />

</LinearLayout>
`,
  },
  {
    id: 'layout-history',
    filename: 'activity_history.xml',
    repoPath: 'app/src/main/res/layout/activity_history.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#121318"
    android:layoutDirection="rtl"
    android:orientation="vertical">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="56dp"
        android:background="#121318"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="10dp">

        <ImageButton
            android:id="@+id/btnHistoryBack"
            android:layout_width="40dp"
            android:layout_height="40dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="رجوع"
            android:src="@drawable/ic_back" />

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:layout_weight="1"
            android:text="السجل والزيارات"
            android:textColor="#F4F4F5"
            android:textSize="18sp"
            android:textStyle="bold" />

        <ImageButton
            android:id="@+id/btnClearHistory"
            android:layout_width="40dp"
            android:layout_height="40dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="مسح السجل"
            android:src="@drawable/ic_trash" />
    </LinearLayout>

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="10dp"
        android:paddingBottom="8dp">

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnHistoryTabVisits"
            android:layout_width="0dp"
            android:layout_height="34dp"
            android:layout_marginEnd="4dp"
            android:layout_weight="1"
            android:background="@drawable/bg_active_chip"
            android:minWidth="0dp"
            android:text="الزيارات"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="11sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnHistoryTabDownloads"
            android:layout_width="0dp"
            android:layout_height="34dp"
            android:layout_marginEnd="4dp"
            android:layout_weight="1"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:text="التنزيلات"
            android:textAllCaps="false"
            android:textColor="#D4D4D8"
            android:textSize="11sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnHistoryTabBookmarks"
            android:layout_width="0dp"
            android:layout_height="34dp"
            android:layout_marginEnd="4dp"
            android:layout_weight="1"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:text="الإشارات"
            android:textAllCaps="false"
            android:textColor="#D4D4D8"
            android:textSize="11sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnHistoryTabRecent"
            android:layout_width="0dp"
            android:layout_height="34dp"
            android:layout_weight="1"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:text="المغلقة"
            android:textAllCaps="false"
            android:textColor="#D4D4D8"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>

    <EditText
        android:id="@+id/etHistorySearch"
        android:layout_width="match_parent"
        android:layout_height="40dp"
        android:layout_marginHorizontal="12dp"
        android:layout_marginBottom="6dp"
        android:background="@drawable/bg_url_pill"
        android:hint="ابحث في العنوان أو الرابط..."
        android:imeOptions="actionSearch"
        android:inputType="text"
        android:paddingHorizontal="14dp"
        android:singleLine="true"
        android:textColor="#F4F4F5"
        android:textColorHint="#9CA3AF"
        android:textSize="12sp" />

    <TextView
        android:id="@+id/tvHistoryEmpty"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:gravity="center"
        android:padding="32dp"
        android:text="لا توجد زيارات مسجلة بعد"
        android:textColor="#71717A"
        android:textSize="15sp"
        android:visibility="gone" />

    <androidx.recyclerview.widget.RecyclerView
        android:id="@+id/rvHistory"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:padding="10dp" />

</LinearLayout>
`,
  },
  {
    id: 'item-history',
    filename: 'item_history_row.xml',
    repoPath: 'app/src/main/res/layout/item_history_row.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginBottom="8dp"
    android:background="@drawable/bg_dark_card"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:padding="12dp">

    <LinearLayout
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical">

        <TextView
            android:id="@+id/tvHistoryTitle"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:textColor="#F4F4F5"
            android:textSize="14sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvHistoryUrl"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:ellipsize="end"
            android:maxLines="1"
            android:textColor="#60A5FA"
            android:textSize="11sp" />

        <TextView
            android:id="@+id/tvHistoryMeta"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="3dp"
            android:textColor="#A1A1AA"
            android:textSize="11sp" />
    </LinearLayout>

    <ImageButton
        android:id="@+id/btnHistoryRowCopy"
        android:layout_width="34dp"
        android:layout_height="34dp"
        android:layout_marginStart="4dp"
        android:background="?attr/selectableItemBackgroundBorderless"
        android:contentDescription="نسخ الرابط"
        android:padding="7dp"
        android:scaleType="centerInside"
        android:src="@drawable/ic_copy" />

    <ImageButton
        android:id="@+id/btnHistoryRowDelete"
        android:layout_width="34dp"
        android:layout_height="34dp"
        android:background="?attr/selectableItemBackgroundBorderless"
        android:contentDescription="حذف"
        android:padding="7dp"
        android:scaleType="centerInside"
        android:src="@drawable/ic_trash" />

</LinearLayout>
`,
  },
  {
    id: 'dialog-lightbox',
    filename: 'dialog_lightbox.xml',
    repoPath: 'app/src/main/res/layout/dialog_lightbox.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#E6090A0F"
    android:layoutDirection="rtl"
    android:orientation="vertical"
    android:padding="12dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal">

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnLightboxClose"
            android:layout_width="wrap_content"
            android:layout_height="38dp"
            android:background="@drawable/bg_dark_chip"
            android:text="إغلاق"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="12sp" />

        <TextView
            android:id="@+id/tvLightboxInfo"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:gravity="center"
            android:textColor="#D4D4D8"
            android:textSize="12sp" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnLightboxImgbb"
            android:layout_width="wrap_content"
            android:layout_height="38dp"
            android:layout_marginEnd="6dp"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:paddingHorizontal="10dp"
            android:text="رفع لـ ImgBB"
            android:textAllCaps="false"
            android:textColor="#38BDF8"
            android:textSize="12sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnLightboxDownload"
            android:layout_width="wrap_content"
            android:layout_height="38dp"
            android:background="@drawable/bg_active_chip"
            android:minWidth="0dp"
            android:paddingHorizontal="12dp"
            android:text="حفظ الصورة"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="12sp"
            android:textStyle="bold" />
    </LinearLayout>

    <ImageView
        android:id="@+id/ivLightboxFull"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_marginVertical="12dp"
        android:layout_weight="1"
        android:contentDescription="عرض الصورة كاملة"
        android:scaleType="fitCenter" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center"
        android:orientation="horizontal">

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnLightboxPrev"
            android:layout_width="wrap_content"
            android:layout_height="40dp"
            android:layout_marginEnd="12dp"
            android:background="@drawable/bg_dark_chip"
            android:text="السابقة"
            android:textAllCaps="false"
            android:textColor="#FFFFFF" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnLightboxSelect"
            android:layout_width="wrap_content"
            android:layout_height="40dp"
            android:layout_marginEnd="12dp"
            android:background="@drawable/bg_dark_chip"
            android:text="تحديد"
            android:textAllCaps="false"
            android:textColor="#60A5FA" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnLightboxNext"
            android:layout_width="wrap_content"
            android:layout_height="40dp"
            android:background="@drawable/bg_dark_chip"
            android:text="التالية"
            android:textAllCaps="false"
            android:textColor="#FFFFFF" />
    </LinearLayout>

</LinearLayout>
`,
  },
  {
    id: 'dialog-keyword-search',
    filename: 'dialog_keyword_search.xml',
    repoPath: 'app/src/main/res/layout/dialog_keyword_search.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:background="#121318"
    android:layoutDirection="rtl"
    android:orientation="vertical"
    android:padding="16dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="48dp"
        android:background="@drawable/bg_url_pill"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="12dp">

        <EditText
            android:id="@+id/etSearchKeyword"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:background="@android:color/transparent"
            android:hint="البحث عن الصور بالكلمة المفتاحية"
            android:imeOptions="actionSearch"
            android:inputType="text"
            android:singleLine="true"
            android:textColor="#F4F4F5"
            android:textColorHint="#71717A"
            android:textSize="14sp" />

        <ImageView
            android:layout_width="20dp"
            android:layout_height="20dp"
            android:contentDescription="خيارات البحث"
            android:src="@drawable/ic_sliders" />
    </LinearLayout>

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="12dp"
        android:orientation="horizontal">

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnEngineGoogleImages"
            android:layout_width="0dp"
            android:layout_height="38dp"
            android:layout_marginEnd="6dp"
            android:layout_weight="1"
            android:background="@drawable/bg_active_chip"
            android:text="صور Google"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="12sp" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnEnginePixiv"
            android:layout_width="0dp"
            android:layout_height="38dp"
            android:layout_marginEnd="6dp"
            android:layout_weight="1"
            android:background="@drawable/bg_dark_chip"
            android:text="Pixiv"
            android:textAllCaps="false"
            android:textColor="#F4F4F5"
            android:textSize="12sp" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnEngineGoogleWeb"
            android:layout_width="0dp"
            android:layout_height="38dp"
            android:layout_weight="1"
            android:background="@drawable/bg_dark_chip"
            android:text="ويب Google"
            android:textAllCaps="false"
            android:textColor="#F4F4F5"
            android:textSize="12sp" />
    </LinearLayout>

    <androidx.appcompat.widget.AppCompatButton
        android:id="@+id/btnSubmitKeywordSearch"
        android:layout_width="match_parent"
        android:layout_height="44dp"
        android:layout_marginTop="14dp"
        android:background="@drawable/bg_gradient_download"
        android:text="بحث في المتصفح"
        android:textAllCaps="false"
        android:textColor="#FFFFFF"
        android:textSize="13sp"
        android:textStyle="bold" />

</LinearLayout>
`,
  },
  {
    id: 'layout-settings',
    filename: 'activity_settings.xml',
    repoPath: 'app/src/main/res/layout/activity_settings.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#121318"
    android:layoutDirection="rtl"
    android:orientation="vertical">

    <!-- Header -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="56dp"
        android:background="#121318"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="10dp">

        <ImageButton
            android:id="@+id/btnSettingsBack"
            android:layout_width="40dp"
            android:layout_height="40dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="رجوع"
            android:src="@drawable/ic_back" />

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:layout_weight="1"
            android:text="الإعدادات"
            android:textColor="#F4F4F5"
            android:textSize="18sp"
            android:textStyle="bold" />
    </LinearLayout>

    <ScrollView
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="vertical"
            android:paddingHorizontal="16dp"
            android:paddingBottom="24dp">

            <!-- Switch: Deep Scan -->
            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:gravity="center_vertical"
                android:orientation="horizontal"
                android:paddingVertical="14dp">

                <LinearLayout
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:orientation="vertical">

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="تحليل مفصل للصور"
                        android:textColor="#F4F4F5"
                        android:textSize="15sp" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="2dp"
                        android:text="البحث العميق عن الصور داخل الخلفيات وروابط Pixiv"
                        android:textColor="#71717A"
                        android:textSize="12sp" />
                </LinearLayout>

                <androidx.appcompat.widget.SwitchCompat
                    android:id="@+id/swDeepScan"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content" />
            </LinearLayout>

            <View
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:background="#22242E" />

            <!-- Switch: Full Resolution -->
            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:gravity="center_vertical"
                android:orientation="horizontal"
                android:paddingVertical="14dp">

                <LinearLayout
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:orientation="vertical">

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="تفضيل الصور بالحجم الكامل"
                        android:textColor="#F4F4F5"
                        android:textSize="15sp" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="2dp"
                        android:text="جلب الجودة الأصلية بدلاً من المصغرات عند التوفر"
                        android:textColor="#71717A"
                        android:textSize="12sp" />
                </LinearLayout>

                <androidx.appcompat.widget.SwitchCompat
                    android:id="@+id/swFullRes"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content" />
            </LinearLayout>

            <View
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:background="#22242E" />

            <!-- Switch: Filter Small Images -->
            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:gravity="center_vertical"
                android:orientation="horizontal"
                android:paddingVertical="14dp">

                <LinearLayout
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:orientation="vertical">

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="تصفية الصور الصغيرة (&lt; 200px)"
                        android:textColor="#F4F4F5"
                        android:textSize="15sp" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="2dp"
                        android:text="تجاهل الأيقونات الصغيرة والشعارات أثناء الاستخراج"
                        android:textColor="#71717A"
                        android:textSize="12sp" />
                </LinearLayout>

                <androidx.appcompat.widget.SwitchCompat
                    android:id="@+id/swMinSize200"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content" />
            </LinearLayout>

            <View
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:background="#22242E" />

            <!-- Switch: AI Auto-Clean Deleted Pixiv Bookmarks -->
            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:gravity="center_vertical"
                android:orientation="horizontal"
                android:paddingVertical="14dp">

                <LinearLayout
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:orientation="vertical">

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="التلقائي AI لإزالة الصور المحذوفة"
                        android:textColor="#F4F4F5"
                        android:textSize="15sp" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="2dp"
                        android:text="اكتشاف الأعمال المحذوفة أو الخاصة (削除済み もしくは 非公開) وإزالة زر القلب تلقائياً"
                        android:textColor="#71717A"
                        android:textSize="12sp" />
                </LinearLayout>

                <androidx.appcompat.widget.SwitchCompat
                    android:id="@+id/swAiAutoClean"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content" />
            </LinearLayout>

            <View
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:background="#22242E" />

            <!-- AI Auto Quality Mode (Data Saver vs Original) -->
            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="12dp"
                android:background="@drawable/bg_dark_card"
                android:orientation="vertical"
                android:padding="14dp">

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:text="جودة صور AI Auto (توفير الإنترنت)"
                    android:textColor="#F4F4F5"
                    android:textSize="15sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="4dp"
                    android:text="اختر أقل جودة لمنع تحميل أو تحليل الصور الأصلية الثقيلة عند تشغيل AI Auto، أو أعلى جودة للاحتفاظ بأفضل دقة."
                    android:textColor="#A1A1AA"
                    android:textSize="12sp" />

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="10dp"
                    android:orientation="horizontal">

                    <androidx.appcompat.widget.AppCompatButton
                        android:id="@+id/btnAiQualityBest"
                        android:layout_width="0dp"
                        android:layout_height="40dp"
                        android:layout_marginEnd="6dp"
                        android:layout_weight="1"
                        android:background="@drawable/bg_active_chip"
                        android:text="أعلى جودة (الأصلية)"
                        android:textAllCaps="false"
                        android:textColor="#FFFFFF"
                        android:textSize="12sp"
                        android:textStyle="bold" />

                    <androidx.appcompat.widget.AppCompatButton
                        android:id="@+id/btnAiQualityLowest"
                        android:layout_width="0dp"
                        android:layout_height="40dp"
                        android:layout_weight="1"
                        android:background="@drawable/bg_dark_chip"
                        android:text="أقل جودة (توفير البيانات)"
                        android:textAllCaps="false"
                        android:textColor="#E4E4E7"
                        android:textSize="12sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </LinearLayout>

            <!-- OpenRouter AI Vision Analysis -->
            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="12dp"
                android:background="@drawable/bg_dark_card"
                android:orientation="vertical"
                android:padding="14dp">

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:text="تحليل الصور بالذكاء الاصطناعي (OpenRouter)"
                    android:textColor="#F4F4F5"
                    android:textSize="15sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="5dp"
                    android:text="يستخدم OpenRouter لتحليل الصور واستخراج وسوم إنجليزية أدق أو اختيار نموذج رؤية مجاني/مخصص."
                    android:textColor="#A1A1AA"
                    android:textSize="12sp" />

                <TextView
                    android:id="@+id/tvOpenRouterStatus"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="8dp"
                    android:background="@drawable/bg_dark_chip"
                    android:paddingHorizontal="10dp"
                    android:paddingVertical="7dp"
                    android:text="الحالة: غير مفعّل · النموذج: openrouter/free"
                    android:textColor="#93C5FD"
                    android:textSize="11.5sp"
                    android:textStyle="bold" />

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnOpenRouterApiKey"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:layout_marginTop="10dp"
                    android:background="@drawable/bg_active_chip"
                    android:text="إعداد مفتاح OpenRouter"
                    android:textAllCaps="false"
                    android:textColor="#FFFFFF"
                    android:textSize="13sp"
                    android:textStyle="bold" />

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="8dp"
                    android:orientation="horizontal">

                    <androidx.appcompat.widget.AppCompatButton
                        android:id="@+id/btnOpenRouterModel"
                        android:layout_width="0dp"
                        android:layout_height="40dp"
                        android:layout_marginEnd="6dp"
                        android:layout_weight="1"
                        android:background="@drawable/bg_dark_chip"
                        android:text="نموذج الرؤية AI"
                        android:textAllCaps="false"
                        android:textColor="#E4E4E7"
                        android:textSize="12sp"
                        android:textStyle="bold" />

                    <androidx.appcompat.widget.AppCompatButton
                        android:id="@+id/btnOpenRouterTest"
                        android:layout_width="0dp"
                        android:layout_height="40dp"
                        android:layout_weight="1"
                        android:background="@drawable/bg_dark_chip"
                        android:text="اختبار الاتصال"
                        android:textAllCaps="false"
                        android:textColor="#38BDF8"
                        android:textSize="12sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </LinearLayout>

            <!-- Guided keyboard setup -->
            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="12dp"
                android:background="@drawable/bg_dark_card"
                android:orientation="vertical"
                android:padding="14dp">

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:text="إعداد الكتابة التلقائية بالكيبورد"
                    android:textColor="#F4F4F5"
                    android:textSize="15sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="5dp"
                    android:text="عند القفل (الإيقاف): تتم كتابة الأسماء مباشرة بدون كيبورد. عند التفعيل: تُستخدم لوحة المفاتيح وخدمة النقر التلقائي."
                    android:textColor="#A1A1AA"
                    android:textSize="12sp" />

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="10dp"
                    android:gravity="center_vertical"
                    android:orientation="horizontal"
                    android:paddingVertical="4dp">

                    <TextView
                        android:layout_width="0dp"
                        android:layout_height="wrap_content"
                        android:layout_weight="1"
                        android:text="تفعيل الكتابة بالكيبورد (قفل / فتح)"
                        android:textColor="#E4E4E7"
                        android:textSize="13.5sp"
                        android:textStyle="bold" />

                    <androidx.appcompat.widget.SwitchCompat
                        android:id="@+id/swKeyboardTyping"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content" />
                </LinearLayout>

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnKeyboardSetup"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:layout_marginTop="10dp"
                    android:background="@drawable/bg_active_chip"
                    android:text="ابدأ إعداد الكيبورد خطوة بخطوة"
                    android:textAllCaps="false"
                    android:textColor="#FFFFFF"
                    android:textSize="13sp"
                    android:textStyle="bold" />
            </LinearLayout>

            <View
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:layout_marginTop="12dp"
                android:background="#22242E" />

            <!-- Default Home Page Section -->
            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:paddingVertical="14dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="الصفحة الافتراضية للمتصفح"
                    android:textColor="#F4F4F5"
                    android:textSize="15sp" />

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="10dp"
                    android:orientation="horizontal">

                    <androidx.appcompat.widget.AppCompatButton
                        android:id="@+id/btnPrefGoogle"
                        android:layout_width="0dp"
                        android:layout_height="40dp"
                        android:layout_marginEnd="6dp"
                        android:layout_weight="1"
                        android:background="@drawable/bg_dark_chip"
                        android:text="Google"
                        android:textAllCaps="false"
                        android:textColor="#F4F4F5"
                        android:textSize="12sp" />

                    <androidx.appcompat.widget.AppCompatButton
                        android:id="@+id/btnPrefImages"
                        android:layout_width="0dp"
                        android:layout_height="40dp"
                        android:layout_marginEnd="6dp"
                        android:layout_weight="1"
                        android:background="@drawable/bg_dark_chip"
                        android:text="صور Google"
                        android:textAllCaps="false"
                        android:textColor="#F4F4F5"
                        android:textSize="12sp" />

                    <androidx.appcompat.widget.AppCompatButton
                        android:id="@+id/btnPrefPixiv"
                        android:layout_width="0dp"
                        android:layout_height="40dp"
                        android:layout_weight="1"
                        android:background="@drawable/bg_dark_chip"
                        android:text="Pixiv"
                        android:textAllCaps="false"
                        android:textColor="#F4F4F5"
                        android:textSize="12sp" />
                </LinearLayout>
            </LinearLayout>

            <View
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:background="#22242E" />

            <!-- Default Download Format Section -->
            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:paddingVertical="14dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="الصيغة الافتراضية للتنزيل"
                    android:textColor="#F4F4F5"
                    android:textSize="15sp" />

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="10dp"
                    android:orientation="horizontal">

                    <androidx.appcompat.widget.AppCompatButton
                        android:id="@+id/btnPrefFmtOrig"
                        android:layout_width="0dp"
                        android:layout_height="38dp"
                        android:layout_marginEnd="6dp"
                        android:layout_weight="1"
                        android:background="@drawable/bg_dark_chip"
                        android:text="الأصلية"
                        android:textAllCaps="false"
                        android:textColor="#F4F4F5"
                        android:textSize="12sp" />

                    <androidx.appcompat.widget.AppCompatButton
                        android:id="@+id/btnPrefFmtJpg"
                        android:layout_width="0dp"
                        android:layout_height="38dp"
                        android:layout_marginEnd="6dp"
                        android:layout_weight="1"
                        android:background="@drawable/bg_dark_chip"
                        android:text="JPG"
                        android:textAllCaps="false"
                        android:textColor="#F4F4F5"
                        android:textSize="12sp" />

                    <androidx.appcompat.widget.AppCompatButton
                        android:id="@+id/btnPrefFmtPng"
                        android:layout_width="0dp"
                        android:layout_height="38dp"
                        android:layout_marginEnd="6dp"
                        android:layout_weight="1"
                        android:background="@drawable/bg_dark_chip"
                        android:text="PNG"
                        android:textAllCaps="false"
                        android:textColor="#F4F4F5"
                        android:textSize="12sp" />

                    <androidx.appcompat.widget.AppCompatButton
                        android:id="@+id/btnPrefFmtWebp"
                        android:layout_width="0dp"
                        android:layout_height="38dp"
                        android:layout_weight="1"
                        android:background="@drawable/bg_dark_chip"
                        android:text="WebP"
                        android:textAllCaps="false"
                        android:textColor="#F4F4F5"
                        android:textSize="12sp" />
                </LinearLayout>
            </LinearLayout>

            <View
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:background="#22242E" />

            <!-- Clear Cookies -->
            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnClearBrowserData"
                android:layout_width="match_parent"
                android:layout_height="44dp"
                android:layout_marginVertical="14dp"
                android:background="@drawable/bg_danger_chip"
                android:text="مسح الكوكيز وبيانات التصفح"
                android:textAllCaps="false"
                android:textColor="#FCA5A5"
                android:textSize="13sp" />

            <!-- Debug & About Card -->
            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="4dp"
                android:background="@drawable/bg_dark_card"
                android:orientation="vertical"
                android:padding="16dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="معلومات التطبيق والتصحيح (Debug &amp; About)"
                    android:textColor="#F4F4F5"
                    android:textSize="15sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="10dp"
                    android:text="إصدار التطبيق"
                    android:textColor="#A1A1AA"
                    android:textSize="12sp" />

                <TextView
                    android:id="@+id/tvDebugVersion"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="2dp"
                    android:textColor="#60A5FA"
                    android:textSize="13sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="10dp"
                    android:text="معرف الحزمة والتصحيح (applicationId)"
                    android:textColor="#A1A1AA"
                    android:textSize="12sp" />

                <TextView
                    android:id="@+id/tvDebugPackageId"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="2dp"
                    android:textColor="#F4F4F5"
                    android:textSize="13sp" />

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="10dp"
                    android:text="مفتاح التشغيل والتوقيع (Signing SHA-256)"
                    android:textColor="#A1A1AA"
                    android:textSize="12sp" />

                <TextView
                    android:id="@+id/tvDebugSigningKey"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="2dp"
                    android:textColor="#34D399"
                    android:textSize="12sp" />

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="10dp"
                    android:text="التخزين والبيانات المحفوظة"
                    android:textColor="#A1A1AA"
                    android:textSize="12sp" />

                <TextView
                    android:id="@+id/tvDebugStorageInfo"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="2dp"
                    android:textColor="#D4D4D8"
                    android:textSize="12sp" />

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="10dp"
                    android:text="لتحديث التطبيق دون فقدان البيانات: حافظ على نفس المعرف ومفتاح التوقيع وارفع versionCode عند كل بناء."
                    android:textColor="#A1A1AA"
                    android:textSize="11sp" />

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="12dp"
                    android:orientation="horizontal">

                    <androidx.appcompat.widget.AppCompatButton
                        android:id="@+id/btnCopyDebugInfo"
                        android:layout_width="0dp"
                        android:layout_height="42dp"
                        android:layout_marginEnd="6dp"
                        android:layout_weight="1"
                        android:background="@drawable/bg_active_chip"
                        android:text="نسخ معلومات التصحيح"
                        android:textAllCaps="false"
                        android:textColor="#FFFFFF"
                        android:textSize="12sp"
                        android:textStyle="bold" />

                    <androidx.appcompat.widget.AppCompatButton
                        android:id="@+id/btnExportBackupJson"
                        android:layout_width="0dp"
                        android:layout_height="42dp"
                        android:layout_marginStart="6dp"
                        android:layout_weight="1"
                        android:background="@drawable/bg_dark_chip"
                        android:text="تصدير نسخة كاملة (JSON)"
                        android:textAllCaps="false"
                        android:textColor="#F4F4F5"
                        android:textSize="11.5sp" />
                </LinearLayout>

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnImportBackupJson"
                    android:layout_width="match_parent"
                    android:layout_height="42dp"
                    android:layout_marginTop="8dp"
                    android:background="@drawable/bg_dark_chip"
                    android:text="استعادة نسخة كاملة (JSON ملف أو حافظة)"
                    android:textAllCaps="false"
                    android:textColor="#F4F4F5"
                    android:textSize="12sp" />
            </LinearLayout>

        </LinearLayout>
    </ScrollView>

</LinearLayout>
`,
  },
  {
    id: 'ic-plus',
    filename: 'ic_plus.xml',
    repoPath: 'app/src/main/res/drawable/ic_plus.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M12,5v14M5,12h14"
        android:strokeWidth="2.4"
        android:strokeColor="#FFFFFF"
        android:strokeLineCap="round" />
</vector>
`,
  },
  {
    id: 'bg-tab-circle-active',
    filename: 'bg_tab_circle_active.xml',
    repoPath: 'app/src/main/res/drawable/bg_tab_circle_active.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#2B2E3B" />
    <stroke
        android:width="2dp"
        android:color="#60A5FA" />
</shape>
`,
  },
  {
    id: 'bg-tab-circle-inactive',
    filename: 'bg_tab_circle_inactive.xml',
    repoPath: 'app/src/main/res/drawable/bg_tab_circle_inactive.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#252730" />
    <stroke
        android:width="1dp"
        android:color="#353846" />
</shape>
`,
  },
  {
    id: 'bg-circle-white-badge',
    filename: 'bg_circle_white_badge.xml',
    repoPath: 'app/src/main/res/drawable/bg_circle_white_badge.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#FFFFFF" />
</shape>
`,
  },
  {
    id: 'bg-tab-count-box',
    filename: 'bg_tab_count_box.xml',
    repoPath: 'app/src/main/res/drawable/bg_tab_count_box.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#00000000" />
    <corners android:radius="5dp" />
    <stroke
        android:width="1.8dp"
        android:color="#D4D4D8" />
</shape>
`,
  },
  {
    id: 'bg-tab-group-dot',
    filename: 'bg_tab_group_dot.xml',
    repoPath: 'app/src/main/res/drawable/bg_tab_group_dot.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#3B82F6" />
    <stroke
        android:width="1.2dp"
        android:color="#16171D" />
</shape>
`,
  },
  {
    id: 'bg-tab-close-white',
    filename: 'bg_tab_close_white.xml',
    repoPath: 'app/src/main/res/drawable/bg_tab_close_white.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#FFFFFF" />
    <stroke
        android:width="1dp"
        android:color="#16171D" />
</shape>
`,
  },
  {
    id: 'ic-close-dark',
    filename: 'ic_close_dark.xml',
    repoPath: 'app/src/main/res/drawable/ic_close_dark.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="14dp"
    android:height="14dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M18,6L6,18M6,6l12,12"
        android:strokeWidth="2.8"
        android:strokeColor="#18181B"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'layout-item-bottom-tab',
    filename: 'item_bottom_tab.xml',
    repoPath: 'app/src/main/res/layout/item_bottom_tab.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="54dp"
    android:layout_height="50dp"
    android:layout_marginEnd="4dp"
    android:clipChildren="false"
    android:clipToPadding="false"
    android:layoutDirection="ltr">

    <FrameLayout
        android:id="@+id/tabItemContainer"
        android:layout_width="42dp"
        android:layout_height="42dp"
        android:layout_gravity="center"
        android:background="@drawable/bg_tab_circle_inactive"
        android:clickable="true"
        android:focusable="true">

        <FrameLayout
            android:layout_width="28dp"
            android:layout_height="28dp"
            android:layout_gravity="center"
            android:background="@drawable/bg_circle_white_badge">

            <ImageView
                android:id="@+id/ivTabFavicon"
                android:layout_width="19dp"
                android:layout_height="19dp"
                android:layout_gravity="center"
                android:contentDescription="أيقونة الموقع"
                android:scaleType="fitCenter"
                android:visibility="gone" />

            <TextView
                android:id="@+id/tvTabInitial"
                android:layout_width="match_parent"
                android:layout_height="match_parent"
                android:gravity="center"
                android:text="G"
                android:textColor="#18181B"
                android:textSize="12sp"
                android:textStyle="bold" />
        </FrameLayout>
    </FrameLayout>

    <ImageButton
        android:id="@+id/btnTabClose"
        android:layout_width="17dp"
        android:layout_height="17dp"
        android:layout_gravity="top|end"
        android:layout_marginTop="1dp"
        android:layout_marginEnd="1dp"
        android:background="@drawable/bg_tab_close_white"
        android:contentDescription="إغلاق التبويب"
        android:elevation="4dp"
        android:padding="3.5dp"
        android:scaleType="fitCenter"
        android:src="@drawable/ic_close_dark"
        android:visibility="gone" />

    <View
        android:id="@+id/viewTabGroupDot"
        android:layout_width="10dp"
        android:layout_height="10dp"
        android:layout_gravity="bottom|end"
        android:layout_margin="2dp"
        android:background="@drawable/bg_tab_group_dot"
        android:visibility="gone" />

</FrameLayout>
`,
  },
  {
    id: 'bg-switcher-card',
    filename: 'bg_switcher_card.xml',
    repoPath: 'app/src/main/res/drawable/bg_switcher_card.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#23252E" />
    <corners android:radius="16dp" />
    <stroke
        android:width="1dp"
        android:color="#353846" />
</shape>
`,
  },
  {
    id: 'bg-switcher-card-active',
    filename: 'bg_switcher_card_active.xml',
    repoPath: 'app/src/main/res/drawable/bg_switcher_card_active.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#23252E" />
    <corners android:radius="16dp" />
    <stroke
        android:width="2dp"
        android:color="#A8C7FA" />
</shape>
`,
  },
  {
    id: 'bg-switcher-tile',
    filename: 'bg_switcher_tile.xml',
    repoPath: 'app/src/main/res/drawable/bg_switcher_tile.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#181920" />
    <corners android:radius="12dp" />
</shape>
`,
  },
  {
    id: 'bg-switcher-new-tab-pill',
    filename: 'bg_switcher_new_tab_pill.xml',
    repoPath: 'app/src/main/res/drawable/bg_switcher_new_tab_pill.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#A8C7FA" />
    <corners android:radius="14dp" />
</shape>
`,
  },
  {
    id: 'ic-more-vert',
    filename: 'ic_more_vert.xml',
    repoPath: 'app/src/main/res/drawable/ic_more_vert.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#D4D4D8"
        android:pathData="M12,7a2,2 0,1 0,0 -4a2,2 0,0 0,0 4zM12,14a2,2 0,1 0,0 -4a2,2 0,0 0,0 4zM12,21a2,2 0,1 0,0 -4a2,2 0,0 0,0 4z" />
</vector>
`,
  },
  {
    id: 'dialog-tab-switcher',
    filename: 'dialog_tab_switcher.xml',
    repoPath: 'app/src/main/res/layout/dialog_tab_switcher.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#15161B"
    android:layoutDirection="rtl"
    android:orientation="vertical">

    <!-- Top Bar -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="58dp"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="12dp">

        <ImageButton
            android:id="@+id/btnSwitcherBack"
            android:layout_width="40dp"
            android:layout_height="40dp"
            android:layout_marginEnd="6dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="العودة لكل البطاقات"
            android:src="@drawable/ic_back"
            android:visibility="gone" />

        <ImageButton
            android:id="@+id/btnSwitcherNewTab"
            android:layout_width="44dp"
            android:layout_height="42dp"
            android:background="@drawable/bg_switcher_new_tab_pill"
            android:contentDescription="فتح تبويب جديد"
            android:padding="10dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_plus"
            android:tint="#041E49" />

        <LinearLayout
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:gravity="center"
            android:orientation="horizontal"
            android:paddingHorizontal="6dp">

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnSwitcherFilterAll"
                android:layout_width="wrap_content"
                android:layout_height="34dp"
                android:layout_marginEnd="6dp"
                android:background="@drawable/bg_active_chip"
                android:minWidth="0dp"
                android:paddingHorizontal="12dp"
                android:text="الكل"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="12sp"
                android:textStyle="bold" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnSwitcherFilterGroups"
                android:layout_width="wrap_content"
                android:layout_height="34dp"
                android:layout_marginEnd="6dp"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:paddingHorizontal="10dp"
                android:text="المجموعات"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="11sp" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnSwitcherFilterIncognito"
                android:layout_width="wrap_content"
                android:layout_height="34dp"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:paddingHorizontal="10dp"
                android:text="متخفي"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="11sp" />
        </LinearLayout>

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnSwitcherNewGroup"
            android:layout_width="wrap_content"
            android:layout_height="36dp"
            android:layout_marginEnd="4dp"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:paddingHorizontal="10dp"
            android:text="+ مجموعة"
            android:textAllCaps="false"
            android:textColor="#A8C7FA"
            android:textSize="11sp"
            android:textStyle="bold" />

        <ImageButton
            android:id="@+id/btnSwitcherClose"
            android:layout_width="40dp"
            android:layout_height="40dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="إغلاق"
            android:src="@drawable/ic_close" />
    </LinearLayout>

    <!-- Search Input -->
    <EditText
        android:id="@+id/etSwitcherSearch"
        android:layout_width="match_parent"
        android:layout_height="42dp"
        android:layout_marginHorizontal="12dp"
        android:layout_marginBottom="10dp"
        android:background="@drawable/bg_url_pill"
        android:hint="البحث في علامات التبويب..."
        android:imeOptions="actionSearch"
        android:inputType="text"
        android:paddingHorizontal="16dp"
        android:singleLine="true"
        android:textColor="#F4F4F5"
        android:textColorHint="#9CA3AF"
        android:textSize="13sp" />

    <TextView
        android:id="@+id/tvSwitcherEmpty"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:gravity="center"
        android:padding="24dp"
        android:text="لا توجد علامات تبويب مطابقة"
        android:textColor="#9CA3AF"
        android:textSize="14sp"
        android:visibility="gone" />

    <!-- Cards Grid -->
    <androidx.recyclerview.widget.RecyclerView
        android:id="@+id/rvSwitcherCards"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:clipToPadding="false"
        android:paddingHorizontal="8dp"
        android:paddingBottom="16dp" />

    <!-- Undo Bar -->
    <LinearLayout
        android:id="@+id/switcherUndoBar"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_margin="12dp"
        android:background="@drawable/bg_dark_card"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="14dp"
        android:paddingVertical="10dp"
        android:visibility="gone">

        <TextView
            android:id="@+id/tvUndoTabLabel"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="تم إغلاق علامة التبويب"
            android:textColor="#F4F4F5"
            android:textSize="12sp" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnUndoCloseTab"
            android:layout_width="wrap_content"
            android:layout_height="34dp"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:paddingHorizontal="12dp"
            android:text="تراجع"
            android:textAllCaps="false"
            android:textColor="#A8C7FA"
            android:textSize="12sp"
            android:textStyle="bold" />

        <ImageButton
            android:id="@+id/btnDismissUndoTab"
            android:layout_width="32dp"
            android:layout_height="32dp"
            android:layout_marginStart="6dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="إخفاء"
            android:padding="6dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_close" />
    </LinearLayout>

</LinearLayout>
`,
  },
  {
    id: 'item-switcher-single-tab',
    filename: 'item_switcher_single_tab.xml',
    repoPath: 'app/src/main/res/layout/item_switcher_single_tab.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/cardSingleRoot"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_margin="5dp"
    android:background="@drawable/bg_switcher_card"
    android:orientation="vertical"
    android:padding="2dp">

    <!-- Header -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="38dp"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="6dp">

        <FrameLayout
            android:layout_width="22dp"
            android:layout_height="22dp"
            android:background="@drawable/bg_circle_white_badge">

            <ImageView
                android:id="@+id/ivCardFavicon"
                android:layout_width="15dp"
                android:layout_height="15dp"
                android:layout_gravity="center"
                android:contentDescription="أيقونة"
                android:scaleType="fitCenter"
                android:visibility="gone" />

            <TextView
                android:id="@+id/tvCardInitial"
                android:layout_width="match_parent"
                android:layout_height="match_parent"
                android:gravity="center"
                android:text="G"
                android:textColor="#18181B"
                android:textSize="10sp"
                android:textStyle="bold" />
        </FrameLayout>

        <TextView
            android:id="@+id/tvCardTitle"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:layout_weight="1"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="تبويب"
            android:textColor="#F4F4F5"
            android:textSize="12sp"
            android:textStyle="bold" />

        <ImageButton
            android:id="@+id/btnCardMenu"
            android:layout_width="28dp"
            android:layout_height="28dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="خيارات التبويب"
            android:padding="5dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_more_vert" />

        <ImageButton
            android:id="@+id/btnCardClose"
            android:layout_width="28dp"
            android:layout_height="28dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="إغلاق"
            android:padding="5dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_close" />
    </LinearLayout>

    <!-- Preview Body -->
    <FrameLayout
        android:id="@+id/cardPreviewBody"
        android:layout_width="match_parent"
        android:layout_height="136dp"
        android:layout_margin="4dp"
        android:background="@drawable/bg_switcher_tile">

        <ImageView
            android:id="@+id/ivCardPreview"
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:contentDescription="معاينة التبويب"
            android:scaleType="centerCrop"
            android:visibility="gone" />

        <LinearLayout
            android:id="@+id/cardFallbackContainer"
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:gravity="center"
            android:orientation="vertical"
            android:padding="10dp">

            <FrameLayout
                android:layout_width="38dp"
                android:layout_height="38dp"
                android:background="@drawable/bg_circle_white_badge">

                <ImageView
                    android:id="@+id/ivCardBigFavicon"
                    android:layout_width="24dp"
                    android:layout_height="24dp"
                    android:layout_gravity="center"
                    android:contentDescription="أيقونة الموقع"
                    android:scaleType="fitCenter"
                    android:visibility="gone" />

                <TextView
                    android:id="@+id/tvCardBigInitial"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:gravity="center"
                    android:text="G"
                    android:textColor="#18181B"
                    android:textSize="15sp"
                    android:textStyle="bold" />
            </FrameLayout>

            <TextView
                android:id="@+id/tvCardDomain"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="8dp"
                android:ellipsize="end"
                android:gravity="center"
                android:maxLines="1"
                android:text="google.com"
                android:textColor="#A1A1AA"
                android:textSize="11sp" />
        </LinearLayout>

        <TextView
            android:id="@+id/tvCardImageCount"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_gravity="bottom|end"
            android:layout_margin="6dp"
            android:background="@drawable/bg_badge_count"
            android:paddingHorizontal="7dp"
            android:paddingVertical="2dp"
            android:textColor="#FFFFFF"
            android:textSize="10sp"
            android:textStyle="bold"
            android:visibility="gone" />
    </FrameLayout>

</LinearLayout>
`,
  },
  {
    id: 'item-switcher-group-tab',
    filename: 'item_switcher_group_tab.xml',
    repoPath: 'app/src/main/res/layout/item_switcher_group_tab.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/cardGroupRoot"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_margin="5dp"
    android:background="@drawable/bg_switcher_card"
    android:orientation="vertical"
    android:padding="2dp">

    <!-- Header -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="38dp"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="8dp">

        <View
            android:id="@+id/viewGroupCardDot"
            android:layout_width="12dp"
            android:layout_height="12dp"
            android:background="@drawable/bg_tab_group_dot" />

        <TextView
            android:id="@+id/tvGroupCardTitle"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:layout_weight="1"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="مجموعة"
            android:textColor="#FFFFFF"
            android:textSize="12sp"
            android:textStyle="bold" />

        <ImageButton
            android:id="@+id/btnGroupCardMenu"
            android:layout_width="28dp"
            android:layout_height="28dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="خيارات المجموعة"
            android:padding="5dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_more_vert" />
    </LinearLayout>

    <!-- 2x2 Mini Collage Body -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="136dp"
        android:orientation="vertical"
        android:padding="4dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="0dp"
            android:layout_marginBottom="4dp"
            android:layout_weight="1"
            android:orientation="horizontal">

            <FrameLayout
                android:id="@+id/groupTile0"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_marginEnd="4dp"
                android:layout_weight="1"
                android:background="@drawable/bg_switcher_tile">

                <ImageView
                    android:id="@+id/ivGroupTile0"
                    android:layout_width="22dp"
                    android:layout_height="22dp"
                    android:layout_gravity="center"
                    android:contentDescription="تبويب 1"
                    android:scaleType="fitCenter"
                    android:visibility="gone" />

                <TextView
                    android:id="@+id/tvGroupTile0"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:gravity="center"
                    android:textColor="#FFFFFF"
                    android:textSize="13sp"
                    android:textStyle="bold" />
            </FrameLayout>

            <FrameLayout
                android:id="@+id/groupTile1"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_weight="1"
                android:background="@drawable/bg_switcher_tile">

                <ImageView
                    android:id="@+id/ivGroupTile1"
                    android:layout_width="22dp"
                    android:layout_height="22dp"
                    android:layout_gravity="center"
                    android:contentDescription="تبويب 2"
                    android:scaleType="fitCenter"
                    android:visibility="gone" />

                <TextView
                    android:id="@+id/tvGroupTile1"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:gravity="center"
                    android:textColor="#FFFFFF"
                    android:textSize="13sp"
                    android:textStyle="bold" />
            </FrameLayout>
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="0dp"
            android:layout_weight="1"
            android:orientation="horizontal">

            <FrameLayout
                android:id="@+id/groupTile2"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_marginEnd="4dp"
                android:layout_weight="1"
                android:background="@drawable/bg_switcher_tile">

                <ImageView
                    android:id="@+id/ivGroupTile2"
                    android:layout_width="22dp"
                    android:layout_height="22dp"
                    android:layout_gravity="center"
                    android:contentDescription="تبويب 3"
                    android:scaleType="fitCenter"
                    android:visibility="gone" />

                <TextView
                    android:id="@+id/tvGroupTile2"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:gravity="center"
                    android:textColor="#FFFFFF"
                    android:textSize="13sp"
                    android:textStyle="bold" />
            </FrameLayout>

            <FrameLayout
                android:id="@+id/groupTile3"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_weight="1"
                android:background="@drawable/bg_switcher_tile">

                <ImageView
                    android:id="@+id/ivGroupTile3"
                    android:layout_width="22dp"
                    android:layout_height="22dp"
                    android:layout_gravity="center"
                    android:contentDescription="تبويب 4"
                    android:scaleType="fitCenter"
                    android:visibility="gone" />

                <TextView
                    android:id="@+id/tvGroupTile3"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:gravity="center"
                    android:textColor="#FFFFFF"
                    android:textSize="13sp"
                    android:textStyle="bold" />
            </FrameLayout>
        </LinearLayout>
    </LinearLayout>

</LinearLayout>
`,
  },
  {
    id: 'bg-menu-surface',
    filename: 'bg_menu_surface.xml',
    repoPath: 'app/src/main/res/drawable/bg_menu_surface.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#1B1E29" />
    <corners android:radius="20dp" />
    <stroke
        android:width="1dp"
        android:color="#27272A" />
</shape>
`,
  },
  {
    id: 'bg-menu-circle-btn',
    filename: 'bg_menu_circle_btn.xml',
    repoPath: 'app/src/main/res/drawable/bg_menu_circle_btn.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#343744" />
</shape>
`,
  },
  {
    id: 'ic-incognito',
    filename: 'ic_incognito.xml',
    repoPath: 'app/src/main/res/drawable/ic_incognito.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#E4E4E7"
        android:pathData="M12,4.5C7,4.5 2.73,7.61 1,12c1.73,4.39 6,7.5 11,7.5s9.27,-3.11 11,-7.5c-1.73,-4.39 -6,-7.5 -11,-7.5zM12,17a5,5 0,1 1,0 -10a5,5 0,0 1,0 10zM12,9a3,3 0,1 0,0 6a3,3 0,0 0,0 -6z" />
</vector>
`,
  },
  {
    id: 'ic-find-in-page',
    filename: 'ic_find_in_page.xml',
    repoPath: 'app/src/main/res/drawable/ic_find_in_page.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#E4E4E7"
        android:pathData="M14,2H6a2,2 0,0 0,-2 2v16a2,2 0,0 0,2 2h12a2,2 0,0 0,2 -2V8l-6,-6zM15.5,18.9l-2.4,-2.4a3.5,3.5 0,1 1,1.4 -1.4l2.4,2.4l-1.4,1.4zM10.5,15a2,2 0,1 0,0 -4a2,2 0,0 0,0 4z" />
</vector>
`,
  },
  {
    id: 'ic-recent-tabs',
    filename: 'ic_recent_tabs.xml',
    repoPath: 'app/src/main/res/drawable/ic_recent_tabs.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#E4E4E7"
        android:pathData="M21,3H3a2,2 0,0 0,-2 2v12a2,2 0,0 0,2 2h7v2H8v2h8v-2h-2v-2h7a2,2 0,0 0,2 -2V5a2,2 0,0 0,-2 -2zM21,17H3V5h18v12z" />
</vector>
`,
  },
  {
    id: 'ic-tab-group-add',
    filename: 'ic_tab_group_add.xml',
    repoPath: 'app/src/main/res/drawable/ic_tab_group_add.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#E4E4E7"
        android:pathData="M3,3h8v8H3V3zM13,3h8v8h-8V3zM3,13h8v8H3v-8zM16,13h2v3h3v2h-3v3h-2v-3h-3v-2h3v-3z" />
</vector>
`,
  },
  {
    id: 'ic-ai-sparkle',
    filename: 'ic_ai_sparkle.xml',
    repoPath: 'app/src/main/res/drawable/ic_ai_sparkle.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#34D399"
        android:pathData="M12,2L14.4,8.6L21,11L14.4,13.4L12,20L9.6,13.4L3,11L9.6,8.6L12,2zM19,15L20,17.5L22.5,18.5L20,19.5L19,22L18,19.5L15.5,18.5L18,17.5L19,15z" />
</vector>
`,
  },
  {
    id: 'dialog-browser-menu',
    filename: 'dialog_browser_menu.xml',
    repoPath: 'app/src/main/res/layout/dialog_browser_menu.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:background="@drawable/bg_menu_surface"
    android:layoutDirection="rtl"
    android:orientation="vertical"
    android:paddingBottom="10dp">

    <!-- Top Circular Action Row -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center"
        android:orientation="horizontal"
        android:paddingHorizontal="14dp"
        android:paddingVertical="14dp">

        <ImageButton
            android:id="@+id/btnMenuReload"
            android:layout_width="44dp"
            android:layout_height="44dp"
            android:layout_marginHorizontal="5dp"
            android:background="@drawable/bg_menu_circle_btn"
            android:contentDescription="إعادة تحميل"
            android:padding="11dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_refresh" />

        <ImageButton
            android:id="@+id/btnMenuDownloadPage"
            android:layout_width="44dp"
            android:layout_height="44dp"
            android:layout_marginHorizontal="5dp"
            android:background="@drawable/bg_menu_circle_btn"
            android:contentDescription="تنزيل الصور"
            android:padding="11dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_download" />

        <ImageButton
            android:id="@+id/btnMenuBookmark"
            android:layout_width="44dp"
            android:layout_height="44dp"
            android:layout_marginHorizontal="5dp"
            android:background="@drawable/bg_menu_circle_btn"
            android:contentDescription="إضافة للإشارات المرجعية"
            android:padding="11dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_bookmark" />

        <ImageButton
            android:id="@+id/btnMenuForward"
            android:layout_width="44dp"
            android:layout_height="44dp"
            android:layout_marginHorizontal="5dp"
            android:background="@drawable/bg_menu_circle_btn"
            android:contentDescription="تقدم"
            android:padding="11dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_arrow_forward_web" />

        <ImageButton
            android:id="@+id/btnMenuBack"
            android:layout_width="44dp"
            android:layout_height="44dp"
            android:layout_marginHorizontal="5dp"
            android:background="@drawable/bg_menu_circle_btn"
            android:contentDescription="رجوع"
            android:padding="11dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_arrow_back_web" />
    </LinearLayout>

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:background="#363945" />

    <ScrollView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:maxHeight="460dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="vertical"
            android:paddingVertical="6dp">

            <TextView
                android:id="@+id/menuItemNewTab"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_plus"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="علامة تبويب جديدة"
                android:textColor="#F4F4F5"
                android:textSize="14sp" />

            <TextView
                android:id="@+id/menuItemIncognito"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_incognito"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="علامة تبويب للتصفّح المتخفي"
                android:textColor="#F4F4F5"
                android:textSize="14sp" />

            <TextView
                android:id="@+id/menuItemMoveToGroup"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_tab_group_add"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="نقل علامة التبويب إلى المجموعة"
                android:textColor="#F4F4F5"
                android:textSize="14sp" />

            <View
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:layout_marginVertical="4dp"
                android:background="#363945" />

            <TextView
                android:id="@+id/menuItemHistory"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_history_top"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="السجل"
                android:textColor="#F4F4F5"
                android:textSize="14sp" />

            <TextView
                android:id="@+id/menuItemFreeimageUploads"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_download"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="سجل رفع Freeimage وروابط الصور"
                android:textColor="#67E8F9"
                android:textSize="14sp" />

            <TextView
                android:id="@+id/menuItemClearData"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_trash"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="حذف بيانات التصفّح"
                android:textColor="#F4F4F5"
                android:textSize="14sp" />

            <TextView
                android:id="@+id/menuItemSiteControls"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_sliders"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="عناصر التحكّم في الموقع"
                android:textColor="#F4F4F5"
                android:textSize="14sp" />

            <TextView
                android:id="@+id/menuItemAiAutoClean"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_ai_sparkle"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="التلقائي AI لإزالة الصور المحذوفة"
                android:textColor="#6EE7B7"
                android:textSize="14sp" />

            <View
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:layout_marginVertical="4dp"
                android:background="#363945" />

            <TextView
                android:id="@+id/menuItemDownloads"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_check"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="عمليات التنزيل"
                android:textColor="#F4F4F5"
                android:textSize="14sp" />

            <TextView
                android:id="@+id/menuItemBookmarks"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_bookmark"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="الإشارات المرجعية"
                android:textColor="#F4F4F5"
                android:textSize="14sp" />

            <TextView
                android:id="@+id/menuItemRecentTabs"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_recent_tabs"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="علامات التبويب الأخيرة"
                android:textColor="#F4F4F5"
                android:textSize="14sp" />

            <View
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:layout_marginVertical="4dp"
                android:background="#363945" />

            <TextView
                android:id="@+id/menuItemShare"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_share"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="مشاركة..."
                android:textColor="#F4F4F5"
                android:textSize="14sp" />

            <TextView
                android:id="@+id/menuItemFindInPage"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_find_in_page"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="البحث في الصفحة"
                android:textColor="#F4F4F5"
                android:textSize="14sp" />

            <TextView
                android:id="@+id/menuItemKeyboardSetup"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_settings"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="إعداد النقر والكيبورد الإنجليزي"
                android:textColor="#67E8F9"
                android:textSize="14sp" />

            <TextView
                android:id="@+id/menuItemSettings"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:drawableStart="@drawable/ic_settings"
                android:drawablePadding="14dp"
                android:gravity="center_vertical"
                android:paddingHorizontal="18dp"
                android:text="الإعدادات ومعلومات التطبيق"
                android:textColor="#F4F4F5"
                android:textSize="14sp" />
        </LinearLayout>
    </ScrollView>
</LinearLayout>
`,
  },
  {
    id: 'dialog-context-menu',
    filename: 'dialog_context_menu.xml',
    repoPath: 'app/src/main/res/layout/dialog_context_menu.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:background="@drawable/bg_menu_surface"
    android:layoutDirection="rtl"
    android:orientation="vertical"
    android:paddingBottom="10dp">

    <!-- Header Thumbnail + Title + URL -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:padding="14dp">

        <ImageView
            android:id="@+id/ivCtxThumb"
            android:layout_width="54dp"
            android:layout_height="54dp"
            android:layout_marginEnd="12dp"
            android:background="@drawable/bg_switcher_tile"
            android:contentDescription="معاينة"
            android:scaleType="centerCrop" />

        <LinearLayout
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:orientation="vertical">

            <TextView
                android:id="@+id/tvCtxTitle"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:ellipsize="end"
                android:maxLines="2"
                android:text="عنصر الصفحة"
                android:textColor="#FFFFFF"
                android:textSize="13sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tvCtxUrl"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="3dp"
                android:ellipsize="end"
                android:maxLines="1"
                android:text="https://..."
                android:textColor="#9CA3AF"
                android:textSize="11sp" />
        </LinearLayout>

        <ImageButton
            android:id="@+id/btnCtxClose"
            android:layout_width="34dp"
            android:layout_height="34dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="إغلاق"
            android:src="@drawable/ic_close" />
    </LinearLayout>

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:background="#363945" />

    <ScrollView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:maxHeight="440dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="vertical"
            android:paddingVertical="4dp">

            <LinearLayout
                android:id="@+id/ctxLinkSection"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical">

                <TextView
                    android:id="@+id/ctxOpenNewTab"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:paddingHorizontal="18dp"
                    android:text="الفتح في علامة تبويب جديدة"
                    android:textColor="#F4F4F5"
                    android:textSize="14sp" />

                <TextView
                    android:id="@+id/ctxOpenInGroup"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:paddingHorizontal="18dp"
                    android:text="الفتح في علامة تبويب جديدة في مجموعة"
                    android:textColor="#A8C7FA"
                    android:textSize="14sp" />

                <TextView
                    android:id="@+id/ctxOpenIncognito"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:paddingHorizontal="18dp"
                    android:text="فتح في علامة تبويب تصفّح متخفي"
                    android:textColor="#F4F4F5"
                    android:textSize="14sp" />

                <TextView
                    android:id="@+id/ctxPreviewPage"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:paddingHorizontal="18dp"
                    android:text="معاينة الصفحة"
                    android:textColor="#F4F4F5"
                    android:textSize="14sp" />

                <TextView
                    android:id="@+id/ctxCopyLink"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:paddingHorizontal="18dp"
                    android:text="نسخ عنوان الرابط"
                    android:textColor="#F4F4F5"
                    android:textSize="14sp" />

                <TextView
                    android:id="@+id/ctxDownloadLink"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:paddingHorizontal="18dp"
                    android:text="تنزيل الرابط"
                    android:textColor="#F4F4F5"
                    android:textSize="14sp" />

                <TextView
                    android:id="@+id/ctxShareLink"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:paddingHorizontal="18dp"
                    android:text="مشاركة الرابط"
                    android:textColor="#F4F4F5"
                    android:textSize="14sp" />
            </LinearLayout>

            <View
                android:id="@+id/ctxDivider"
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:layout_marginVertical="4dp"
                android:background="#363945" />

            <LinearLayout
                android:id="@+id/ctxImageSection"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical">

                <TextView
                    android:id="@+id/ctxOpenImageTab"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:paddingHorizontal="18dp"
                    android:text="فتح الصورة بعلامة تبويب جديدة"
                    android:textColor="#F4F4F5"
                    android:textSize="14sp" />

                <TextView
                    android:id="@+id/ctxPreviewImage"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:paddingHorizontal="18dp"
                    android:text="معاينة الصورة"
                    android:textColor="#F4F4F5"
                    android:textSize="14sp" />

                <TextView
                    android:id="@+id/ctxCopyImage"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:paddingHorizontal="18dp"
                    android:text="نسخ الصورة"
                    android:textColor="#F4F4F5"
                    android:textSize="14sp" />

                <TextView
                    android:id="@+id/ctxDownloadImage"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:paddingHorizontal="18dp"
                    android:text="تنزيل الصورة"
                    android:textColor="#F4F4F5"
                    android:textSize="14sp" />

                <TextView
                    android:id="@+id/ctxSearchLens"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:paddingHorizontal="18dp"
                    android:text="البحث في الصور عبر عدسة Google"
                    android:textColor="#A8C7FA"
                    android:textSize="14sp" />
            </LinearLayout>
        </LinearLayout>
    </ScrollView>
</LinearLayout>
`,
  },
  {
    id: 'layout-popup-ai-controls',
    filename: 'popup_ai_controls.xml',
    repoPath: 'app/src/main/res/layout/popup_ai_controls.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:background="@drawable/bg_menu_surface"
    android:fillViewport="false"
    android:layoutDirection="rtl">

<LinearLayout
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:orientation="vertical"
    android:padding="14dp">

    <!-- 2-Mode Switcher (Web dark pill container) -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginBottom="12dp"
        android:background="@drawable/bg_input_dark_web"
        android:orientation="horizontal"
        android:padding="3dp">

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnPopupModeFolder"
            android:layout_width="0dp"
            android:layout_height="34dp"
            android:layout_marginEnd="4dp"
            android:layout_weight="1"
            android:background="@drawable/bg_options_cta_primary"
            android:minWidth="0dp"
            android:text="تحميل صور Pixiv"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="11sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnPopupModeClean"
            android:layout_width="0dp"
            android:layout_height="34dp"
            android:layout_weight="1"
            android:background="@android:color/transparent"
            android:minWidth="0dp"
            android:text="حذف المحذوفات"
            android:textAllCaps="false"
            android:textColor="#A1A1AA"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>

    <!-- Mode 1: Web-matched AI Full Automation Panel (الأتمتة الشاملة AI) -->
    <LinearLayout
        android:id="@+id/sectionPopupFolderMode"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <TextView
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:text="الأتمتة الشاملة AI"
                android:textAlignment="viewStart"
                android:textColor="#FFFFFF"
                android:textSize="13.5sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tvPopupFolderStatus"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:background="@drawable/bg_ai_info_box"
                android:paddingHorizontal="9dp"
                android:paddingVertical="3dp"
                android:text="متوقف"
                android:textColor="#A1A1AA"
                android:textSize="11sp"
                android:textStyle="bold" />
        </LinearLayout>

        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:background="@drawable/bg_ai_info_box"
            android:lineSpacingExtra="3dp"
            android:paddingHorizontal="11dp"
            android:paddingVertical="9dp"
            android:text="زر واحد يربط: تنظيف المحذوفات ← فتح زر التحميل وعرض الصور ← تحديد الكل ← خيارات التحميل (ترتيب الصور · مخصص · أصلي) ← ألبوم ImgBB ووسوم إنجليزية ← التالي."
            android:textAlignment="viewStart"
            android:textColor="#D4D4D8"
            android:textSize="10.5sp" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnPopupAutoFolderToggle"
            android:layout_width="match_parent"
            android:layout_height="42dp"
            android:layout_marginTop="10dp"
            android:background="@drawable/bg_ai_cta_emerald"
            android:text="تفعيل الأتمتة الشاملة AI"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="12.5sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnPopupPreviewCursor"
            android:layout_width="match_parent"
            android:layout_height="38dp"
            android:layout_marginTop="8dp"
            android:background="@drawable/bg_ai_cursor_btn"
            android:text="معاينة حركة الماوس الذكي"
            android:textAllCaps="false"
            android:textColor="#BAE6FD"
            android:textSize="11.5sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnPopupCreateFolderNow"
            android:layout_width="match_parent"
            android:layout_height="40dp"
            android:layout_marginTop="8dp"
            android:background="@drawable/bg_options_cta_primary"
            android:text="إنشاء مجلد إنجليزي وحفظ الصور الآن"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="11.5sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnPopupAutoImgbbToggle"
            android:layout_width="match_parent"
            android:layout_height="38dp"
            android:layout_marginTop="8dp"
            android:background="@drawable/bg_options_cta_imgbb"
            android:text="تفعيل إنشاء ألبوم ImgBB تلقائياً"
            android:textAllCaps="false"
            android:textColor="#93C5FD"
            android:textSize="11sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnPopupOpenFiles"
            android:layout_width="match_parent"
            android:layout_height="38dp"
            android:layout_marginTop="8dp"
            android:background="@drawable/bg_options_cta_imgbb"
            android:drawablePadding="8dp"
            android:drawableStart="@drawable/ic_folder_open_sm"
            android:gravity="center"
            android:paddingHorizontal="12dp"
            android:text="فتح مجلد الصور والملفات"
            android:textAllCaps="false"
            android:textColor="#E4E4E7"
            android:textSize="11.5sp"
            android:textStyle="bold" />
    </LinearLayout>

    <!-- Mode 2: Deleted Bookmarks Auto Cleaner -->
    <LinearLayout
        android:id="@+id/sectionPopupCleanMode"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:visibility="gone">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal">

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:text="حذف الصور المحذوفة AI"
            android:textColor="#FFFFFF"
            android:textSize="13sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvPopupAiStatus"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="@drawable/bg_dark_chip"
            android:paddingHorizontal="8dp"
            android:paddingVertical="3dp"
            android:text="متوقف"
            android:textColor="#D4D4D8"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="10dp"
        android:background="@drawable/bg_dark_chip"
        android:orientation="vertical"
        android:padding="10dp">

        <TextView
            android:id="@+id/tvPopupAiTimer"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:text="المؤقت جاهز · الحذف: 1.9 ث"
            android:textColor="#6EE7B7"
            android:textSize="11sp"
            android:textStyle="bold" />

        <ProgressBar
            android:id="@+id/pbPopupAiTimer"
            style="?android:attr/progressBarStyleHorizontal"
            android:layout_width="match_parent"
            android:layout_height="5dp"
            android:layout_marginTop="6dp"
            android:max="100"
            android:progress="0"
            android:progressTint="#34D399" />
    </LinearLayout>

    <androidx.appcompat.widget.AppCompatButton
        android:id="@+id/btnPopupAiToggle"
        android:layout_width="match_parent"
        android:layout_height="40dp"
        android:layout_marginTop="10dp"
        android:background="@drawable/bg_active_chip"
        android:text="تفعيل التلقائي AI"
        android:textAllCaps="false"
        android:textColor="#FFFFFF"
        android:textSize="13sp"
        android:textStyle="bold" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="10dp"
        android:gravity="center_vertical"
        android:orientation="horizontal">

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:text="سرعة حذف المحذوفات:"
            android:textColor="#A1A1AA"
            android:textSize="11sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvPopupDeleteSpeedVal"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="@drawable/bg_dark_chip"
            android:paddingHorizontal="8dp"
            android:paddingVertical="3dp"
            android:text="متوسط · 1.9 ث"
            android:textColor="#FCD34D"
            android:textSize="10sp"
            android:textStyle="bold" />
    </LinearLayout>

    <SeekBar
        android:id="@+id/seekPopupDeleteSpeed"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="6dp"
        android:max="46"
        android:progress="15"
        android:progressTint="#10B981"
        android:thumbTint="#34D399" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="horizontal">

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:text="سريع (0.4 ث)"
            android:textColor="#71717A"
            android:textSize="9sp" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="بطيء (5.0 ث)"
            android:textColor="#71717A"
            android:textSize="9sp" />
    </LinearLayout>

    <TextView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="10dp"
        android:text="اختيار الصفحة التلقائي بعد تنظيف الصفحة:"
        android:textColor="#A1A1AA"
        android:textSize="11sp"
        android:textStyle="bold" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="6dp"
        android:orientation="horizontal">

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnPopupAiPrev"
            android:layout_width="0dp"
            android:layout_height="36dp"
            android:layout_marginEnd="6dp"
            android:layout_weight="1"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:text="السابق"
            android:textAllCaps="false"
            android:textColor="#D4D4D8"
            android:textSize="12sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnPopupAiOff"
            android:layout_width="0dp"
            android:layout_height="36dp"
            android:layout_marginEnd="6dp"
            android:layout_weight="1"
            android:background="@drawable/bg_active_chip"
            android:minWidth="0dp"
            android:text="متوقف"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="12sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnPopupAiNext"
            android:layout_width="0dp"
            android:layout_height="36dp"
            android:layout_weight="1"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:text="التالي"
            android:textAllCaps="false"
            android:textColor="#D4D4D8"
            android:textSize="12sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:gravity="center_vertical"
        android:orientation="horizontal">

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:text="سرعة التنقل (السابق / التالي):"
            android:textColor="#A1A1AA"
            android:textSize="10sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvPopupPageSpeedVal"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="@drawable/bg_dark_chip"
            android:paddingHorizontal="8dp"
            android:paddingVertical="3dp"
            android:text="متوسط · 2.2 ث"
            android:textColor="#93C5FD"
            android:textSize="10sp"
            android:textStyle="bold" />
    </LinearLayout>

    <SeekBar
        android:id="@+id/seekPopupPageSpeed"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:max="55"
        android:progress="17"
        android:progressTint="#3B82F6"
        android:thumbTint="#60A5FA" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="horizontal">

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:text="سريع (0.5 ث)"
            android:textColor="#71717A"
            android:textSize="9sp" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="بطيء (6.0 ث)"
            android:textColor="#71717A"
            android:textSize="9sp" />
    </LinearLayout>

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="10dp"
        android:orientation="horizontal">

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnPopupStepPrev"
            android:layout_width="0dp"
            android:layout_height="36dp"
            android:layout_marginEnd="6dp"
            android:layout_weight="1"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:text="‹ الصفحة السابقة"
            android:textAllCaps="false"
            android:textColor="#E4E4E7"
            android:textSize="11sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnPopupStepNext"
            android:layout_width="0dp"
            android:layout_height="36dp"
            android:layout_weight="1"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:text="الصفحة التالية ›"
            android:textAllCaps="false"
            android:textColor="#E4E4E7"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:layout_marginTop="10dp"
        android:layout_marginBottom="10dp"
        android:background="#27272A" />

    <androidx.appcompat.widget.AppCompatButton
        android:id="@+id/btnPopupScanBookmarks"
        android:layout_width="match_parent"
        android:layout_height="38dp"
        android:background="@drawable/bg_dark_chip"
        android:text="فحص وإزالة المحذوفات من إشاراتي (0)"
        android:textAllCaps="false"
        android:textColor="#6EE7B7"
        android:textSize="11sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/tvPopupAiScanResult"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="6dp"
        android:background="@drawable/bg_dark_chip"
        android:padding="8dp"
        android:text=""
        android:textColor="#D4D4D8"
        android:textSize="10sp"
        android:visibility="gone" />

    <androidx.appcompat.widget.AppCompatButton
        android:id="@+id/btnPopupViewCleanedLog"
        android:layout_width="match_parent"
        android:layout_height="38dp"
        android:layout_marginTop="8dp"
        android:background="@drawable/bg_dark_chip"
        android:text="سجل العناصر المنظفة (0)"
        android:textAllCaps="false"
        android:textColor="#FCD34D"
        android:textSize="11sp"
        android:textStyle="bold" />

    <androidx.appcompat.widget.AppCompatButton
        android:id="@+id/btnPopupAiOpenSettings"
        android:layout_width="match_parent"
        android:layout_height="38dp"
        android:layout_marginTop="8dp"
        android:background="@drawable/bg_dark_chip"
        android:text="إعدادات الذكاء الاصطناعي / OpenRouter"
        android:textAllCaps="false"
        android:textColor="#93C5FD"
        android:textSize="11sp"
        android:textStyle="bold" />

    <androidx.appcompat.widget.AppCompatButton
        android:id="@+id/btnPopupAiPreviewCursor"
        android:layout_width="match_parent"
        android:layout_height="38dp"
        android:layout_marginTop="8dp"
        android:background="@drawable/bg_dark_chip"
        android:text="معاينة حركة الماوس الذكي"
        android:textAllCaps="false"
        android:textColor="#38BDF8"
        android:textSize="11sp"
        android:textStyle="bold" />
    </LinearLayout>
</LinearLayout>
</ScrollView>
`,
  },
  {
    id: 'ic-layers-range',
    filename: 'ic_layers_range.xml',
    repoPath: 'app/src/main/res/drawable/ic_layers_range.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M9,3h10a2,2 0,0 1,2 2v8a2,2 0,0 1,-2 2H9a2,2 0,0 1,-2 -2V5a2,2 0,0 1,2 -2z"
        android:strokeWidth="1.9"
        android:strokeColor="#B4B4BC"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:fillColor="#00000000"
        android:pathData="M5,7v10a2,2 0,0 0,2 2h10"
        android:strokeWidth="1.9"
        android:strokeColor="#B4B4BC"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:fillColor="#00000000"
        android:pathData="M2,11v8a3,3 0,0 0,3 3h8"
        android:strokeWidth="1.9"
        android:strokeColor="#B4B4BC"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-expand',
    filename: 'ic_expand.xml',
    repoPath: 'app/src/main/res/drawable/ic_expand.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="18dp"
    android:height="18dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M15,3h6v6M9,21H3v-6M21,3l-7,7M3,21l7,-7"
        android:strokeWidth="2.1"
        android:strokeColor="#FFFFFF"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-pencil-cyan',
    filename: 'ic_pencil_cyan.xml',
    repoPath: 'app/src/main/res/drawable/ic_pencil_cyan.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M17,3a2.85,2.85 0,1 1,4 4L7.5,20.5L2,22l1.5,-5.5Z"
        android:strokeWidth="2"
        android:strokeColor="#0EA5E9"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'bg-teal-chip',
    filename: 'bg_teal_chip.xml',
    repoPath: 'app/src/main/res/drawable/bg_teal_chip.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#0B4F6C" />
    <corners android:radius="14dp" />
    <stroke
        android:width="1dp"
        android:color="#38BDF8" />
</shape>
`,
  },
  {
    id: 'bg-selected-ring',
    filename: 'bg_selected_ring.xml',
    repoPath: 'app/src/main/res/drawable/bg_selected_ring.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#00000000" />
    <corners android:radius="12dp" />
    <stroke
        android:width="2dp"
        android:color="#38BDF8" />
</shape>
`,
  },
  {
    id: 'bg-deep-circle-gray',
    filename: 'bg_deep_circle_gray.xml',
    repoPath: 'app/src/main/res/drawable/bg_deep_circle_gray.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#D4D4D8" />
    <stroke
        android:width="1dp"
        android:color="#66FFFFFF" />
</shape>
`,
  },
  {
    id: 'pb-deep-blue-arc',
    filename: 'pb_deep_blue_arc.xml',
    repoPath: 'app/src/main/res/drawable/pb_deep_blue_arc.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:id="@android:id/background">
        <shape
            android:innerRadius="39dp"
            android:shape="ring"
            android:thickness="8dp"
            android:useLevel="false">
            <solid android:color="#593F3F46" />
        </shape>
    </item>
    <item android:id="@android:id/progress">
        <rotate
            android:fromDegrees="-90"
            android:pivotX="50%"
            android:pivotY="50%"
            android:toDegrees="-90">
            <shape
                android:innerRadius="39dp"
                android:shape="ring"
                android:thickness="8dp"
                android:useLevel="true">
                <gradient
                    android:centerColor="#3B82F6"
                    android:endColor="#1D4ED8"
                    android:startColor="#60A5FA"
                    android:type="sweep"
                    android:useLevel="false" />
            </shape>
        </rotate>
    </item>
</layer-list>
`,
  },
  {
    id: 'dialog-gallery-filter',
    filename: 'dialog_gallery_filter.xml',
    repoPath: 'app/src/main/res/layout/dialog_gallery_filter.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:background="#181920"
    android:layoutDirection="rtl">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="16dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnFilterReset"
                android:layout_width="wrap_content"
                android:layout_height="32dp"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:paddingHorizontal="12dp"
                android:text="إعادة تعيين"
                android:textAllCaps="false"
                android:textColor="#38BDF8"
                android:textSize="12sp"
                android:textStyle="bold" />

            <TextView
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:gravity="center"
                android:text="تصفية وترتيب"
                android:textColor="#F4F4F5"
                android:textSize="14sp"
                android:textStyle="bold" />

            <ImageButton
                android:id="@+id/btnFilterClose"
                android:layout_width="34dp"
                android:layout_height="34dp"
                android:background="?attr/selectableItemBackgroundBorderless"
                android:contentDescription="إغلاق"
                android:src="@drawable/ic_close" />
        </LinearLayout>

        <!-- Ad & Icon Hider Switch -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="12dp"
            android:background="@drawable/bg_dark_card"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:padding="12dp">

            <Switch
                android:id="@+id/swHideAds"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content" />

            <TextView
                android:id="@+id/tvAdsHiddenCount"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginStart="6dp"
                android:text="(0)"
                android:textColor="#9CA3AF"
                android:textSize="12sp" />

            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginStart="10dp"
                android:layout_weight="1"
                android:orientation="vertical">

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:text="إخفاء الإعلانات والأيقونات واللافتات"
                    android:textColor="#F4F4F5"
                    android:textSize="13sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:text="الأيقونات الصغيرة والإعلانات والفواصل وصور التتبع"
                    android:textColor="#71717A"
                    android:textSize="10sp" />
            </LinearLayout>
        </LinearLayout>

        <!-- Duplicate Removal Switch + Best / Lowest Quality Selector -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="10dp"
            android:background="@drawable/bg_dark_card"
            android:orientation="vertical"
            android:padding="12dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:gravity="center_vertical"
                android:orientation="horizontal">

                <Switch
                    android:id="@+id/swFilterDedupe"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content" />

                <TextView
                    android:id="@+id/tvFilterDedupeCount"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginStart="6dp"
                    android:text="(0)"
                    android:textColor="#9CA3AF"
                    android:textSize="12sp" />

                <LinearLayout
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_marginStart="10dp"
                    android:layout_weight="1"
                    android:orientation="vertical">

                    <TextView
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:text="إزالة الصور المتكررة"
                        android:textColor="#F4F4F5"
                        android:textSize="13sp"
                        android:textStyle="bold" />

                    <TextView
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:text="الاحتفاظ بنسخة واحدة من كل صورة بأفضل جودة أو أقل جودة"
                        android:textColor="#71717A"
                        android:textSize="10sp" />
                </LinearLayout>
            </LinearLayout>

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="10dp"
                android:orientation="horizontal">

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnFilterDedupeBest"
                    android:layout_width="0dp"
                    android:layout_height="34dp"
                    android:layout_marginEnd="6dp"
                    android:layout_weight="1"
                    android:background="@drawable/bg_dark_chip"
                    android:text="أفضل جودة"
                    android:textAllCaps="false"
                    android:textColor="#F4F4F5"
                    android:textSize="12sp"
                    android:textStyle="bold" />

                <androidx.appcompat.widget.AppCompatButton
                    android:id="@+id/btnFilterDedupeLowest"
                    android:layout_width="0dp"
                    android:layout_height="34dp"
                    android:layout_weight="1"
                    android:background="@drawable/bg_dark_chip"
                    android:text="أقل جودة"
                    android:textAllCaps="false"
                    android:textColor="#F4F4F5"
                    android:textSize="12sp"
                    android:textStyle="bold" />
            </LinearLayout>
        </LinearLayout>

        <!-- Sort Section -->
        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="14dp"
            android:text="ترتيب"
            android:textColor="#C084FC"
            android:textSize="13sp"
            android:textStyle="bold" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:orientation="horizontal">

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnSortAsc"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:background="@drawable/bg_teal_chip"
                android:minWidth="0dp"
                android:text="↑ تصاعدي"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="12sp" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnSortDesc"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_weight="1"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:text="↓ تنازلي"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="12sp" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:orientation="horizontal">

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnSortOrder1"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:text="حسب ترتيب العرض 1"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="11sp" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnSortOrder2"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_weight="1"
                android:background="@drawable/bg_teal_chip"
                android:minWidth="0dp"
                android:text="حسب ترتيب العرض 2"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="11sp" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:orientation="horizontal">

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnSortArea"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:text="حسب الحجم"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="11sp" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnSortBytes"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_weight="1"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:text="حسب حجم البيانات"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="11sp" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:orientation="horizontal">

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnSortUrl"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:text="حسب الرابط"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="11sp" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnSortFormat"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_weight="1"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:text="حسب نوع الصورة"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="11sp" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:orientation="horizontal">

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnSortWidth"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:text="حسب العرض"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="11sp" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnSortHeight"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_weight="1"
                android:background="@drawable/bg_dark_chip"
                android:minWidth="0dp"
                android:text="حسب الارتفاع"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="11sp" />
        </LinearLayout>

        <!-- Min Size Sliders -->
        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="14dp"
            android:text="الحد الأدنى لحجم الصورة"
            android:textColor="#C084FC"
            android:textSize="13sp"
            android:textStyle="bold" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginEnd="6dp"
                android:text="العرض:"
                android:textColor="#E4E4E7"
                android:textSize="11sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tvMinWidthVal"
                android:layout_width="56dp"
                android:layout_height="wrap_content"
                android:text="200px"
                android:textColor="#38BDF8"
                android:textDirection="ltr"
                android:textSize="11sp" />

            <SeekBar
                android:id="@+id/seekMinWidth"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:max="2000" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginEnd="6dp"
                android:text="الارتفاع:"
                android:textColor="#E4E4E7"
                android:textSize="11sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tvMinHeightVal"
                android:layout_width="56dp"
                android:layout_height="wrap_content"
                android:text="200px"
                android:textColor="#38BDF8"
                android:textDirection="ltr"
                android:textSize="11sp" />

            <SeekBar
                android:id="@+id/seekMinHeight"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:max="2000" />
        </LinearLayout>

        <!-- URL Tokens -->
        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="14dp"
            android:text="رابط"
            android:textColor="#C084FC"
            android:textSize="13sp"
            android:textStyle="bold" />

        <HorizontalScrollView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:scrollbars="none">

            <LinearLayout
                android:id="@+id/llUrlTokens"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:orientation="horizontal" />
        </HorizontalScrollView>

        <!-- File Extensions -->
        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="14dp"
            android:text="امتداد الملف"
            android:textColor="#C084FC"
            android:textSize="13sp"
            android:textStyle="bold" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:orientation="horizontal">

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnExtJpg"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_marginEnd="4dp"
                android:layout_weight="1"
                android:background="@drawable/bg_teal_chip"
                android:minWidth="0dp"
                android:text="JPG"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="10sp" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnExtPng"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_marginEnd="4dp"
                android:layout_weight="1"
                android:background="@drawable/bg_teal_chip"
                android:minWidth="0dp"
                android:text="PNG"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="10sp" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnExtWebp"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_marginEnd="4dp"
                android:layout_weight="1"
                android:background="@drawable/bg_teal_chip"
                android:minWidth="0dp"
                android:text="WEBP"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="10sp" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnExtGif"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_marginEnd="4dp"
                android:layout_weight="1"
                android:background="@drawable/bg_teal_chip"
                android:minWidth="0dp"
                android:text="GIF"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="10sp" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnExtAvif"
                android:layout_width="0dp"
                android:layout_height="34dp"
                android:layout_weight="1"
                android:background="@drawable/bg_teal_chip"
                android:minWidth="0dp"
                android:text="AVIF"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="10sp" />
        </LinearLayout>

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnFilterApply"
            android:layout_width="match_parent"
            android:layout_height="44dp"
            android:layout_marginTop="16dp"
            android:background="@drawable/bg_gradient_download"
            android:text="تطبيق التصفية"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="13sp"
            android:textStyle="bold" />
    </LinearLayout>
</ScrollView>
`,
  },
  {
    id: 'dialog-download-options',
    filename: 'dialog_download_options.xml',
    repoPath: 'app/src/main/res/layout/dialog_download_options.xml',
    language: 'xml',
    code: `<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:layoutDirection="rtl">

<LinearLayout
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/bg_save_sheet_surface"
    android:layoutDirection="rtl"
    android:orientation="vertical">

    <!-- Web-matched Sheet Header: Back Arrow + Centered Drag Handle + Target Count -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="16dp"
        android:paddingTop="10dp"
        android:paddingBottom="12dp">

        <ImageButton
            android:id="@+id/btnOptionsBack"
            android:layout_width="36dp"
            android:layout_height="36dp"
            android:background="?attr/selectableItemBackgroundBorderless"
            android:contentDescription="رجوع"
            android:padding="6dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_back" />

        <View
            android:layout_width="0dp"
            android:layout_height="1dp"
            android:layout_weight="1" />

        <View
            android:layout_width="40dp"
            android:layout_height="5dp"
            android:background="@drawable/bg_sheet_handle" />

        <View
            android:layout_width="0dp"
            android:layout_height="1dp"
            android:layout_weight="1" />

        <TextView
            android:id="@+id/tvOptionsTargetCount"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:minWidth="46dp"
            android:gravity="end"
            android:text="0 صورة"
            android:textColor="#A1A1AA"
            android:textSize="12sp"
            android:textStyle="bold" />
    </LinearLayout>

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:background="#CC27272A" />

    <ScrollView
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:fillViewport="true"
        android:background="#181920">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="vertical"
            android:paddingHorizontal="20dp"
            android:paddingVertical="16dp">

            <!-- Section 1: Priority (خيار التحميل) -->
            <TextView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginBottom="10dp"
                android:text="خيار التحميل"
                android:textAlignment="viewStart"
                android:textColor="#D8B4FE"
                android:textSize="14sp"
                android:textStyle="bold" />

            <LinearLayout
                android:id="@+id/rowPriorityOrder"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:background="?attr/selectableItemBackground"
                android:clickable="true"
                android:focusable="true"
                android:gravity="center_vertical"
                android:orientation="horizontal"
                android:paddingHorizontal="10dp">

                <ImageView
                    android:layout_width="20dp"
                    android:layout_height="20dp"
                    android:layout_marginEnd="12dp"
                    android:contentDescription="@null"
                    android:src="@drawable/ic_list_ordered" />

                <TextView
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:text="أولوية ترتيب الصور"
                    android:textAlignment="viewStart"
                    android:textColor="#FFFFFF"
                    android:textSize="14sp"
                    android:textStyle="bold" />

                <ImageView
                    android:id="@+id/ivRadioPriorityOrder"
                    android:layout_width="20dp"
                    android:layout_height="20dp"
                    android:contentDescription="@null"
                    android:src="@drawable/bg_radio_unselected" />
            </LinearLayout>

            <LinearLayout
                android:id="@+id/rowPrioritySpeed"
                android:layout_width="match_parent"
                android:layout_height="46dp"
                android:layout_marginTop="4dp"
                android:background="?attr/selectableItemBackground"
                android:clickable="true"
                android:focusable="true"
                android:gravity="center_vertical"
                android:orientation="horizontal"
                android:paddingHorizontal="10dp">

                <ImageView
                    android:layout_width="20dp"
                    android:layout_height="20dp"
                    android:layout_marginEnd="12dp"
                    android:contentDescription="@null"
                    android:src="@drawable/ic_gauge" />

                <TextView
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:text="أولوية سرعة التحميل"
                    android:textAlignment="viewStart"
                    android:textColor="#FFFFFF"
                    android:textSize="14sp"
                    android:textStyle="bold" />

                <ImageView
                    android:id="@+id/ivRadioPrioritySpeed"
                    android:layout_width="20dp"
                    android:layout_height="20dp"
                    android:contentDescription="@null"
                    android:src="@drawable/bg_radio_selected" />
            </LinearLayout>

            <View
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:layout_marginTop="16dp"
                android:layout_marginBottom="14dp"
                android:background="#CC27272A" />

            <!-- Section 2: Filename Mode (اسم الملف) -->
            <TextView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginBottom="8dp"
                android:text="اسم الملف"
                android:textAlignment="viewStart"
                android:textColor="#D8B4FE"
                android:textSize="14sp"
                android:textStyle="bold" />

            <LinearLayout
                android:id="@+id/rowNameDefault"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginBottom="4dp"
                android:background="@drawable/bg_options_row_selected"
                android:clickable="true"
                android:focusable="true"
                android:gravity="center_vertical"
                android:minHeight="52dp"
                android:orientation="horizontal"
                android:paddingHorizontal="12dp"
                android:paddingVertical="8dp">

                <LinearLayout
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:orientation="vertical">

                    <TextView
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:ellipsize="end"
                        android:maxLines="1"
                        android:text="افتراضي"
                        android:textAlignment="viewStart"
                        android:textColor="#FFFFFF"
                        android:textSize="14sp"
                        android:textStyle="bold" />

                    <TextView
                        android:id="@+id/tvPreviewDefault"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="2dp"
                        android:ellipsize="end"
                        android:fontFamily="monospace"
                        android:maxLines="1"
                        android:text="202612142113441.jpg"
                        android:textAlignment="viewStart"
                        android:textColor="#A1A1AA"
                        android:textDirection="ltr"
                        android:textSize="11sp" />
                </LinearLayout>

                <ImageView
                    android:id="@+id/ivRadioNameDefault"
                    android:layout_width="20dp"
                    android:layout_height="20dp"
                    android:layout_marginStart="10dp"
                    android:contentDescription="@null"
                    android:src="@drawable/bg_radio_selected" />
            </LinearLayout>

            <LinearLayout
                android:id="@+id/rowNameOriginal"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginBottom="4dp"
                android:background="@android:color/transparent"
                android:clickable="true"
                android:focusable="true"
                android:gravity="center_vertical"
                android:minHeight="52dp"
                android:orientation="horizontal"
                android:paddingHorizontal="12dp"
                android:paddingVertical="8dp">

                <LinearLayout
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:orientation="vertical">

                    <TextView
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:ellipsize="end"
                        android:maxLines="1"
                        android:text="أصلي (مطابق لصورة الموقع)"
                        android:textAlignment="viewStart"
                        android:textColor="#FFFFFF"
                        android:textSize="14sp"
                        android:textStyle="bold" />

                    <TextView
                        android:id="@+id/tvPreviewOriginal"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="2dp"
                        android:ellipsize="end"
                        android:fontFamily="monospace"
                        android:maxLines="1"
                        android:text="p0_master1200.jpg"
                        android:textAlignment="viewStart"
                        android:textColor="#A1A1AA"
                        android:textDirection="ltr"
                        android:textSize="11sp" />
                </LinearLayout>

                <ImageView
                    android:id="@+id/ivRadioNameOriginal"
                    android:layout_width="20dp"
                    android:layout_height="20dp"
                    android:layout_marginStart="10dp"
                    android:contentDescription="@null"
                    android:src="@drawable/bg_radio_unselected" />
            </LinearLayout>

            <LinearLayout
                android:id="@+id/rowNameCustom"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginBottom="4dp"
                android:background="@android:color/transparent"
                android:clickable="true"
                android:focusable="true"
                android:gravity="center_vertical"
                android:minHeight="52dp"
                android:orientation="horizontal"
                android:paddingHorizontal="12dp"
                android:paddingVertical="8dp">

                <LinearLayout
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:orientation="vertical">

                    <TextView
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:ellipsize="end"
                        android:maxLines="1"
                        android:text="مخصص"
                        android:textAlignment="viewStart"
                        android:textColor="#FFFFFF"
                        android:textSize="14sp"
                        android:textStyle="bold" />

                    <TextView
                        android:id="@+id/tvPreviewCustom"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="2dp"
                        android:ellipsize="end"
                        android:fontFamily="monospace"
                        android:maxLines="1"
                        android:text="prefix1.jpg"
                        android:textAlignment="viewStart"
                        android:textColor="#A1A1AA"
                        android:textDirection="ltr"
                        android:textSize="11sp" />
                </LinearLayout>

                <ImageButton
                    android:id="@+id/btnEditCustomName"
                    android:layout_width="34dp"
                    android:layout_height="34dp"
                    android:layout_marginStart="6dp"
                    android:background="?attr/selectableItemBackgroundBorderless"
                    android:contentDescription="تعديل مخصص"
                    android:padding="7dp"
                    android:scaleType="centerInside"
                    android:src="@drawable/ic_pencil_cyan" />

                <ImageView
                    android:id="@+id/ivRadioNameCustom"
                    android:layout_width="20dp"
                    android:layout_height="20dp"
                    android:layout_marginStart="6dp"
                    android:contentDescription="@null"
                    android:src="@drawable/bg_radio_unselected" />
            </LinearLayout>

            <LinearLayout
                android:id="@+id/rowNameTemplate"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:background="@android:color/transparent"
                android:clickable="true"
                android:focusable="true"
                android:gravity="center_vertical"
                android:minHeight="52dp"
                android:orientation="horizontal"
                android:paddingHorizontal="12dp"
                android:paddingVertical="8dp">

                <LinearLayout
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:orientation="vertical">

                    <TextView
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:ellipsize="end"
                        android:maxLines="1"
                        android:text="قالب (&#x202A;{site}_{date}_{n}&#x202C;)"
                        android:textAlignment="viewStart"
                        android:textColor="#FFFFFF"
                        android:textDirection="rtl"
                        android:textSize="14sp"
                        android:textStyle="bold" />

                    <TextView
                        android:id="@+id/tvPreviewTemplate"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="2dp"
                        android:ellipsize="end"
                        android:fontFamily="monospace"
                        android:maxLines="1"
                        android:text="www.pixiv.net_20261214_1.jpg"
                        android:textAlignment="viewStart"
                        android:textColor="#A1A1AA"
                        android:textDirection="ltr"
                        android:textSize="11sp" />
                </LinearLayout>

                <ImageButton
                    android:id="@+id/btnEditTemplateName"
                    android:layout_width="34dp"
                    android:layout_height="34dp"
                    android:layout_marginStart="6dp"
                    android:background="?attr/selectableItemBackgroundBorderless"
                    android:contentDescription="تعديل القالب"
                    android:padding="7dp"
                    android:scaleType="centerInside"
                    android:src="@drawable/ic_pencil_cyan" />

                <ImageView
                    android:id="@+id/ivRadioNameTemplate"
                    android:layout_width="20dp"
                    android:layout_height="20dp"
                    android:layout_marginStart="6dp"
                    android:contentDescription="@null"
                    android:src="@drawable/bg_radio_unselected" />
            </LinearLayout>

            <View
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:layout_marginTop="16dp"
                android:layout_marginBottom="14dp"
                android:background="#CC27272A" />

            <!-- Section 3: Extension (امتداد الملف) -->
            <TextView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginBottom="8dp"
                android:text="امتداد الملف (.gif .webp .jpg .png)"
                android:textAlignment="viewStart"
                android:textColor="#D8B4FE"
                android:textSize="14sp"
                android:textStyle="bold" />

            <LinearLayout
                android:id="@+id/rowExtOriginal"
                android:layout_width="match_parent"
                android:layout_height="44dp"
                android:layout_marginBottom="2dp"
                android:background="@drawable/bg_options_row_selected"
                android:clickable="true"
                android:focusable="true"
                android:gravity="center_vertical"
                android:orientation="horizontal"
                android:paddingHorizontal="12dp">

                <TextView
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:text="أصلي (مطابق لصورة الموقع)"
                    android:textAlignment="viewStart"
                    android:textColor="#FFFFFF"
                    android:textSize="14sp"
                    android:textStyle="bold" />

                <ImageView
                    android:id="@+id/ivRadioExtOriginal"
                    android:layout_width="20dp"
                    android:layout_height="20dp"
                    android:contentDescription="@null"
                    android:src="@drawable/bg_radio_selected" />
            </LinearLayout>

            <LinearLayout
                android:id="@+id/rowExtJpg"
                android:layout_width="match_parent"
                android:layout_height="44dp"
                android:layout_marginBottom="2dp"
                android:background="@android:color/transparent"
                android:clickable="true"
                android:focusable="true"
                android:gravity="center_vertical"
                android:orientation="horizontal"
                android:paddingHorizontal="12dp">

                <TextView
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:text="JPG"
                    android:textAlignment="viewStart"
                    android:textColor="#FFFFFF"
                    android:textSize="14sp"
                    android:textStyle="bold" />

                <ImageView
                    android:id="@+id/ivRadioExtJpg"
                    android:layout_width="20dp"
                    android:layout_height="20dp"
                    android:contentDescription="@null"
                    android:src="@drawable/bg_radio_unselected" />
            </LinearLayout>

            <LinearLayout
                android:id="@+id/rowExtPng"
                android:layout_width="match_parent"
                android:layout_height="44dp"
                android:layout_marginBottom="2dp"
                android:background="@android:color/transparent"
                android:clickable="true"
                android:focusable="true"
                android:gravity="center_vertical"
                android:orientation="horizontal"
                android:paddingHorizontal="12dp">

                <TextView
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:text="PNG"
                    android:textAlignment="viewStart"
                    android:textColor="#FFFFFF"
                    android:textSize="14sp"
                    android:textStyle="bold" />

                <ImageView
                    android:id="@+id/ivRadioExtPng"
                    android:layout_width="20dp"
                    android:layout_height="20dp"
                    android:contentDescription="@null"
                    android:src="@drawable/bg_radio_unselected" />
            </LinearLayout>

            <LinearLayout
                android:id="@+id/rowExtWebp"
                android:layout_width="match_parent"
                android:layout_height="44dp"
                android:background="@android:color/transparent"
                android:clickable="true"
                android:focusable="true"
                android:gravity="center_vertical"
                android:orientation="horizontal"
                android:paddingHorizontal="12dp">

                <TextView
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:text="WebP"
                    android:textAlignment="viewStart"
                    android:textColor="#FFFFFF"
                    android:textSize="14sp"
                    android:textStyle="bold" />

                <ImageView
                    android:id="@+id/ivRadioExtWebp"
                    android:layout_width="20dp"
                    android:layout_height="20dp"
                    android:contentDescription="@null"
                    android:src="@drawable/bg_radio_unselected" />
            </LinearLayout>

        </LinearLayout>
    </ScrollView>

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:background="#27272A" />

    <!-- Bottom 2-Row CTAs matching Web DownloadOptionsSheet -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="#14151B"
        android:orientation="vertical"
        android:padding="16dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="horizontal">

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnOptionsChooseFolder"
                android:layout_width="0dp"
                android:layout_height="46dp"
                android:layout_marginEnd="10dp"
                android:layout_weight="1"
                android:background="@drawable/bg_options_cta_primary"
                android:drawablePadding="6dp"
                android:drawableStart="@drawable/ic_folder_open_sm"
                android:gravity="center"
                android:minWidth="0dp"
                android:paddingHorizontal="12dp"
                android:text="اختيار مجلد الحفظ"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="13sp"
                android:textStyle="bold" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnOptionsZip"
                android:layout_width="0dp"
                android:layout_height="46dp"
                android:layout_weight="1"
                android:background="@drawable/bg_options_cta_zip"
                android:drawablePadding="6dp"
                android:drawableStart="@drawable/ic_file_archive_sm"
                android:gravity="center"
                android:minWidth="0dp"
                android:paddingHorizontal="12dp"
                android:text="تحميل ZIP"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="13sp"
                android:textStyle="bold" />
        </LinearLayout>

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnOptionsImgbb"
            android:layout_width="match_parent"
            android:layout_height="42dp"
            android:layout_marginTop="8dp"
            android:background="@drawable/bg_options_cta_imgbb"
            android:drawablePadding="8dp"
            android:drawableStart="@drawable/ic_upload_sm"
            android:gravity="center"
            android:minWidth="0dp"
            android:paddingHorizontal="12dp"
            android:text="رفع إلى ImgBB والحصول على الروابط"
            android:textAllCaps="false"
            android:textColor="#E4E4E7"
            android:textSize="12sp"
            android:textStyle="bold" />
    </LinearLayout>
</LinearLayout>

<!-- Non-blocking Smart AI Cursor overlay inside Download Options Sheet matching Web AiHumanCursorOverlay.tsx -->
<FrameLayout
    android:id="@+id/llOptionsAiCursorWrap"
    android:layout_width="52dp"
    android:layout_height="52dp"
    android:clickable="false"
    android:elevation="32dp"
    android:focusable="false"
    android:importantForAccessibility="noHideDescendants"
    android:visibility="gone">

    <View
        android:id="@+id/viewOptionsAiRipple"
        android:layout_width="48dp"
        android:layout_height="48dp"
        android:layout_gravity="center"
        android:alpha="0"
        android:background="@drawable/bg_smart_ripple" />

    <View
        android:id="@+id/viewOptionsAiReticle"
        android:layout_width="28dp"
        android:layout_height="28dp"
        android:layout_gravity="center"
        android:background="@drawable/bg_smart_reticle" />

    <ImageView
        android:id="@+id/viewOptionsAiCursor"
        android:layout_width="26dp"
        android:layout_height="26dp"
        android:layout_gravity="center"
        android:contentDescription="مؤشر AI Auto"
        android:src="@drawable/ic_smart_cursor" />
</FrameLayout>

<TextView
    android:id="@+id/tvOptionsAiCursorLabel"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:background="@drawable/bg_smart_cursor_label"
    android:clickable="false"
    android:elevation="32dp"
    android:ellipsize="end"
    android:focusable="false"
    android:importantForAccessibility="no"
    android:maxLines="1"
    android:maxWidth="240dp"
    android:paddingHorizontal="10dp"
    android:paddingVertical="6dp"
    android:text="تحديد الهدف · خيارات التحميل"
    android:textColor="#F4F4F5"
    android:textDirection="rtl"
    android:textSize="11sp"
    android:textStyle="bold"
    android:visibility="gone" />
</FrameLayout>
`,
  },
  {
    id: 'ic-select-all-checks',
    filename: 'ic_select_all_checks.xml',
    repoPath: 'app/src/main/res/drawable/ic_select_all_checks.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M18,6L7,17l-5,-5"
        android:strokeWidth="2.2"
        android:strokeColor="#38BDF8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:fillColor="#00000000"
        android:pathData="M22,10l-7.5,7.5L13,16"
        android:strokeWidth="2.2"
        android:strokeColor="#38BDF8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-layout-staggered',
    filename: 'ic_layout_staggered.xml',
    repoPath: 'app/src/main/res/drawable/ic_layout_staggered.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M3,5a2,2 0,0 1,2 -2h14a2,2 0,0 1,2 2v14a2,2 0,0 1,-2 2H5a2,2 0,0 1,-2 -2V5z"
        android:strokeWidth="1.9"
        android:strokeColor="#B4B4BC"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:fillColor="#00000000"
        android:pathData="M11,3v18M3,11h8M11,14h10"
        android:strokeWidth="1.9"
        android:strokeColor="#B4B4BC"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-layout-grid',
    filename: 'ic_layout_grid.xml',
    repoPath: 'app/src/main/res/drawable/ic_layout_grid.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M3,3h7v7H3zM14,3h7v7h-7zM14,14h7v7h-7zM3,14h7v7H3z"
        android:strokeWidth="1.9"
        android:strokeColor="#B4B4BC"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-column-size',
    filename: 'ic_column_size.xml',
    repoPath: 'app/src/main/res/drawable/ic_column_size.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M3,5a2,2 0,0 1,2 -2h14a2,2 0,0 1,2 2v14a2,2 0,0 1,-2 2H5a2,2 0,0 1,-2 -2V5z"
        android:strokeWidth="1.9"
        android:strokeColor="#B4B4BC"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:fillColor="#00000000"
        android:pathData="M9,3v18M15,3v18"
        android:strokeWidth="1.9"
        android:strokeColor="#B4B4BC"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'ic-report-bubble',
    filename: 'ic_report_bubble.xml',
    repoPath: 'app/src/main/res/drawable/ic_report_bubble.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M21,15a2,2 0,0 1,-2 2H7l-4,4V5a2,2 0,0 1,2 -2h14a2,2 0,0 1,2 2v10z"
        android:strokeWidth="1.9"
        android:strokeColor="#B4B4BC"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:fillColor="#00000000"
        android:pathData="M12,7v5M12,15h0.01"
        android:strokeWidth="2.1"
        android:strokeColor="#B4B4BC"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'bg-gallery-popup-card',
    filename: 'bg_gallery_popup_card.xml',
    repoPath: 'app/src/main/res/drawable/bg_gallery_popup_card.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#202127" />
    <corners android:radius="16dp" />
    <stroke
        android:width="1dp"
        android:color="#32343E" />
</shape>
`,
  },
  {
    id: 'layout-popup-gallery-menu',
    filename: 'popup_gallery_menu.xml',
    repoPath: 'app/src/main/res/layout/popup_gallery_menu.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="235dp"
    android:layout_height="wrap_content"
    android:background="@drawable/bg_gallery_popup_card"
    android:elevation="12dp"
    android:layoutDirection="rtl"
    android:orientation="vertical"
    android:paddingVertical="8dp">

    <LinearLayout
        android:id="@+id/rowMenuSelectAll"
        android:layout_width="match_parent"
        android:layout_height="50dp"
        android:background="?attr/selectableItemBackground"
        android:clickable="true"
        android:focusable="true"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="18dp">

        <ImageView
            android:layout_width="22dp"
            android:layout_height="22dp"
            android:layout_marginEnd="16dp"
            android:contentDescription="تحديد الكل"
            android:src="@drawable/ic_select_all_checks" />

        <TextView
            android:id="@+id/tvMenuSelectAll"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:gravity="start|center_vertical"
            android:text="تحديد الكل"
            android:textColor="#F4F4F5"
            android:textSize="15sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/rowMenuRangeMode"
        android:layout_width="match_parent"
        android:layout_height="50dp"
        android:background="?attr/selectableItemBackground"
        android:clickable="true"
        android:focusable="true"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="18dp">

        <ImageView
            android:layout_width="22dp"
            android:layout_height="22dp"
            android:layout_marginEnd="16dp"
            android:contentDescription="وضع تحديد النطاق"
            android:src="@drawable/ic_layers_range" />

        <TextView
            android:id="@+id/tvMenuRangeMode"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:gravity="start|center_vertical"
            android:text="وضع تحديد النطاق"
            android:textColor="#F4F4F5"
            android:textSize="15sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/rowMenuLayoutToggle"
        android:layout_width="match_parent"
        android:layout_height="50dp"
        android:background="?attr/selectableItemBackground"
        android:clickable="true"
        android:focusable="true"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="18dp">

        <ImageView
            android:id="@+id/ivMenuLayoutIcon"
            android:layout_width="22dp"
            android:layout_height="22dp"
            android:layout_marginEnd="16dp"
            android:contentDescription="تبديل العرض"
            android:src="@drawable/ic_layout_staggered" />

        <TextView
            android:id="@+id/tvMenuLayoutToggle"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:gravity="start|center_vertical"
            android:text="متدرج"
            android:textColor="#F4F4F5"
            android:textSize="15sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/rowMenuColumnSize"
        android:layout_width="match_parent"
        android:layout_height="50dp"
        android:background="?attr/selectableItemBackground"
        android:clickable="true"
        android:focusable="true"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="18dp">

        <ImageView
            android:layout_width="22dp"
            android:layout_height="22dp"
            android:layout_marginEnd="16dp"
            android:contentDescription="حجم العمود"
            android:src="@drawable/ic_column_size" />

        <TextView
            android:id="@+id/tvMenuColumnSize"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:gravity="start|center_vertical"
            android:text="حجم العمود"
            android:textColor="#F4F4F5"
            android:textSize="15sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/rowMenuColumnOptions"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="#17181E"
        android:gravity="center"
        android:orientation="horizontal"
        android:paddingHorizontal="12dp"
        android:paddingVertical="8dp"
        android:visibility="gone">

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnColOpt2"
            android:layout_width="40dp"
            android:layout_height="34dp"
            android:layout_marginHorizontal="4dp"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:text="2"
            android:textAllCaps="false"
            android:textColor="#F4F4F5"
            android:textSize="12sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnColOpt3"
            android:layout_width="40dp"
            android:layout_height="34dp"
            android:layout_marginHorizontal="4dp"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:text="3"
            android:textAllCaps="false"
            android:textColor="#F4F4F5"
            android:textSize="12sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnColOpt4"
            android:layout_width="40dp"
            android:layout_height="34dp"
            android:layout_marginHorizontal="4dp"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:text="4"
            android:textAllCaps="false"
            android:textColor="#F4F4F5"
            android:textSize="12sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnColOpt5"
            android:layout_width="40dp"
            android:layout_height="34dp"
            android:layout_marginHorizontal="4dp"
            android:background="@drawable/bg_dark_chip"
            android:minWidth="0dp"
            android:text="5"
            android:textAllCaps="false"
            android:textColor="#F4F4F5"
            android:textSize="12sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/rowMenuReportUrl"
        android:layout_width="match_parent"
        android:layout_height="50dp"
        android:background="?attr/selectableItemBackground"
        android:clickable="true"
        android:focusable="true"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="18dp">

        <ImageView
            android:layout_width="22dp"
            android:layout_height="22dp"
            android:layout_marginEnd="16dp"
            android:contentDescription="الإبلاغ عن الرابط"
            android:src="@drawable/ic_report_bubble" />

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:gravity="start|center_vertical"
            android:text="الإبلاغ عن الرابط"
            android:textColor="#F4F4F5"
            android:textSize="15sp"
            android:textStyle="bold" />
    </LinearLayout>

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:layout_marginVertical="4dp"
        android:background="#27272A" />

    <LinearLayout
        android:id="@+id/rowMenuAiAuto"
        android:layout_width="match_parent"
        android:layout_height="46dp"
        android:background="?attr/selectableItemBackground"
        android:clickable="true"
        android:focusable="true"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="18dp">

        <ImageView
            android:layout_width="20dp"
            android:layout_height="20dp"
            android:layout_marginEnd="16dp"
            android:contentDescription="AI Auto"
            android:src="@drawable/ic_sparkles_cyan" />

        <TextView
            android:id="@+id/tvMenuAiAuto"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:gravity="start|center_vertical"
            android:text="تشغيل AI Auto"
            android:textColor="#BAE6FD"
            android:textSize="14sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/rowMenuDownloadZip"
        android:layout_width="match_parent"
        android:layout_height="46dp"
        android:background="?attr/selectableItemBackground"
        android:clickable="true"
        android:focusable="true"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="18dp">

        <ImageView
            android:layout_width="20dp"
            android:layout_height="20dp"
            android:layout_marginEnd="16dp"
            android:contentDescription="تحميل ZIP"
            android:src="@drawable/ic_file_archive_sm" />

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:gravity="start|center_vertical"
            android:text="تحميل المحدد كملف ZIP"
            android:textColor="#F4F4F5"
            android:textSize="14sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/rowMenuKeyboardTyping"
        android:layout_width="match_parent"
        android:layout_height="46dp"
        android:background="?attr/selectableItemBackground"
        android:clickable="true"
        android:focusable="true"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="18dp">

        <ImageView
            android:layout_width="20dp"
            android:layout_height="20dp"
            android:layout_marginEnd="16dp"
            android:contentDescription="الكتابة بالكيبورد"
            android:src="@drawable/ic_pencil_cyan" />

        <TextView
            android:id="@+id/tvMenuKeyboardTyping"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:gravity="start|center_vertical"
            android:text="الكتابة بالكيبورد: مقفول (بدون كيبورد)"
            android:textColor="#D4D4D8"
            android:textSize="13.5sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/rowMenuAiTags"
        android:layout_width="match_parent"
        android:layout_height="46dp"
        android:background="?attr/selectableItemBackground"
        android:clickable="true"
        android:focusable="true"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="18dp"
        android:visibility="gone">

        <ImageView
            android:layout_width="20dp"
            android:layout_height="20dp"
            android:layout_marginEnd="16dp"
            android:contentDescription="الوسوم المقترحة"
            android:src="@drawable/ic_report_bubble" />

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:gravity="start|center_vertical"
            android:text="عرض الوسوم المقترحة (AI)"
            android:textColor="#CCFBF1"
            android:textSize="14sp"
            android:textStyle="bold" />
    </LinearLayout>
</LinearLayout>
`,
  },
  {
    id: 'bg-ai-auto-fab',
    filename: 'bg_ai_auto_fab.xml',
    repoPath: 'app/src/main/res/drawable/bg_ai_auto_fab.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="oval">
    <gradient
        android:angle="45"
        android:startColor="#2563EB"
        android:centerColor="#0EA5E9"
        android:endColor="#0891B2"
        android:type="linear" />
    <stroke android:width="2dp" android:color="#67E8F9" />
    <size android:width="64dp" android:height="64dp" />
</shape>
`,
  },
  {
    id: 'bg-ai-auto-fab-active',
    filename: 'bg_ai_auto_fab_active.xml',
    repoPath: 'app/src/main/res/drawable/bg_ai_auto_fab_active.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="oval">
    <gradient
        android:angle="45"
        android:startColor="#059669"
        android:centerColor="#0D9488"
        android:endColor="#0891B2"
        android:type="linear" />
    <stroke android:width="2dp" android:color="#6EE7B7" />
    <size android:width="64dp" android:height="64dp" />
</shape>
`,
  },
  {
    id: 'bg-ai-tags-button',
    filename: 'bg_ai_tags_button.xml',
    repoPath: 'app/src/main/res/drawable/bg_ai_tags_button.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#0891B2" />
    <stroke
        android:width="2dp"
        android:color="#67E8F9" />
    <size
        android:width="60dp"
        android:height="60dp" />
</shape>
`,
  },
  {
    id: 'bg-gallery-card',
    filename: 'bg_gallery_card.xml',
    repoPath: 'app/src/main/res/drawable/bg_gallery_card.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#171820" />
    <corners android:radius="12dp" />
</shape>
`,
  },
  {
    id: 'bg-gallery-card-selected',
    filename: 'bg_gallery_card_selected.xml',
    repoPath: 'app/src/main/res/drawable/bg_gallery_card_selected.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#23252F" />
    <corners android:radius="12dp" />
    <stroke
        android:width="2dp"
        android:color="#0EA5E9" />
</shape>
`,
  },
  {
    id: 'bg-circle-check-selected',
    filename: 'bg_circle_check_selected.xml',
    repoPath: 'app/src/main/res/drawable/bg_circle_check_selected.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#0EA5E9" />
</shape>
`,
  },
  {
    id: 'bg-circle-overlay',
    filename: 'bg_circle_overlay.xml',
    repoPath: 'app/src/main/res/drawable/bg_circle_overlay.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#BF3F3F46" />
</shape>
`,
  },
  {
    id: 'ic-check-dark',
    filename: 'ic_check_dark.xml',
    repoPath: 'app/src/main/res/drawable/ic_check_dark.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="18dp"
    android:height="18dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M5,13l4,4L19,7"
        android:strokeWidth="3.0"
        android:strokeColor="#09090B"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,
  },
  {
    id: 'bg-dedupe-group',
    filename: 'bg_dedupe_group.xml',
    repoPath: 'app/src/main/res/drawable/bg_dedupe_group.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#121318" />
    <corners android:radius="11dp" />
    <stroke
        android:width="1dp"
        android:color="#3F3F46" />
</shape>
`,
  },
  {
    id: 'bg-dedupe-seg-best-active',
    filename: 'bg_dedupe_seg_best_active.xml',
    repoPath: 'app/src/main/res/drawable/bg_dedupe_seg_best_active.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#0B4F6C" />
    <corners
        android:bottomRightRadius="10dp"
        android:topRightRadius="10dp" />
</shape>
`,
  },
  {
    id: 'bg-dedupe-seg-lowest-active',
    filename: 'bg_dedupe_seg_lowest_active.xml',
    repoPath: 'app/src/main/res/drawable/bg_dedupe_seg_lowest_active.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#0B4F6C" />
    <corners
        android:bottomLeftRadius="10dp"
        android:topLeftRadius="10dp" />
</shape>
`,
  },
  {
    id: 'bg-gallery-footer-btn',
    filename: 'bg_gallery_footer_btn.xml',
    repoPath: 'app/src/main/res/drawable/bg_gallery_footer_btn.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#20222C" />
    <corners android:radius="12dp" />
    <stroke
        android:width="1dp"
        android:color="#3F3F46" />
</shape>
`,
  },
  {
    id: 'bg-gallery-cta-rect',
    filename: 'bg_gallery_cta_rect.xml',
    repoPath: 'app/src/main/res/drawable/bg_gallery_cta_rect.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <gradient
        android:angle="0"
        android:endColor="#2563EB"
        android:startColor="#0891B2" />
    <corners android:radius="12dp" />
</shape>
`,
  },
  {
    id: 'bg-ai-auto-pill',
    filename: 'bg_ai_auto_pill.xml',
    repoPath: 'app/src/main/res/drawable/bg_ai_auto_pill.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#162235" />
    <corners android:radius="15dp" />
    <stroke
        android:width="1dp"
        android:color="#38BDF8" />
</shape>
`,
  },
  {
    id: 'bg-ai-auto-pill-active',
    filename: 'bg_ai_auto_pill_active.xml',
    repoPath: 'app/src/main/res/drawable/bg_ai_auto_pill_active.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#065F46" />
    <corners android:radius="15dp" />
    <stroke
        android:width="1dp"
        android:color="#6EE7B7" />
</shape>
`,
  },
  {
    id: 'bg-ai-tags-pill',
    filename: 'bg_ai_tags_pill.xml',
    repoPath: 'app/src/main/res/drawable/bg_ai_tags_pill.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#0B4F6C" />
    <corners android:radius="15dp" />
    <stroke
        android:width="1dp"
        android:color="#38BDF8" />
</shape>
`,
  },
  {
    id: 'bg-switch-track',
    filename: 'bg_switch_track.xml',
    repoPath: 'app/src/main/res/drawable/bg_switch_track.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<selector xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:state_checked="true">
        <shape android:shape="rectangle">
            <solid android:color="#0EA5E9" />
            <corners android:radius="999dp" />
            <size android:width="44dp" android:height="24dp" />
        </shape>
    </item>
    <item>
        <shape android:shape="rectangle">
            <solid android:color="#3F3F46" />
            <corners android:radius="999dp" />
            <size android:width="44dp" android:height="24dp" />
        </shape>
    </item>
</selector>
`,
  },
  {
    id: 'bg-switch-thumb',
    filename: 'bg_switch_thumb.xml',
    repoPath: 'app/src/main/res/drawable/bg_switch_thumb.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<selector xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:state_checked="true">
        <shape android:shape="oval">
            <solid android:color="#FFFFFF" />
            <size android:width="20dp" android:height="20dp" />
            <stroke android:width="2dp" android:color="#0EA5E9" />
        </shape>
    </item>
    <item>
        <shape android:shape="oval">
            <solid android:color="#D4D4D8" />
            <size android:width="20dp" android:height="20dp" />
            <stroke android:width="2dp" android:color="#3F3F46" />
        </shape>
    </item>
</selector>
`,
  },
  {
    id: 'ic-smart-cursor',
    filename: 'ic_smart_cursor.xml',
    repoPath: 'app/src/main/res/drawable/ic_smart_cursor.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="26dp"
    android:height="26dp"
    android:viewportWidth="26"
    android:viewportHeight="26">
    <path
        android:fillColor="#38BDF8"
        android:pathData="M4.5 3.5L21 12.2L13.4 14.3L10.1 21.8L4.5 3.5Z"
        android:strokeColor="#FFFFFF"
        android:strokeLineJoin="round"
        android:strokeWidth="1.6" />
</vector>
`,
  },
  {
    id: 'bg-offline-banner',
    filename: 'bg_offline_banner.xml',
    repoPath: 'app/src/main/res/drawable/bg_offline_banner.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#3B1519" />
    <stroke
        android:width="1dp"
        android:color="#7F1D1D" />
</shape>
`,
  },
  {
    id: 'bg-imgbb-banner',
    filename: 'bg_imgbb_banner.xml',
    repoPath: 'app/src/main/res/drawable/bg_imgbb_banner.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#0D2233" />
    <stroke
        android:width="1dp"
        android:color="#0EA5E9" />
</shape>
`,
  },
  {
    id: 'ic-smart-cursor-active',
    filename: 'ic_smart_cursor_active.xml',
    repoPath: 'app/src/main/res/drawable/ic_smart_cursor_active.xml',
    language: 'xml',
    code: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="26dp"
    android:height="26dp"
    android:viewportWidth="26"
    android:viewportHeight="26">
    <path
        android:fillColor="#10B981"
        android:pathData="M4.5 3.5L21 12.2L13.4 14.3L10.1 21.8L4.5 3.5Z"
        android:strokeColor="#FFFFFF"
        android:strokeLineJoin="round"
        android:strokeWidth="1.6" />
</vector>
`,
  },
  {
    id: 'bg-smart-reticle',
    filename: 'bg_smart_reticle.xml',
    repoPath: 'app/src/main/res/drawable/bg_smart_reticle.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#1A38BDF8" />
    <stroke
        android:width="1dp"
        android:color="#7338BDF8" />
</shape>
`,
  },
  {
    id: 'bg-smart-reticle-active',
    filename: 'bg_smart_reticle_active.xml',
    repoPath: 'app/src/main/res/drawable/bg_smart_reticle_active.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#2634D399" />
    <stroke
        android:width="1dp"
        android:color="#CC34D399" />
</shape>
`,
  },
  {
    id: 'bg-smart-ripple',
    filename: 'bg_smart_ripple.xml',
    repoPath: 'app/src/main/res/drawable/bg_smart_ripple.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#3338BDF8" />
    <stroke
        android:width="2dp"
        android:color="#E638BDF8" />
</shape>
`,
  },
  {
    id: 'bg-smart-cursor-label',
    filename: 'bg_smart_cursor_label.xml',
    repoPath: 'app/src/main/res/drawable/bg_smart_cursor_label.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#F2101420" />
    <corners android:radius="12dp" />
    <stroke
        android:width="1dp"
        android:color="#5938BDF8" />
</shape>
`,
  },
  {
    id: 'ic-copy',
    filename: 'ic_copy.xml',
    repoPath: 'app/src/main/res/drawable/ic_copy.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:strokeColor="#D4D4D8"
        android:strokeWidth="2"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:pathData="M9,9h11a2,2 0,0 1,2 2v11a2,2 0,0 1,-2 2H9a2,2 0,0 1,-2 -2V11a2,2 0,0 1,2 -2z" />
    <path
        android:fillColor="#00000000"
        android:strokeColor="#D4D4D8"
        android:strokeWidth="2"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:pathData="M5,15H4a2,2 0,0 1,-2 -2V4a2,2 0,0 1,2 -2h9a2,2 0,0 1,2 2v1" />
</vector>
`,
  },
  {
    id: 'ic-arrow-left',
    filename: 'ic_arrow_left.xml',
    repoPath: 'app/src/main/res/drawable/ic_arrow_left.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M19,12H5M12,19l-7,-7l7,-7"
        android:strokeColor="#D4D4D8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="2.0" />
</vector>
`,
  },
  {
    id: 'ic-eye-off',
    filename: 'ic_eye_off.xml',
    repoPath: 'app/src/main/res/drawable/ic_eye_off.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M10.73,5.08A10.43,10.43 0,0 1,12 5c7,0 10,7 10,7a13.16,13.16 0,0 1,-1.67 2.68M6.61,6.61A13.53,13.53 0,0 0,2 12s3,7 10,7a9.74,9.74 0,0 0,5.39 -1.61M9.88,9.88a3,3 0,1 0,4.24 4.24M2,2l20,20"
        android:strokeColor="#D4D4D8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="1.9" />
</vector>
`,
  },
  {
    id: 'ic-folder-open',
    filename: 'ic_folder_open.xml',
    repoPath: 'app/src/main/res/drawable/ic_folder_open.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="36dp"
    android:height="36dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="m6,14l1.5,-2.9A2,2 0,0 1,9.24 10H20a2,2 0,0 1,1.94 2.5l-1.54,6a2,2 0,0 1,-1.95 1.5H4a2,2 0,0 1,-2 -2V5a2,2 0,0 1,2 -2h3.9a2,2 0,0 1,1.69 0.9l0.81,1.2a2,2 0,0 0,1.67 0.9H18a2,2 0,0 1,2 2v2"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="1.8" />
</vector>
`,
  },
  {
    id: 'ic-sd-card',
    filename: 'ic_sd_card.xml',
    repoPath: 'app/src/main/res/drawable/ic_sd_card.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="36dp"
    android:height="36dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M22,12H2M5.45,5.11L2,12v6a2,2 0,0 0,2 2h16a2,2 0,0 0,2 -2v-6l-3.45,-6.89A2,2 0,0 0,16.76 4H7.24a2,2 0,0 0,-1.79 1.11zM6,16h0.01M10,16h0.01"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="1.8" />
</vector>
`,
  },
  {
    id: 'ic-folder-plus',
    filename: 'ic_folder_plus.xml',
    repoPath: 'app/src/main/res/drawable/ic_folder_plus.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="36dp"
    android:height="36dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M20,20a2,2 0,0 0,2 -2V8a2,2 0,0 0,-2 -2h-7.9a2,2 0,0 1,-1.69 -0.9L9.6,3.9A2,2 0,0 0,7.93 3H4a2,2 0,0 0,-2 2v13a2,2 0,0 0,2 2Z"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="1.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M12,10v6M9,13h6"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="1.8" />
</vector>
`,
  },
  {
    id: 'ic-file-archive',
    filename: 'ic_file_archive.xml',
    repoPath: 'app/src/main/res/drawable/ic_file_archive.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="36dp"
    android:height="36dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M10,12v-1M10,18v-2M10,7V6M14,2v4a2,2 0,0 0,2 2h4M15.5,22H18a2,2 0,0 0,2 -2V7l-5,-5H6a2,2 0,0 0,-2 2v16a2,2 0,0 0,0.27 1"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="1.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M10,22a2,2 0,1 0,0 -4a2,2 0,0 0,0 4z"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="1.8" />
</vector>
`,
  },
  {
    id: 'ic-upload-cloud',
    filename: 'ic_upload_cloud.xml',
    repoPath: 'app/src/main/res/drawable/ic_upload_cloud.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="36dp"
    android:height="36dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M21,15v4a2,2 0,0 1,-2 2H5a2,2 0,0 1,-2 -2v-4M17,8l-5,-5l-5,5M12,3v12"
        android:strokeColor="#38BDF8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="1.9" />
</vector>
`,
  },
  {
    id: 'ic-folder-ofoq',
    filename: 'ic_folder_ofoq.xml',
    repoPath: 'app/src/main/res/drawable/ic_folder_ofoq.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="36dp"
    android:height="36dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M20,20a2,2 0,0 0,2 -2V8a2,2 0,0 0,-2 -2h-7.9a2,2 0,0 1,-1.69 -0.9L9.6,3.9A2,2 0,0 0,7.93 3H4a2,2 0,0 0,-2 2v13a2,2 0,0 0,2 2Z"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="1.8" />
</vector>
`,
  },
  {
    id: 'ic-pin',
    filename: 'ic_pin.xml',
    repoPath: 'app/src/main/res/drawable/ic_pin.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="14dp"
    android:height="14dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M12,17v5M9,10.76a2,2 0,0 1,-1.11 1.79l-1.78,0.9A2,2 0,0 0,5 15.24V16a1,1 0,0 0,1 1h12a1,1 0,0 0,1 -1v-0.76a2,2 0,0 0,-1.11 -1.79l-1.78,-0.9A2,2 0,0 1,15 10.76V7a1,1 0,0 1,1 -1 2,2 0,0 0,0 -4H8a2,2 0,0 0,0 4 1,1 0,0 1,1 1z"
        android:strokeColor="#D4D4D8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="2.0" />
</vector>
`,
  },
  {
    id: 'bg-save-sheet-surface',
    filename: 'bg_save_sheet_surface.xml',
    repoPath: 'app/src/main/res/drawable/bg_save_sheet_surface.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#181920" />
    <corners
        android:topLeftRadius="24dp"
        android:topRightRadius="24dp" />
    <stroke
        android:width="1dp"
        android:color="#27272A" />
</shape>
`,
  },
  {
    id: 'bg-save-card-default',
    filename: 'bg_save_card_default.xml',
    repoPath: 'app/src/main/res/drawable/bg_save_card_default.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#23252F" />
    <corners android:radius="16dp" />
    <stroke
        android:width="1dp"
        android:color="#27272A" />
</shape>
`,
  },
  {
    id: 'bg-save-card-selected',
    filename: 'bg_save_card_selected.xml',
    repoPath: 'app/src/main/res/drawable/bg_save_card_selected.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#660B4F6C" />
    <corners android:radius="16dp" />
    <stroke
        android:width="1.5dp"
        android:color="#0EA5E9" />
</shape>
`,
  },
  {
    id: 'bg-save-cta-pill',
    filename: 'bg_save_cta_pill.xml',
    repoPath: 'app/src/main/res/drawable/bg_save_cta_pill.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <gradient
        android:angle="0"
        android:startColor="#0891B2"
        android:endColor="#2563EB" />
    <corners android:radius="28dp" />
</shape>
`,
  },
  // Step 2: Exact Web DownloadOptionsSheet drawables & Lucide vectors (v3.1.8)
  {
    id: 'bg-sheet-handle',
    filename: 'bg_sheet_handle.xml',
    repoPath: 'app/src/main/res/drawable/bg_sheet_handle.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#990369A1" />
    <corners android:radius="999dp" />
</shape>
`,
  },
  {
    id: 'bg-radio-unselected',
    filename: 'bg_radio_unselected.xml',
    repoPath: 'app/src/main/res/drawable/bg_radio_unselected.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <size
        android:width="20dp"
        android:height="20dp" />
    <solid android:color="#00000000" />
    <stroke
        android:width="2dp"
        android:color="#71717A" />
</shape>
`,
  },
  {
    id: 'bg-radio-selected',
    filename: 'bg_radio_selected.xml',
    repoPath: 'app/src/main/res/drawable/bg_radio_selected.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item>
        <shape android:shape="oval">
            <size
                android:width="20dp"
                android:height="20dp" />
            <solid android:color="#00000000" />
            <stroke
                android:width="2dp"
                android:color="#38BDF8" />
        </shape>
    </item>
    <item
        android:bottom="5dp"
        android:left="5dp"
        android:right="5dp"
        android:top="5dp">
        <shape android:shape="oval">
            <solid android:color="#38BDF8" />
        </shape>
    </item>
</layer-list>
`,
  },
  {
    id: 'bg-options-row-selected',
    filename: 'bg_options_row_selected.xml',
    repoPath: 'app/src/main/res/drawable/bg_options_row_selected.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#660B4F6C" />
    <corners android:radius="12dp" />
    <stroke
        android:width="1.5dp"
        android:color="#0EA5E9" />
</shape>
`,
  },
  {
    id: 'bg-options-cta-primary',
    filename: 'bg_options_cta_primary.xml',
    repoPath: 'app/src/main/res/drawable/bg_options_cta_primary.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <gradient
        android:angle="0"
        android:startColor="#4F46E5"
        android:endColor="#2563EB" />
    <corners android:radius="12dp" />
</shape>
`,
  },
  {
    id: 'bg-options-cta-zip',
    filename: 'bg_options_cta_zip.xml',
    repoPath: 'app/src/main/res/drawable/bg_options_cta_zip.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#22242E" />
    <corners android:radius="12dp" />
    <stroke
        android:width="1dp"
        android:color="#3F3F46" />
</shape>
`,
  },
  {
    id: 'bg-options-cta-imgbb',
    filename: 'bg_options_cta_imgbb.xml',
    repoPath: 'app/src/main/res/drawable/bg_options_cta_imgbb.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#1B1D26" />
    <corners android:radius="12dp" />
    <stroke
        android:width="1dp"
        android:color="#27272A" />
</shape>
`,
  },
  {
    id: 'ic-list-ordered',
    filename: 'ic_list_ordered.xml',
    repoPath: 'app/src/main/res/drawable/ic_list_ordered.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M10,6h11M10,12h11M10,18h11M4,6h1v4M4,10h2M6,18H4c0,-1 2,-2 2,-3s-1,-1.5 -2,-1"
        android:strokeColor="#38BDF8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="2" />
</vector>
`,
  },
  {
    id: 'ic-gauge',
    filename: 'ic_gauge.xml',
    repoPath: 'app/src/main/res/drawable/ic_gauge.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="20dp"
    android:height="20dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="m12,14l4,-4M3.34,19a10,10 0,1 1,17.32 0"
        android:strokeColor="#38BDF8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="2" />
</vector>
`,
  },
  {
    id: 'ic-folder-open-sm',
    filename: 'ic_folder_open_sm.xml',
    repoPath: 'app/src/main/res/drawable/ic_folder_open_sm.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="18dp"
    android:height="18dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="m6,14l1.5,-2.9A2,2 0,0 1,9.24 10H20a2,2 0,0 1,1.94 2.5l-1.54,6a2,2 0,0 1,-1.95 1.5H4a2,2 0,0 1,-2 -2V5a2,2 0,0 1,2 -2h3.9a2,2 0,0 1,1.69 0.9l0.81,1.2a2,2 0,0 0,1.67 0.9H18a2,2 0,0 1,2 2v2"
        android:strokeColor="#FFFFFF"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="2" />
</vector>
`,
  },
  {
    id: 'ic-file-archive-sm',
    filename: 'ic_file_archive_sm.xml',
    repoPath: 'app/src/main/res/drawable/ic_file_archive_sm.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="18dp"
    android:height="18dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M10,12v-1M10,18v-2M10,7V6M14,2v4a2,2 0,0 0,2 2h4M15.5,22H18a2,2 0,0 0,2 -2V7l-5,-5H6a2,2 0,0 0,-2 2v16a2,2 0,0 0,0.27 1"
        android:strokeColor="#38BDF8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="2" />
    <path
        android:fillColor="#00000000"
        android:pathData="M10,22a2,2 0,1 0,0 -4a2,2 0,0 0,0 4z"
        android:strokeColor="#38BDF8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="2" />
</vector>
`,
  },
  {
    id: 'ic-upload-sm',
    filename: 'ic_upload_sm.xml',
    repoPath: 'app/src/main/res/drawable/ic_upload_sm.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="16dp"
    android:height="16dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M21,15v4a2,2 0,0 1,-2 2H5a2,2 0,0 1,-2 -2v-4M17,8l-5,-5l-5,5M12,3v12"
        android:strokeColor="#38BDF8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="2.1" />
</vector>
`,
  },
  // Step 3: Exact Web Modal Surfaces, Inputs, AI Panel & ImgBB Batch Setup Modal (v3.1.9)
  {
    id: 'bg-modal-surface-web',
    filename: 'bg_modal_surface_web.xml',
    repoPath: 'app/src/main/res/drawable/bg_modal_surface_web.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#1B1C24" />
    <corners android:radius="20dp" />
    <stroke
        android:width="1dp"
        android:color="#3F3F46" />
</shape>
`,
  },
  {
    id: 'bg-input-dark-web',
    filename: 'bg_input_dark_web.xml',
    repoPath: 'app/src/main/res/drawable/bg_input_dark_web.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#121318" />
    <corners android:radius="12dp" />
    <stroke
        android:width="1dp"
        android:color="#3F3F46" />
</shape>
`,
  },
  {
    id: 'bg-ai-info-box',
    filename: 'bg_ai_info_box.xml',
    repoPath: 'app/src/main/res/drawable/bg_ai_info_box.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#13151E" />
    <corners android:radius="12dp" />
    <stroke
        android:width="1dp"
        android:color="#27272A" />
</shape>
`,
  },
  {
    id: 'bg-ai-cta-emerald',
    filename: 'bg_ai_cta_emerald.xml',
    repoPath: 'app/src/main/res/drawable/bg_ai_cta_emerald.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#059669" />
    <corners android:radius="12dp" />
</shape>
`,
  },
  {
    id: 'bg-ai-cursor-btn',
    filename: 'bg_ai_cursor_btn.xml',
    repoPath: 'app/src/main/res/drawable/bg_ai_cursor_btn.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#260EA5E9" />
    <corners android:radius="12dp" />
    <stroke
        android:width="1dp"
        android:color="#4D38BDF8" />
</shape>
`,
  },
  {
    id: 'bg-ai-new-album-pill',
    filename: 'bg_ai_new_album_pill.xml',
    repoPath: 'app/src/main/res/drawable/bg_ai_new_album_pill.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#1A0EA5E9" />
    <corners android:radius="8dp" />
    <stroke
        android:width="1dp"
        android:color="#660EA5E9" />
</shape>
`,
  },
  {
    id: 'ic-close-sm',
    filename: 'ic_close_sm.xml',
    repoPath: 'app/src/main/res/drawable/ic_close_sm.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="16dp"
    android:height="16dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M18,6L6,18M6,6l12,12"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="2.2" />
</vector>
`,
  },
  {
    id: 'dialog-imgbb-setup',
    filename: 'dialog_imgbb_setup.xml',
    repoPath: 'app/src/main/res/layout/dialog_imgbb_setup.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:background="@drawable/bg_modal_surface_web"
    android:layoutDirection="rtl"
    android:orientation="vertical">

    <!-- Header -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="20dp"
        android:paddingVertical="16dp">

        <LinearLayout
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:orientation="vertical">

            <TextView
                android:id="@+id/tvImgbbModalTitle"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:text="رفع صور إلى ImgBB"
                android:textAlignment="viewStart"
                android:textColor="#FFFFFF"
                android:textSize="16sp"
                android:textStyle="bold" />

            <TextView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="2dp"
                android:text="تُرفع الصور أولاً وينتظر انتهاء المؤشر، ثم يُنشأ الألبوم للصور الجديدة فقط عبر إجراءات"
                android:textAlignment="viewStart"
                android:textColor="#A1A1AA"
                android:textSize="11sp" />
        </LinearLayout>

        <ImageButton
            android:id="@+id/btnImgbbModalClose"
            android:layout_width="36dp"
            android:layout_height="36dp"
            android:layout_marginStart="10dp"
            android:background="@drawable/bg_options_cta_zip"
            android:contentDescription="إغلاق"
            android:padding="10dp"
            android:scaleType="centerInside"
            android:src="@drawable/ic_close_sm" />
    </LinearLayout>

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:background="#27272A" />

    <!-- Form Body -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="20dp">

        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="6dp"
            android:text="بادئة عنوان الصور (اختياري)"
            android:textAlignment="viewStart"
            android:textColor="#D4D4D8"
            android:textSize="12sp"
            android:textStyle="bold" />

        <EditText
            android:id="@+id/etImgbbTitlePrefix"
            android:layout_width="match_parent"
            android:layout_height="42dp"
            android:background="@drawable/bg_input_dark_web"
            android:hint="مثال: خلفيات أنمي (يُضاف رقم تلقائياً)"
            android:inputType="text"
            android:maxLength="90"
            android:paddingHorizontal="12dp"
            android:singleLine="true"
            android:textAlignment="viewStart"
            android:textColor="#FFFFFF"
            android:textColorHint="#71717A"
            android:textSize="12sp" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="14dp"
            android:layout_marginBottom="6dp"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <TextView
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:text="حفظ داخل ألبوم"
                android:textAlignment="viewStart"
                android:textColor="#D4D4D8"
                android:textSize="12sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/btnImgbbQuickNewAlbum"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:background="@drawable/bg_ai_new_album_pill"
                android:clickable="true"
                android:focusable="true"
                android:paddingHorizontal="9dp"
                android:paddingVertical="4dp"
                android:text="+ إنشاء ألبوم ImgBB جديد"
                android:textColor="#7DD3FC"
                android:textSize="11sp"
                android:textStyle="bold" />
        </LinearLayout>

        <Spinner
            android:id="@+id/spImgbbAlbum"
            android:layout_width="match_parent"
            android:layout_height="42dp"
            android:background="@drawable/bg_input_dark_web"
            android:paddingHorizontal="10dp"
            android:popupBackground="#181920" />

        <LinearLayout
            android:id="@+id/rowImgbbQuickAlbumInput"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:visibility="gone">

            <EditText
                android:id="@+id/etImgbbNewAlbumName"
                android:layout_width="0dp"
                android:layout_height="38dp"
                android:layout_marginEnd="8dp"
                android:layout_weight="1"
                android:background="@drawable/bg_input_dark_web"
                android:hint="اسم الألبوم الجديد..."
                android:inputType="text"
                android:maxLength="100"
                android:paddingHorizontal="10dp"
                android:singleLine="true"
                android:textAlignment="viewStart"
                android:textColor="#FFFFFF"
                android:textColorHint="#71717A"
                android:textSize="12sp" />

            <androidx.appcompat.widget.AppCompatButton
                android:id="@+id/btnImgbbCreateAlbumSubmit"
                android:layout_width="wrap_content"
                android:layout_height="38dp"
                android:background="@drawable/bg_save_cta_pill"
                android:minWidth="0dp"
                android:paddingHorizontal="14dp"
                android:text="إنشاء"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="12sp"
                android:textStyle="bold" />
        </LinearLayout>

        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="14dp"
            android:layout_marginBottom="6dp"
            android:text="الحذف التلقائي"
            android:textAlignment="viewStart"
            android:textColor="#D4D4D8"
            android:textSize="12sp"
            android:textStyle="bold" />

        <Spinner
            android:id="@+id/spImgbbExpiration"
            android:layout_width="match_parent"
            android:layout_height="42dp"
            android:background="@drawable/bg_input_dark_web"
            android:paddingHorizontal="10dp"
            android:popupBackground="#181920" />
    </LinearLayout>

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:background="#27272A" />

    <!-- Footer Buttons -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="20dp"
        android:paddingVertical="14dp">

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnImgbbConfirmUpload"
            android:layout_width="0dp"
            android:layout_height="44dp"
            android:layout_marginEnd="10dp"
            android:layout_weight="1"
            android:background="@drawable/bg_save_cta_pill"
            android:drawablePadding="6dp"
            android:drawableStart="@drawable/ic_upload_sm"
            android:gravity="center"
            android:paddingHorizontal="14dp"
            android:text="بدء الرفع إلى ImgBB"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="12.5sp"
            android:textStyle="bold" />

        <androidx.appcompat.widget.AppCompatButton
            android:id="@+id/btnImgbbCancel"
            android:layout_width="wrap_content"
            android:layout_height="44dp"
            android:background="@drawable/bg_options_cta_zip"
            android:minWidth="0dp"
            android:paddingHorizontal="16dp"
            android:text="إلغاء"
            android:textAllCaps="false"
            android:textColor="#E4E4E7"
            android:textSize="12sp"
            android:textStyle="bold" />
    </LinearLayout>
</LinearLayout>
`,
  },
  // Web v3.2.0 Exact Browser & Gallery Visual Parity Drawables
  {
    id: 'ic-arrow-right-web',
    filename: 'ic_arrow_right_web.xml',
    repoPath: 'app/src/main/res/drawable/ic_arrow_right_web.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M5,12H19M12,5l7,7l-7,7"
        android:strokeColor="#F4F4F5"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="2.0" />
</vector>
`,
  },
  {
    id: 'ic-globe-sm',
    filename: 'ic_globe_sm.xml',
    repoPath: 'app/src/main/res/drawable/ic_globe_sm.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="18dp"
    android:height="18dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M12,2a10,10 0,1 0,0 20a10,10 0,1 0,0 -20zM2,12h20M12,2a15.3,15.3 0,0 1,4 10a15.3,15.3 0,0 1,-4 10a15.3,15.3 0,0 1,-4 -10a15.3,15.3 0,0 1,4 -10z"
        android:strokeColor="#38BDF8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="1.8" />
</vector>
`,
  },
  {
    id: 'ic-smartphone-web',
    filename: 'ic_smartphone_web.xml',
    repoPath: 'app/src/main/res/drawable/ic_smartphone_web.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="18dp"
    android:height="18dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M7,2h10a2,2 0,0 1,2 2v16a2,2 0,0 1,-2 2H7a2,2 0,0 1,-2 -2V4a2,2 0,0 1,2 -2zM12,18h0.01"
        android:strokeColor="#E4E4E7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="1.9" />
</vector>
`,
  },
  {
    id: 'ic-sparkles-cyan',
    filename: 'ic_sparkles_cyan.xml',
    repoPath: 'app/src/main/res/drawable/ic_sparkles_cyan.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="14dp"
    android:height="14dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M12,3l1.9,5.8L20,10.7l-5.8,1.9L12,18.4l-1.9,-5.8L4.3,10.7l5.8,-1.9zM19,3l0.6,1.9L21.5,5.5l-1.9,0.6L19,8l-0.6,-1.9L16.5,5.5l1.9,-0.6z"
        android:strokeColor="#38BDF8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="1.9" />
</vector>
`,
  },
  {
    id: 'ic-chevron-down-sm',
    filename: 'ic_chevron_down_sm.xml',
    repoPath: 'app/src/main/res/drawable/ic_chevron_down_sm.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="13dp"
    android:height="13dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#00000000"
        android:pathData="M6,9l6,6l6,-6"
        android:strokeColor="#CBD5E1"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:strokeWidth="2.1" />
</vector>
`,
  },
  {
    id: 'bg-url-go-btn',
    filename: 'bg_url_go_btn.xml',
    repoPath: 'app/src/main/res/drawable/bg_url_go_btn.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#2563EB" />
    <corners android:radius="999dp" />
</shape>
`,
  },
  {
    id: 'bg-download-square',
    filename: 'bg_download_square.xml',
    repoPath: 'app/src/main/res/drawable/bg_download_square.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <gradient
        android:angle="0"
        android:endColor="#2563EB"
        android:startColor="#0891B2" />
    <corners android:radius="11dp" />
</shape>
`,
  },
  {
    id: 'bg-browser-ai-pill',
    filename: 'bg_browser_ai_pill.xml',
    repoPath: 'app/src/main/res/drawable/bg_browser_ai_pill.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#1C1F2B" />
    <corners android:radius="12dp" />
    <stroke
        android:width="1dp"
        android:color="#334155" />
</shape>
`,
  },
  {
    id: 'bg-browser-ai-pill-active',
    filename: 'bg_browser_ai_pill_active.xml',
    repoPath: 'app/src/main/res/drawable/bg_browser_ai_pill_active.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#064E3B" />
    <corners android:radius="12dp" />
    <stroke
        android:width="1dp"
        android:color="#10B981" />
</shape>
`,
  },
  {
    id: 'bg-deep-scan-center-circle',
    filename: 'bg_deep_scan_center_circle.xml',
    repoPath: 'app/src/main/res/drawable/bg_deep_scan_center_circle.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#CC232630" />
    <stroke
        android:width="1dp"
        android:color="#475569" />
</shape>
`,
  },
];




