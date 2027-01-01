<img src="https://raw.githubusercontent.com/duna-oss/flystorage/main/flystorage.svg" width="50px" height="50px" />

# Flystorage
Flystorage is a file storage abstraction for NodeJS and TypeScript. It is an 80/20 solution
that is built around a set of goals:

- Provide a straight-forward API that is easy to use.
- Allow application code to be unaware WHERE files are stored.
- Pragmatically smooth over underlying storage differences.
- Expose an async/await based API, promises all the way.
- Abstract over file permissions using "visibility".
- Actually tested using real integrations, _mocks are not welcome_.
- Stand on the shoulders of giants, use official vendor packages when possible.

### What is Flystorage NOT:
Flystorage is meant to be used in cases for generic file storage use-cases. It's not an API for
any  specific filesystem. It's a generalised solution and will not implement feature only
specific to one particular storage implementation. There will be use-cases that are not catered
to, simply because they cannot be abstracted over in a reasonable manner.

## Capabilities

- Write files using string | buffer | readable/stream
- Read files as stream, string, or Uint8Array
- List the contents of a directory/prefix, (shallow and deep).
- Metadata, such as; mime-type, last modified timestamp, and file size.
- Expose or calculate checksums for files.
- Delete files without failing when they don't exist.
- Set permissions using abstracted visibility
- Delete directories (and any files it contains)
- Generate public URLs.
- Generate temporary (signed) URLs.
- Secure direct uploads from the browser.
- Moving files
- Copying files


## Adapters
- [Local Filesystem](https://www.npmjs.com/package/@flystorage/local-fs)
- [AWS S3 (using the V3 SDK)](https://www.npmjs.com/package/@flystorage/aws-s3)
- [Azure Blob Storage](https://www.npmjs.com/package/@flystorage/azure-storage-blob)
- [Test implementation (in-memory)](https://www.npmjs.com/package/@flystorage/in-memory)
- [Google Cloud Storage](https://www.npmjs.com/package/@flystorage/google-cloud-storage)
- [Chaos adapter decorator](https://www.npmjs.com/package/@flystorage/chaos)

## Usage
Install the main package and any adapters you might need:

```bash
npm i -S @flystorage/file-storage

# for using AWS S3
npm i -S @flystorage/aws-s3

# for using the local filesystem
npm i -S @flystorage/local-fs
```

The packages need Node.js 22.14 or later. They are published as ES modules only, which
`require()` can load too. Jest has a loader of its own: run it with
`NODE_OPTIONS=--experimental-vm-modules`, and load the packages with `import()`.

## Local Usage
```typescript
import {resolve} from 'node:path';
import {createReadStream} from 'node:fs';
import {FileStorage, Visibility} from '@flystorage/file-storage';
import {LocalStorageAdapter} from '@flystorage/local-fs';

/**
 * SETUP
 **/

const rootDirectory = resolve(process.cwd(), 'my-files');
const storage = new FileStorage(new LocalStorageAdapter(rootDirectory));

/**
 * USAGE
 **/

// Write using a string
await storage.write('write-from-a-string.txt', 'file contents');

// Write using a stream
const stream = createReadStream(resolve(process.cwd(), 'test-files/picture.png'));
await storage.write('picture.png', stream);

// Write with visibility (permissions).
await storage.write('public.txt', 'debug', {
    visibility: Visibility.PUBLIC, // mode: 0o644
});
await storage.write('private.txt', 'debug', {
    visibility: Visibility.PRIVATE, // mode: 0o600
});

// List directory contents
const contentsAsAsyncGenerator = storage.list('', {deep: true});

for await (const item of contentsAsAsyncGenerator) {
    console.log(item.path);

    if (item.isFile) {
        // do something with the file
    } else if (item.isDirectory) {
        // do something with the directory
    }
}

// Delete a file
await storage.deleteFile('some-file.txt');

// Delete a directory (with all contents)
await storage.deleteDirectory('some-directory');
```

## Depend on an interface
In your own code, ask for what it needs instead of for the `FileStorage` class:

| Interface | Methods |
|---|---|
| `FileStorageReader` | `read`, `readToString`, `readToUint8Array`, `readToBuffer`, `stat`, `statFile`, `list`, `fileExists`, `directoryExists`, `visibility`, `publicUrl`, `temporaryUrl`, `checksum`, `mimeType`, `lastModified`, `fileSize` |
| `FileStorageWriter` | `write`, `deleteFile`, `createDirectory`, `deleteDirectory`, `moveFile`, `copyFile`, `changeVisibility`, `prepareUpload` |
| `FileStorageReadWriter` | All of the above |

```typescript
import type {FileStorageReader} from '@flystorage/file-storage';

async function readInvoice(storage: FileStorageReader, id: string): Promise<Buffer> {
    return storage.readToBuffer(`invoices/${id}.pdf`);
}
```

`FileStorage` implements all three, and so does `MountManager` from `@flystorage/mount-manager`.

## Handle a missing file
Every error says whether the operation failed because the file does not exist. That way you can tell it
apart from, for example, a network problem, without checking if the file exists first:

```typescript
import {wasFileNotFound} from '@flystorage/file-storage';

try {
    return await storage.readToString('settings.json');
} catch (error) {
    if (wasFileNotFound(error)) {
        return defaultSettings;
    }

    throw error;
}
```

The original error is the `cause`. Deleting a file that does not exist is not an error. Some services hide
that a file is missing when you have no permission to list files, S3 for example, and then it is not recognized.

## Author
Flystorage is built by the maintainer of [Flysystem](https://flysystem.thephpleague.com), a
filesystem abstraction for PHP. This brings along over
a decade of filesystem abstraction experience.
