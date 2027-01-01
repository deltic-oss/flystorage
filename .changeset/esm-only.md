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

The CommonJS build is gone. `import` works as before, and so does `require()`, which loads ES modules in the Node.js versions that the package supports. Jest has a loader of its own: run it with `NODE_OPTIONS=--experimental-vm-modules`, and load the package with `import()`.
