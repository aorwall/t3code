import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils.js";

// Fork: upstream keeps this private and reaches it through the cache-key
// helpers below. The fork's browser-frame revision needs the bare hash, so the
// export stays. See apps/web/src/fork/browserPreviewRevision.ts.
export function fileContentRevision(contents: string): string {
  return `${contents.length}:${bytesToHex(sha256(utf8ToBytes(contents)))}`;
}

export function projectFileCacheKey(cwd: string, relativePath: string, contents: string): string {
  return `${cwd}:${relativePath}:${fileContentRevision(contents)}`;
}
