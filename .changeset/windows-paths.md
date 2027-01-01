---
"@flystorage/file-storage": patch
"@flystorage/local-fs": patch
---

Separate paths with a slash on Windows

Paths were separated by a backslash on Windows, which ended up in the keys of cloud storages and in the paths of a listing. A backslash in a path you pass is now read as a separator on Windows, also when checking for path traversal. Nothing changes on other platforms.
