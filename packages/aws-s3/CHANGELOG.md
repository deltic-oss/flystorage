# `@flystorage/aws-s3`

## 2.0.0

### Major Changes

- a4d435c: Publish ES modules only
  
  The CommonJS build is gone. `import` works as before, and so does `require()`, which loads ES modules in the Node.js versions that the package supports. Jest has a loader of its own: run it with `NODE_OPTIONS=--experimental-vm-modules`, and load the package with `import()`.
- d5bb929: Require Node.js 22.14 or later

### Patch Changes

- f9dcd46: Update `@aws-sdk/client-s3` from ^3.883.0 to ^3.1004.0
  
  Update `@aws-sdk/lib-storage` from ^3.883.0 to ^3.1004.0
  
  Update `@aws-sdk/s3-request-presigner` from ^3.883.0 to ^3.1004.0
  
  Update `mime-types` from ^3.0.1 to ^3.0.2
- a4d435c: Fix deleting a directory with more than 1000 files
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

## 1.2.1

- Upgraded dependencies

## 1.2.0

## Changes

- Make tests run on Bun

## 1.1.1

## Changes

- Do not send a body when creating a directory to prevent hanging requests.

## 1.1.0

## Added

- AbortSignal Support

## 1.0.1

### Fixes

- Bug: fixed not being able to use write options

## 1.0.0

### Major Changes

- First 1.0.0 release