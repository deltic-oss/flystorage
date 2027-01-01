import {AwsS3StorageAdapter} from '@flystorage/aws-s3';
import {AzureStorageBlobStorageAdapter} from '@flystorage/azure-storage-blob';
import {FileStorage, type FileStorageReader, type StorageAdapter} from '@flystorage/file-storage';
import {GoogleCloudStorageAdapter, type VisibilityHandlingForGoogleCloudStorage} from '@flystorage/google-cloud-storage';
import {InMemoryStorageAdapter} from '@flystorage/in-memory';
import {S3Client} from '@aws-sdk/client-s3';
import {BlobServiceClient} from '@azure/storage-blob';
import {type File, Storage} from '@google-cloud/storage';

// The clients have other type declarations here than in types.mts.
const visibility: VisibilityHandlingForGoogleCloudStorage = {
    changeVisibility: async (_file: File) => {},
    determineVisibility: async (file: File) => file.name,
    visibilityToPredefinedAcl: () => undefined,
};
const adapters: StorageAdapter[] = [
    new AwsS3StorageAdapter(new S3Client(), {bucket: 'bucket'}),
    new AzureStorageBlobStorageAdapter(new BlobServiceClient('https://example.com').getContainerClient('container')),
    new GoogleCloudStorageAdapter(new Storage().bucket('bucket'), {}, visibility),
];

// @ts-expect-error fails when the types of the clients are missing, since anything goes with those
new AzureStorageBlobStorageAdapter('not a client');
// @ts-expect-error
new GoogleCloudStorageAdapter('not a bucket');

const reader: FileStorageReader = new FileStorage(new InMemoryStorageAdapter());
const contents: Promise<string> = reader.readToString('file.txt');

export {adapters, contents};
