/** Uses every package, without a network connection. */
const assert = require('node:assert/strict');
const {mkdtempSync, rmSync} = require('node:fs');
const {createServer} = require('node:http');
const {tmpdir} = require('node:os');
const {join} = require('node:path');
const {Readable} = require('node:stream');
const {S3Client} = require('@aws-sdk/client-s3');
const {BlobServiceClient, StorageSharedKeyCredential} = require('@azure/storage-blob');
const {Storage} = require('@google-cloud/storage');
const multer = require('multer');

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

module.exports = async function check(packages) {
    const {FileStorage} = packages.fileStorage;
    const inMemory = () => new FileStorage(new packages.inMemory.InMemoryStorageAdapter());
    const directory = mkdtempSync(join(tmpdir(), 'flystorage-'));

    const checks = {
        'local-fs': () => checkStorage(new FileStorage(new packages.localFs.LocalStorageAdapter(directory))),
        'in-memory': () => checkStorage(inMemory()),
        'stream-mime-type': async () => {
            const [mimeType, stream] = await packages.streamMimeType.resolveMimeType('no-extension', Readable.from([png]));
            assert.equal(mimeType, 'image/png');
            assert.deepEqual(Buffer.concat(await stream.toArray()), png);
        },
        'chaos': async () => {
            const {AlwaysThrowError, ChaosStorageAdapterDecorator} = packages.chaos;
            const storage = new FileStorage(new ChaosStorageAdapterDecorator(
                new packages.inMemory.InMemoryStorageAdapter(),
                new AlwaysThrowError(() => new Error('chaos')),
            ));
            // Also checks that chaos uses the same copy of file-storage.
            await assert.rejects(storage.write('file.txt', 'contents'), packages.fileStorage.UnableToWriteFile);
        },
        'mount-manager': async () => {
            const [first, second] = [inMemory(), inMemory()];
            const manager = new packages.mountManager.MountManager({first, second});
            await manager.write('first://file.txt', 'contents');
            await manager.copyFile('first://file.txt', 'second://copy.txt');
            assert.equal(await second.readToString('copy.txt'), 'contents');
        },
        'multer-storage': async () => {
            const storage = inMemory();
            const engine = new packages.multerStorage.FlystorageMulterStorageEngine(storage, async (_action, _request, file) => file.originalname);
            const upload = multer({storage: engine}).single('file');
            const server = createServer((request, response) => upload(request, response, error => response.end(String(error ?? 'uploaded'))));
            await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));

            try {
                const body = new FormData();
                body.append('file', new Blob(['contents']), 'upload.txt');
                const response = await fetch(`http://127.0.0.1:${server.address().port}`, {method: 'POST', body});
                assert.equal(await response.text(), 'uploaded');
                assert.equal(await storage.readToString('upload.txt'), 'contents');
            } finally {
                server.closeAllConnections();
                server.close();
            }
        },
        'aws-s3': async () => {
            const client = new S3Client({region: 'eu-west-1', credentials: {accessKeyId: 'key', secretAccessKey: 'secret'}});
            const storage = new FileStorage(new packages.awsS3.AwsS3StorageAdapter(client, {bucket: 'bucket', prefix: 'prefix'}));
            const url = new URL(await storage.temporaryUrl('file.txt', {expiresAt: Date.now() + 60_000}));
            assert.match(url.href, /bucket.*\/prefix\/file\.txt/);
            assert.ok(url.searchParams.has('X-Amz-Signature'));
        },
        'azure-storage-blob': async () => {
            const credential = new StorageSharedKeyCredential('account', Buffer.from('key').toString('base64'));
            const container = new BlobServiceClient('https://account.blob.core.windows.net', credential).getContainerClient('container');
            const storage = new FileStorage(new packages.azure.AzureStorageBlobStorageAdapter(container));
            assert.match(await storage.publicUrl('file.txt'), /container\/file\.txt$/);
        },
        'google-cloud-storage': async () => {
            const bucket = new Storage({projectId: 'project'}).bucket('bucket');
            const storage = new FileStorage(new packages.googleCloud.GoogleCloudStorageAdapter(bucket));
            assert.match(await storage.publicUrl('file.txt'), /bucket\/file\.txt$/);
        },
    };

    try {
        for (const [name, run] of Object.entries(checks)) {
            await run();
            console.log(`  ${name} works`);
        }
    } finally {
        rmSync(directory, {recursive: true, force: true});
    }
};

async function checkStorage(storage) {
    await storage.write('some/deep/file.txt', 'contents');
    await storage.write('image.png', png);
    assert.equal(await storage.readToString('some/deep/file.txt'), 'contents');
    assert.equal(await storage.mimeType('image.png'), 'image/png');
    const listing = await storage.list('', {deep: true}).toArray();
    assert.deepEqual(listing.filter(item => item.isFile).map(item => item.path).sort(), ['image.png', 'some/deep/file.txt']);
    await storage.deleteFile('image.png');
    assert.equal(await storage.fileExists('image.png'), false);
}
