import { createHash } from "node:crypto";
import { getAndroidProjectZipEntries } from "../src/utils/androidTemplateFiles";

const targetRepository = "MIX-GOLD/ofoq-smart-apk";
const targetBranch = "main";
const manifestPath = ".ofoqsmart-sync-manifest.json";
const apiBase = "https://api.github.com";
const token = process.env.OFOQSMART_REPO_TOKEN;

if (!token) {
  throw new Error("Missing required GitHub secret: OFOQSMART_REPO_TOKEN");
}

async function githubApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(apiBase + path, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: "Bearer " + token,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });

  const responseText = await response.text();
  let payload: any = {};
  try {
    payload = responseText ? JSON.parse(responseText) : {};
  } catch {
    payload = { message: responseText };
  }

  if (!response.ok) {
    throw new Error(
      "GitHub API " + response.status + " " + response.statusText + ": " +
      (payload.message ?? responseText ?? "Unknown error"),
    );
  }

  return payload as T;
}

function gitBlobSha(content: string): string {
  const bytes = Buffer.from(content, "utf8");
  const header = Buffer.from("blob " + bytes.length + "\0", "utf8");
  return createHash("sha1").update(header).update(bytes).digest("hex");
}

type GitTreeEntry = {
  path: string;
  mode: string;
  type: string;
  sha: string;
};

type GitTree = {
  sha: string;
  truncated: boolean;
  tree: GitTreeEntry[];
};

type GitRef = {
  object: { sha: string };
};

type GitCommit = {
  tree: { sha: string };
};

type GitBlob = {
  content: string;
  encoding: string;
};

const exportedEntries = getAndroidProjectZipEntries();
if (exportedEntries.length === 0) {
  throw new Error("The Android project exporter returned no files.");
}

const desired = new Map<string, string>();
for (const entry of exportedEntries) {
  const normalizedPath = entry.path.replace(/\\/g, "/");
  if (
    !normalizedPath ||
    normalizedPath.startsWith("/") ||
    normalizedPath.split("/").some((part) => part === "..")
  ) {
    throw new Error("Unsafe generated path: " + entry.path);
  }
  if (desired.has(normalizedPath)) {
    throw new Error("Duplicate generated path: " + normalizedPath);
  }
  if (typeof entry.content !== "string" || entry.content.length === 0) {
    throw new Error("Generated file is empty or invalid: " + normalizedPath);
  }
  desired.set(normalizedPath, entry.content);
}


const ref = await githubApi<GitRef>(
  "/repos/" + targetRepository + "/git/ref/heads/" + targetBranch,
);
const parentSha = ref.object.sha;

const parentCommit = await githubApi<GitCommit>(
  "/repos/" + targetRepository + "/git/commits/" + parentSha,
);
const baseTreeSha = parentCommit.tree.sha;

const currentTree = await githubApi<GitTree>(
  "/repos/" + targetRepository + "/git/trees/" + baseTreeSha + "?recursive=1",
);
if (currentTree.truncated) {
  throw new Error("Target repository tree was truncated; refusing an unsafe sync.");
}

const existingByPath = new Map(
  currentTree.tree
    .filter((entry) => entry.type === "blob")
    .map((entry) => [entry.path, entry]),
);

let previouslyManaged: string[] = [];
const previousManifestEntry = existingByPath.get(manifestPath);
if (previousManifestEntry) {
  const manifestBlob = await githubApi<GitBlob>(
    "/repos/" + targetRepository + "/git/blobs/" + previousManifestEntry.sha,
  );
  if (manifestBlob.encoding !== "base64") {
    throw new Error("Unexpected encoding for the previous sync manifest.");
  }
  const previousManifestText = Buffer.from(
    manifestBlob.content.replace(/\s/g, ""),
    "base64",
  ).toString("utf8");
  const parsed = JSON.parse(previousManifestText);
  if (parsed.version === 1 && Array.isArray(parsed.files)) {
    previouslyManaged = parsed.files.filter(
      (value: unknown): value is string =>
        typeof value === "string" &&
        value.length > 0 &&
        !value.startsWith("/") &&
        !value.split("/").includes(".."),
    );
  }
}

