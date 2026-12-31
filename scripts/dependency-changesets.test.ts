import {changesBetween, changesetFor, Manifest} from './dependency-changesets.js';

const manifest = (dependencies: Record<string, string>, peerDependencies: Record<string, string> = {}): Manifest => ({
    name: '@flystorage/example',
    version: '1.0.0',
    dependencies,
    peerDependencies,
});
const bumps = (published: Manifest, current: Manifest) => changesBetween(published, current).map(change => change.bump);

describe('dependency changesets', () => {
    test.each([
        ['a raised patch version', '^21.3.1', '^21.3.4', ['patch']],
        ['a raised minor version', '^3.883.0', '^3.1004.0', ['patch']],
        ['a new major version', '^21.3.4', '^22.0.0', ['major']],
        ['a new minor version before 1.0.0', '^0.22.1', '^0.23.0', ['major']],
        ['a new patch version before 1.0.0', '^0.22.1', '^0.22.4', ['patch']],
        ['an unchanged version', '^3.0.2', '^3.0.2', []],
        ['a workspace package', '^1.1.0', 'workspace:^', []],
    ])('%s of a dependency', (_, before, after, expected) => {
        expect(bumps(manifest({dep: before}), manifest({dep: after}))).toEqual(expected);
    });

    test.each([
        ['allowing another major version', '^3.0.0', '^3.0.0 || ^4.0.0', ['patch']],
        ['dropping a major version', '^3.0.0 || ^4.0.0', '^4.0.0', ['major']],
        ['raising the minimum version', '^3.0.0', '^3.5.0', ['major']],
    ])('%s of a peer dependency', (_, before, after, expected) => {
        expect(bumps(manifest({}, {dep: before}), manifest({}, {dep: after}))).toEqual(expected);
    });

    test('added dependencies are a patch, removed ones need no release, new peer dependencies are breaking', () => {
        expect(bumps(manifest({}), manifest({dep: '^1.0.0'}))).toEqual(['patch']);
        expect(bumps(manifest({dep: '^1.0.0'}), manifest({}))).toEqual([]);
        expect(bumps(manifest({}), manifest({}, {dep: '^1.0.0'}))).toEqual(['major']);
    });

    test('a changeset takes the largest bump and lists every change', () => {
        const changes = changesBetween(manifest({a: '^1.0.0', b: '^1.0.0'}), manifest({a: '^1.1.0', b: '^2.0.0'}));

        expect(changesetFor('@flystorage/example', changes)).toEqual(
            '---\n"@flystorage/example": major\n---\n\nUpdate `a` from ^1.0.0 to ^1.1.0\n\nUpdate `b` from ^1.0.0 to ^2.0.0\n',
        );
    });
});
