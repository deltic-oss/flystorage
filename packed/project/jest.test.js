// Jest loads ES modules when Node.js runs it with --experimental-vm-modules. Its require() can only do
// that from Node.js 24 on, import() in every version.
test('the packages work in Jest', async () => {
    const {FileStorage} = await import('@flystorage/file-storage');
    const {InMemoryStorageAdapter} = await import('@flystorage/in-memory');
    const {LocalStorageAdapter} = await import('@flystorage/local-fs');

    for (const adapter of [new InMemoryStorageAdapter(), new LocalStorageAdapter(`${__dirname}/files`)]) {
        const storage = new FileStorage(adapter);
        await storage.write('jest/file.txt', 'contents');

        expect(await storage.list('jest').toArray()).toHaveLength(1);
    }
});
