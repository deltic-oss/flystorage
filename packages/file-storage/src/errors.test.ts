import {
    ChecksumIsNotAvailable,
    FileWasNotFound,
    isFileWasNotFound,
    UnableToGetStat,
    UnableToReadFile,
    wasFileNotFound,
} from './errors.js';

describe('wasFileNotFound', () => {
    const notFound = FileWasNotFound.atLocation('file.txt', {});

    test.each([
        ['the error itself', notFound],
        ['an error caused by it', UnableToGetStat.because('reason', {cause: notFound})],
        ['a read error caused by it', UnableToReadFile.because('reason', {cause: notFound})],
        ['a read error for a missing file', UnableToReadFile.becauseFileWasNotFound(notFound)],
        ['an error that is wrapped twice', UnableToGetStat.because('reason', {cause: UnableToGetStat.because('reason', {cause: notFound})})],
        ['an error from another copy of the package', {code: 'flystorage.file_was_not_found'}],
    ])('recognizes %s', (_name, error) => {
        expect(wasFileNotFound(error)).toEqual(true);
    });

    test.each([
        ['an error without a cause', UnableToGetStat.because('reason', {})],
        ['an error with another cause', UnableToReadFile.because('reason', {cause: new Error('timeout')})],
        ['another Flystorage error', ChecksumIsNotAvailable.checksumNotSupported('md5')],
        ['a plain error', new Error('file was not found')],
        ['null', null],
        ['undefined', undefined],
        ['a string', 'flystorage.file_was_not_found'],
    ])('does not recognize %s', (_name, error) => {
        expect(wasFileNotFound(error)).toEqual(false);
        expect(isFileWasNotFound(error)).toEqual(false);
    });
});
