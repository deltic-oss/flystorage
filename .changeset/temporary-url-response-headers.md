---
"@flystorage/azure-storage-blob": minor
"@flystorage/google-cloud-storage": minor
---

Support `responseHeaders` in temporary URLs

Azure uses `Cache-Control`, `Content-Disposition`, `Content-Encoding`, `Content-Language` and `Content-Type`. Google Cloud Storage uses `Content-Disposition` and `Content-Type`, and has no way to change the others.
