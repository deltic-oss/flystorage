import {sep} from 'node:path';
import {CorruptedPathDetected, PathNormalizerV1, PathTraversalDetected} from './path-normalizer.js';

describe('PathNormalizerV1', () => {
    const normalizer = new PathNormalizerV1();
    test.each([
        ['.', ''],
        ['/path/to/dir/.', 'path/to/dir'],
        ['/dirname/', 'dirname'],
        ['dirname/..', ''],
        ['dirname/../', ''],
        ['dirname./', 'dirname.'],
        ['dirname/./', 'dirname'],
        ['dirname/.', 'dirname'],
        ['./dir/../././', ''],
        ['/something/deep/../../dirname', 'dirname'],
        ['00004869/files/other/10-75..stl', '00004869/files/other/10-75..stl'],
        ['/dirname//subdir///subsubdir', 'dirname/subdir/subsubdir'],
        ['example/path/..txt', 'example/path/..txt'],
        ['/example/../path.txt', 'path.txt'],
    ])('normalizing "%s" to "%s"', (path, expected) => {
        expect(normalizer.normalizePath(path)).toEqual(expected);
    });

    test.each([
        ['something/../../../hehe'],
        ['/something/../../..'],
        ['..'],
    ])('detecting path traversal on "%s"', (path) => {
        expect(() => normalizer.normalizePath(path)).toThrow(PathTraversalDetected.forPath(path));
    });

    test.each([
        ['some\0/path.txt'],
        ['s\x09i.php'],
    ])('detecting funky whitespace on "%s"', (path) => {
        expect(() => normalizer.normalizePath(path)).toThrow(CorruptedPathDetected.unexpectedWhitespace(path));
    });

    const testOnWindows = sep === '\\' ? test : test.skip;
    const testOnPosix = sep === '/' ? test : test.skip;

    testOnWindows.each([
        ['path\\to\\dir', 'path/to/dir'],
        ['path\\to/dir', 'path/to/dir'],
        ['something\\deep\\..\\file.txt', 'something/file.txt'],
    ])('a backslash separates on Windows, normalizing "%s" to "%s"', (path, expected) => {
        expect(normalizer.normalizePath(path)).toEqual(expected);
    });

    testOnWindows.each([
        ['..\\file.txt'],
        ['something\\..\\..\\file.txt'],
        ['something/..\\../file.txt'],
    ])('detecting path traversal with a backslash on Windows on "%s"', (path) => {
        expect(() => normalizer.normalizePath(path)).toThrow(PathTraversalDetected);
    });

    testOnWindows('rejecting relative paths with a backslash on Windows', () => {
        expect(() => new PathNormalizerV1(true).normalizePath('something\\..\\file.txt')).toThrow(PathTraversalDetected);
    });

    testOnPosix('a backslash is part of a name on other platforms', () => {
        expect(normalizer.normalizePath('some\\file.txt')).toEqual('some\\file.txt');
    });
})