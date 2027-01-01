import * as awsS3 from '@flystorage/aws-s3';
import * as azure from '@flystorage/azure-storage-blob';
import * as chaos from '@flystorage/chaos';
import * as fileStorage from '@flystorage/file-storage';
import * as googleCloud from '@flystorage/google-cloud-storage';
import * as inMemory from '@flystorage/in-memory';
import * as localFs from '@flystorage/local-fs';
import * as mountManager from '@flystorage/mount-manager';
import * as multerStorage from '@flystorage/multer-storage';
import * as streamMimeType from '@flystorage/stream-mime-type';
import check from './check.cjs';

await check({
    awsS3, azure, chaos, fileStorage, googleCloud, inMemory, localFs, mountManager, multerStorage, streamMimeType,
});
