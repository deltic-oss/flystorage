---
"@flystorage/aws-s3": major
"@flystorage/azure-storage-blob": major
"@flystorage/chaos": major
"@flystorage/file-storage": major
"@flystorage/google-cloud-storage": major
"@flystorage/in-memory": major
"@flystorage/local-fs": major
"@flystorage/multer-storage": major
"@flystorage/stream-mime-type": major
---

Publish ES modules only

The CommonJS build is gone. `import` works as before. From CommonJS, `require()` can load the package on Node.js 22.12 and later; on older versions, use `await import()`.
