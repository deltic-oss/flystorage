# `@flystorage/azure-storage-blob`

## 2.0.0

### Major Changes

- a4d435c: Publish ES modules only
  
  The CommonJS build is gone. `import` works as before, and so does `require()`, which loads ES modules in the Node.js versions that the package supports. Jest has a loader of its own: run it with `NODE_OPTIONS=--experimental-vm-modules`, and load the package with `import()`.
- d5bb929: Require Node.js 22.14 or later

### Patch Changes

- f9dcd46: Update `@azure/storage-blob` from ^12.28.0 to ^12.31.0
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

## Changes

- Support Bun runtime
- Updated dependencies
- 404 detection for reads

## 1.1.0

## Added

- AbortSignal Support

## 1.0.0

### Major Changes

- First 1.0.0 release