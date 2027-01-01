# `@flystorage/file-storage`

## 2.0.0

### Major Changes

- b88f957: Make `DirectoryListing` an interface. The class is now called `LazyDirectoryListing`, for code that creates a listing or uses `instanceof`
- a4d435c: Publish ES modules only
  
  The CommonJS build is gone. `import` works as before, and so does `require()`, which loads ES modules in the Node.js versions that the package supports. Jest has a loader of its own: run it with `NODE_OPTIONS=--experimental-vm-modules`, and load the package with `import()`.
- d5bb929: Require Node.js 22.14 or later

### Minor Changes

- e18267d: Add the interfaces `FileStorageReader`, `FileStorageWriter` and `FileStorageReadWriter`, which `FileStorage` implements
- a4d435c: Add the `rejectRelativePathsWithinRoot` option, which rejects any path that contains `../`, also when it stays within the root

## 1.2.2

### Fixes

- Fixed typo in timeout options name

## 1.2.1

### Fixes

- Prevent unprefixed root paths to become '/' for directory listings.

## 1.2.0

### Added

- Ability to ignore visibility using configuration
- Support Bun runtime

## 1.1.0

### Added

- AbortSignal Support
- Normalised over stream errors for reads
- Introduce way to detect failed reads because of missing files.

## 1.0.1

### Fixes

- Corrected error message for `UnableToGetChecksum` error.

## 1.0.0

### Major Changes

- First 1.0.0 release