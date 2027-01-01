const check = require('./check.cjs');

check({
    awsS3: require('@flystorage/aws-s3'),
    azure: require('@flystorage/azure-storage-blob'),
    chaos: require('@flystorage/chaos'),
    fileStorage: require('@flystorage/file-storage'),
    googleCloud: require('@flystorage/google-cloud-storage'),
    inMemory: require('@flystorage/in-memory'),
    localFs: require('@flystorage/local-fs'),
    mountManager: require('@flystorage/mount-manager'),
    multerStorage: require('@flystorage/multer-storage'),
    streamMimeType: require('@flystorage/stream-mime-type'),
});
