---
"@flystorage/azure-storage-blob": minor
"@flystorage/google-cloud-storage": minor
---

Support `responseHeaders` in temporary URLs

Azure uses `Cache-Control`, `Content-Disposition`, `Content-Encoding`, `Content-Language` and `Content-Type`. Google Cloud Storage uses `Content-Disposition`, and uses `Content-Type` only for a file that was stored without one. It has no way to change the others.