const sourceSha = process.env.GITHUB_SHA ?? "manual";
const releaseStatePath = ".ofoqsmart-release-version.json";
const appGradlePath = "app/build.gradle.kts";
const workflowPath = ".github/workflows/build-apk.yml";

const stateEntry = existingByPath.get(releaseStatePath);
let previousReleaseState: { sourceSha?: string; versionName?: string } | null = null;
if (stateEntry) {
  const stateBlob = await githubApi<GitBlob>(
    "/repos/" + targetRepository + "/git/blobs/" + stateEntry.sha,
  );
  if (stateBlob.encoding !== "base64") {
    throw new Error("Unexpected encoding for the previous OfoqSmart release state.");
  }
  const stateText = Buffer.from(
    stateBlob.content.replace(/\s/g, ""),
    "base64",
  ).toString("utf8");
  previousReleaseState = JSON.parse(stateText);
}

let releaseVersion = previousReleaseState?.sourceSha === sourceSha
  ? previousReleaseState.versionName
  : undefined;

if (!releaseVersion) {
  const appGradleEntry = existingByPath.get(appGradlePath);
  let currentVersionName: string | undefined;

  if (appGradleEntry) {
    const appGradleBlob = await githubApi<GitBlob>(
      "/repos/" + targetRepository + "/git/blobs/" + appGradleEntry.sha,
    );
    if (appGradleBlob.encoding !== "base64") {
      throw new Error("Unexpected encoding for the current Android Gradle file.");
    }
    const currentGradleText = Buffer.from(
      appGradleBlob.content.replace(/\s/g, ""),
      "base64",
    ).toString("utf8");
    currentVersionName = currentGradleText.match(
      /versionName\s*=\s*"([0-9]+\.[0-9]+(?:\.[0-9]+)?)"/,
    )?.[1];
  }

  const baseGradleText = desired.get(appGradlePath);
  if (!baseGradleText) {
    throw new Error("Generated Android project is missing app/build.gradle.kts.");
  }
  const baseVersionName = baseGradleText.match(
    /versionName\s*=\s*"([0-9]+\.[0-9]+(?:\.[0-9]+)?)"/,
  )?.[1];

  if (currentVersionName) {
    const versionParts = currentVersionName.split(".").map(Number);
    if (
      (versionParts.length !== 2 && versionParts.length !== 3) ||
      versionParts.some((part) => !Number.isInteger(part) || part < 0)
    ) {
      throw new Error("Current OfoqSmart versionName is not a valid two- or three-part numeric version.");
    }

    if (versionParts.length === 3 && versionParts[1] === 0) {
      // Migrate legacy 3.0.N releases to the requested 3.N+1 sequence.
      releaseVersion = versionParts[0] + "." + (versionParts[2] + 1);
    } else {
      // A failed APK build does not consume a public release version.
      // Reuse the current versionName until its GitHub Release exists.
      let currentVersionPublished = false;
      try {
        await githubApi(
          "/repos/" + targetRepository + "/releases/tags/v" + currentVersionName,
        );
        currentVersionPublished = true;
      } catch (error) {
        if (!(error instanceof Error) || !error.message.startsWith("GitHub API 404")) {
          throw error;
        }
      }

      if (currentVersionPublished) {
        // Only increment after the current version has actually been published.
        releaseVersion = versionParts[0] + "." + (versionParts[1] + 1);
      } else {
        console.log(
          "No published Release v" + currentVersionName +
          " exists; retrying the same versionName after the failed build.",
        );
        releaseVersion = currentVersionName;
      }
    }
  } else if (baseVersionName) {
    releaseVersion = baseVersionName;
  } else {
    throw new Error("Could not determine the current or base OfoqSmart versionName.");
  }
}

