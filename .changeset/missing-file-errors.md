---
"@flystorage/file-storage": minor
"@flystorage/aws-s3": minor
"@flystorage/azure-storage-blob": minor
"@flystorage/google-cloud-storage": minor
"@flystorage/in-memory": minor
"@flystorage/local-fs": minor
"@flystorage/mount-manager": minor
---

Tell a missing file apart from other errors, for every operation

Every error now has `wasFileNotFound`, and `wasFileNotFound(error)` checks any error you catch. Before, only errors for reading had it, and it was always `false` with `MountManager` and the in-memory storage.

A bucket in S3 or a container in Azure that does not exist no longer counts as a missing file when you read from it.
