---
"@flystorage/file-storage": patch
---

Throw an `UnableToPrepareUploadRequest` error when preparing an upload fails, instead of an `UnableToGetTemporaryUrl` error or the original error