const appGradleTemplate = desired.get(appGradlePath);
if (!appGradleTemplate) {
  throw new Error("Generated Android project is missing app/build.gradle.kts.");
}
const updatedAppGradle = appGradleTemplate.replace(
  /versionName\s*=\s*"[^"]+"/,
  'versionName = "' + releaseVersion + '"',
);
if (updatedAppGradle === appGradleTemplate && !appGradleTemplate.includes('versionName = "' + releaseVersion + '"')) {
  throw new Error("Could not assign the automatic OfoqSmart versionName.");
}
desired.set(appGradlePath, updatedAppGradle);

const workflowTemplate = desired.get(workflowPath);
if (!workflowTemplate) {
  throw new Error("Generated Android project is missing .github/workflows/build-apk.yml.");
}
let updatedWorkflow = workflowTemplate.replace(
  /^run-name:.*$/m,
  "run-name: Build OfoqSmart v" + releaseVersion,
);
if (!updatedWorkflow.includes("run-name: Build OfoqSmart v" + releaseVersion) ||
    !updatedWorkflow.includes("gh release create") ||
    !updatedWorkflow.includes("OFOQ_RELEASE_TAG")) {
  throw new Error("Could not configure the automatic version and direct APK release workflow.");
}
desired.set(workflowPath, updatedWorkflow);

desired.set(
  releaseStatePath,
  JSON.stringify({ version: 1, sourceSha, versionName: releaseVersion }, null, 2) + "\n",
);

const desiredPaths = [...desired.keys()].sort();
const manifestContent = JSON.stringify(
  { version: 1, files: desiredPaths },
  null,
  2,
) + "\n";

const treeChanges: Array<Record<string, unknown>> = [];
let changedFiles = 0;
let unchangedFiles = 0;

for (const [path, content] of desired) {
  const expectedSha = gitBlobSha(content);
  const existing = existingByPath.get(path);
  if (existing?.sha === expectedSha) {
    unchangedFiles += 1;
    continue;
  }

  treeChanges.push({
    path,
    mode: "100644",
    type: "blob",
    content,
  });
  changedFiles += 1;
}

for (const oldPath of previouslyManaged) {
  if (!desired.has(oldPath) && existingByPath.has(oldPath)) {
    treeChanges.push({
      path: oldPath,
      mode: "100644",
      type: "blob",
      sha: null,
    });
  }
}

const expectedManifestSha = gitBlobSha(manifestContent);
if (existingByPath.get(manifestPath)?.sha !== expectedManifestSha) {
  treeChanges.push({
    path: manifestPath,
    mode: "100644",
    type: "blob",
    content: manifestContent,
  });
}

if (treeChanges.length === 0) {
  console.log(
    "OfoqSmart is already up to date. " + unchangedFiles + " generated files checked.",
  );
  process.exit(0);
}

const newTree = await githubApi<{ sha: string }>(
  "/repos/" + targetRepository + "/git/trees",
  {
    method: "POST",
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: treeChanges,
    }),
  },
);

const sourceShortSha = sourceSha.slice(0, 7);
const newCommit = await githubApi<{ sha: string }>(
  "/repos/" + targetRepository + "/git/commits",
  {
    method: "POST",
    body: JSON.stringify({
      message: "sync(android): release OfoqSmart v" + releaseVersion + " from AIAuto " + sourceShortSha,
      tree: newTree.sha,
      parents: [parentSha],
    }),
  },
);

await githubApi(
  "/repos/" + targetRepository + "/git/refs/heads/" + targetBranch,
  {
    method: "PATCH",
    body: JSON.stringify({
      sha: newCommit.sha,
      force: false,
    }),
  },
);

console.log(
  JSON.stringify(
    {
      status: "synced",
      targetRepository,
      targetBranch,
      generatedFiles: desired.size,
      changedFiles,
      unchangedFiles,
      removedFiles: treeChanges.filter((entry) => entry.sha === null).length,
      commit: newCommit.sha,
      next: "The target repository push should trigger its Build OfoqSmart APK workflow.",
    },
    null,
    2,
  ),
);
