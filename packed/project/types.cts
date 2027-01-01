import {FileStorage, type FileStorageReader} from '@flystorage/file-storage';
import {InMemoryStorageAdapter} from '@flystorage/in-memory';

const reader: FileStorageReader = new FileStorage(new InMemoryStorageAdapter());
const contents: Promise<string> = reader.readToString('file.txt');

export {contents};
