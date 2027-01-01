# `@flystorage/google-cloud-storage`

## 2.0.0

### Major Changes

- 2471b04: Update `@google-cloud/storage` from ^7.19.0 to ^9.1.0
- a4d435c: Publish ES modules only
  
  The CommonJS build is gone. `import` works as before, and so does `require()`, which loads ES modules in the Node.js versions that the package supports. Jest has a loader of its own: run it with `NODE_OPTIONS=--experimental-vm-modules`, and load the package with `import()`.
- 2471b04: Require `@google-cloud/storage` 9: pass a `Bucket` from that version, and expect a `GaxiosError` instead of an `ApiError` as the cause of an error
- d5bb929: Require Node.js 22.14 or later

### Patch Changes

- f9dcd46: Update `@google-cloud/storage` from ^7.17.0 to ^7.19.0
- cdad718: Include the size in the stat and listing of a file, so that `fileSize()` no longer fails
- Updated dependencies [3c0aa43]
- Updated dependencies [f9dcd46]
- Updated dependencies [b88f957]
- Updated dependencies [a4d435c]
- Updated dependencies [e18267d]
- Updated dependencies [3c0aa43]
- Updated dependencies [d5bb929]
- Updated dependencies [a4d435c]
  - @flystorage/stream-mime-type@2.0.0
  - @flystorage/file-storage@2.0.0

## 1.2.0

### Changes

- Upgraded dependencies
- Remove not-used import

## 1.1.0

### Changes

- Improved stream errors
- Added way to detect reads failed due to missing files

## 1.0.0

### Major Changes

- First 1.0.0 release