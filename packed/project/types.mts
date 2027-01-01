import {AwsS3StorageAdapter} from '@flystorage/aws-s3';
import {AzureStorageBlobStorageAdapter} from '@flystorage/azure-storage-blob';
import {AlwaysThrowError, ChaosStorageAdapterDecorator} from '@flystorage/chaos';
import {
    type DirectoryListing,
    FileStorage,
    type FileStorageReader,
    type FileStorageReadWriter,
    type FileStorageWriter,
    type StorageAdapter,
} from '@flystorage/file-storage';
import {GoogleCloudStorageAdapter} from '@flystorage/google-cloud-storage';
import {InMemoryStorageAdapter} from '@flystorage/in-memory';
import {LocalStorageAdapter} from '@flystorage/local-fs';
import {MountManager} from '@flystorage/mount-manager';
import {FlystorageMulterStorageEngine} from '@flystorage/multer-storage';
import {resolveMimeType} from '@flystorage/stream-mime-type';
import {S3Client} from '@aws-sdk/client-s3';
import {BlobServiceClient} from '@azure/storage-blob';
import {Storage} from '@google-cloud/storage';
import multer from 'multer';
import {Readable} from 'node:stream';

const adapters: StorageAdapter[] = [
    new AwsS3StorageAdapter(new S3Client(), {bucket: 'bucket'}),
    new AzureStorageBlobStorageAdapter(new BlobServiceClient('https://example.com').getContainerClient('container')),
    new GoogleCloudStorageAdapter(new Storage().bucket('bucket')),
    new ChaosStorageAdapterDecorator(new InMemoryStorageAdapter(), new AlwaysThrowError(() => new Error())),
    new LocalStorageAdapter('directory'),
];
const storage: FileStorageReadWriter = new FileStorage(adapters[0]!);
const mounts: FileStorageReadWriter = new MountManager({storage});
const reader: FileStorageReader = mounts;
const writer: FileStorageWriter = mounts;
const listing: DirectoryListing = reader.list('storage://').filter(entry => entry.isFile);
const contents: Promise<string> = reader.readToString('storage://file.txt');
const mimeType: Promise<[string | undefined, Readable]> = resolveMimeType('file.txt', Readable.from([]));

multer({storage: new FlystorageMulterStorageEngine(writer, async (_action, _request, file) => file.originalname)});

// @ts-expect-error fails when the types of the packages are missing, since anything goes with those
new FileStorage('not an adapter');

export {contents, listing, mimeType};
