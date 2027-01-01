---
"@flystorage/local-fs": patch
---

Detect the mime-type from the contents of a file, and use the extension when the contents are not recognized

The contents were never looked at, so a PNG named `image.gif` was reported as `image/gif`, and types that only `file-type` knows, such as `.lz`, could not be resolved. What changes for existing files:

- Some types have another name: `.avi` is now `video/vnd.avi` instead of `video/x-msvideo`, `.m4a` is `audio/x-m4a` instead of `audio/mp4`, and `.ico` is `image/x-icon` instead of `image/vnd.microsoft.icon`.
- `mimeType()` fails for a missing file when its type is detected from the contents. It used to answer based on the name alone.
