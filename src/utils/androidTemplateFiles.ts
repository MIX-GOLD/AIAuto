import {
  AI_HANDOFF_PROMPT,
  ANDROID_APP_RELEASE_NAME,
  ANDROID_REPO_NAME,
  ANDROID_VERSION_CODE_BASE,
  ANDROID_VERSION_NAME,
  ANDROID_ZIP_FILENAME,
  GITHUB_WORKFLOW_PATH,
  GITHUB_WORKFLOW_YAML,
  GRADLE_AND_MANIFEST_FILES,
} from './android/gradleAndWorkflow';
import { ANDROID_APP_STORAGE_FILE } from './android/kotlinAppStorage';
import { ANDROID_TRAINING_STORE_FILE } from './android/kotlinTrainingStore';
import { ANDROID_TRAINING_ACTIVITY_FILE } from './android/kotlinTrainingActivity';
import { ANDROID_SMALL_ACTIVITY_FILES } from './android/kotlinSmallActivities';
import { ANDROID_FILES_ACTIVITY_FILE } from './android/kotlinFilesActivity';
import { ANDROID_GALLERY_ACTIVITY_FILE } from './android/kotlinGalleryActivity';
import { ANDROID_BROWSER_ACTIVITY_FILE } from './android/kotlinBrowserActivity';
import { ANDROID_KEYBOARD_SETUP_FILE } from './android/kotlinKeyboardSetup';
import { ANDROID_KEYBOARD_SERVICE_FILE } from './android/kotlinKeyboardService';
import { ANDROID_SMART_AND_VISION_FILES } from './android/kotlinSmartAndVision';
import { ANDROID_OPENROUTER_FILE } from './android/kotlinOpenRouter';
import { ANDROID_IMGBB_UPLOADER_FILE } from './android/kotlinImgbbUploader';
import { ANDROID_XML_RESOURCE_FILES } from './android/resXmlFiles';

export interface AndroidSourceFile {
  id: string;
  filename: string;
  repoPath: string;
  language: 'kotlin' | 'xml' | 'yaml' | 'properties';
  code: string;
}

export {
  AI_HANDOFF_PROMPT,
  ANDROID_APP_RELEASE_NAME,
  ANDROID_REPO_NAME,
  ANDROID_VERSION_CODE_BASE,
  ANDROID_VERSION_NAME,
  ANDROID_ZIP_FILENAME,
  GITHUB_WORKFLOW_PATH,
  GITHUB_WORKFLOW_YAML,
};

export const ANDROID_SOURCE_FILES: AndroidSourceFile[] = [
  ANDROID_APP_STORAGE_FILE,
  ANDROID_TRAINING_STORE_FILE,
  ANDROID_TRAINING_ACTIVITY_FILE,
  ...ANDROID_SMALL_ACTIVITY_FILES,
  ANDROID_FILES_ACTIVITY_FILE,
  ANDROID_GALLERY_ACTIVITY_FILE,
  ANDROID_BROWSER_ACTIVITY_FILE,
  ANDROID_KEYBOARD_SETUP_FILE,
  ANDROID_KEYBOARD_SERVICE_FILE,
  ...ANDROID_SMART_AND_VISION_FILES,
  ANDROID_OPENROUTER_FILE,
  ANDROID_IMGBB_UPLOADER_FILE,
  ...ANDROID_XML_RESOURCE_FILES,
  ...GRADLE_AND_MANIFEST_FILES,
];

export function getAndroidProjectZipEntries() {
  return ANDROID_SOURCE_FILES.map((file) => ({
    path: file.repoPath,
    content: file.code,
  }));
}
