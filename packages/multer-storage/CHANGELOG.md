# `@flystorage/multer-storage`

## 2.0.0

### Major Changes

- a4d435c: Publish ES modules only
  
  The CommonJS build is gone. `import` works as before, and so does `require()`, which loads ES modules in the Node.js versions that the package supports. Jest has a loader of its own: run it with `NODE_OPTIONS=--experimental-vm-modules`, and load the package with `import()`.
- d5bb929: Require Node.js 22.14 or later

### Minor Changes

- e18267d: Accept any implementation of the `@flystorage/file-storage` interfaces instead of only the `FileStorage` class

### Patch Changes

- f9dcd46: Update `multer` from ^2.0.2 to ^2.5.0
- Updated dependencies [b88f957]
- Updated dependencies [a4d435c]
- Updated dependencies [e18267d]
- Updated dependencies [d5bb929]
- Updated dependencies [a4d435c]
  - @flystorage/file-storage@2.0.0

## 1.2.0

### Changes

- Force security upgrades

## 1.1.0

### Changes

- Unblock security fixes

## 1.0.0

### Major Changes

- First 1.0.0 release