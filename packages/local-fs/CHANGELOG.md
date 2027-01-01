# `@flystorage/local-fs`

## 2.0.0

### Major Changes

- 3c0aa43: Update `file-type` from ^21.3.4 to ^22.4.0
- a4d435c: Publish ES modules only
  
  The CommonJS build is gone. `import` works as before, and so does `require()`, which loads ES modules in the Node.js versions that the package supports. Jest has a loader of its own: run it with `NODE_OPTIONS=--experimental-vm-modules`, and load the package with `import()`.
- d5bb929: Require Node.js 22.14 or later

### Patch Changes

- f9dcd46: Update `file-type` from ^21.0.0 to ^21.3.4
  
  Update `mime-types` from ^3.0.1 to ^3.0.2
- f8f7caa: Detect the mime-type from the contents of a file, and use the extension when the contents are not recognized
  
  The contents were never looked at, so a PNG named `image.gif` was reported as `image/gif`, and types that only `file-type` knows, such as `.lz`, could not be resolved. What changes for existing files:
  
  - Some types have another name: `.avi` is now `video/vnd.avi` instead of `video/x-msvideo`, `.m4a` is `audio/x-m4a` instead of `audio/mp4`, and `.ico` is `image/x-icon` instead of `image/vnd.microsoft.icon`.
  - `mimeType()` fails for a missing file when its type is detected from the contents. It used to answer based on the name alone.
- a4d435c: Use the path separators of the platform, which fixes paths on Windows
- Updated dependencies [b88f957]
- Updated dependencies [a4d435c]
- Updated dependencies [e18267d]
- Updated dependencies [d5bb929]
- Updated dependencies [a4d435c]
  - @flystorage/file-storage@2.0.0

## 1.1.0

## Added

- AbortSignal Support

## 1.0.0

### Major Changes

- First 1.0.0 release