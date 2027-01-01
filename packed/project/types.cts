import {FileStorage} from '@flystorage/file-storage';
import {InMemoryStorageAdapter} from '@flystorage/in-memory';

const contents: Promise<string> = new FileStorage(new InMemoryStorageAdapter()).readToString('file.txt');

export {contents};
