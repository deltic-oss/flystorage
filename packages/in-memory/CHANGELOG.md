# `@flystorage/in-memory`

## 2.0.0

### Major Changes

- 3c0aa43: Update `file-type` from ^21.3.4 to ^22.4.0
- f9dcd46: Update `file-type` from ^20.5.0 to ^21.3.4
  
  Update `mime-types` from ^3.0.1 to ^3.0.2
- a4d435c: Publish ES modules only
  
  The CommonJS build is gone. `import` works as before, and so does `require()`, which loads ES modules in the Node.js versions that the package supports. Jest has a loader of its own: run it with `NODE_OPTIONS=--experimental-vm-modules`, and load the package with `import()`.
- 3c0aa43: Detect five file types as other mime types than before: `application/lzip` (was `application/x-lzip`), `application/x-ms-shortcut` (was `application/x.ms.shortcut`), `application/x-ft-apple.alias` (was `application/x.apple.alias`), `application/x-ft-fbx` (was `application/x.autodesk.fbx`) and `application/x-ft-draco` (was `application/vnd.google.draco`)
- d5bb929: Require Node.js 22.14 or later

### Patch Changes

- 42106a7: Include the size in the stat and listing of a file
- Updated dependencies [b88f957]
- Updated dependencies [a4d435c]
- Updated dependencies [e18267d]
- Updated dependencies [d5bb929]
- Updated dependencies [a4d435c]
  - @flystorage/file-storage@2.0.0

## 1.1.0

### Changes

- Use a Buffer for internal storage

## 1.0.0

### Major Changes

- First 1.0.0 release