import {defineConfig} from 'tsdown';

export default defineConfig({
    // dynamic-import is plain JavaScript that is published as it is.
    workspace: {
        include: ['packages/*'],
        exclude: ['packages/dynamic-import'],
    },
    entry: 'src/index.ts',
    format: 'esm',
    platform: 'node',
    target: 'es2022',
    // The packages are "type": "module", so .js and .d.ts are ES modules.
    fixedExtension: false,
    // One output file per source file.
    unbundle: true,
    dts: true,
    // Fail the build when a package cannot be installed and imported as published.
    publint: {strict: true},
    attw: {profile: 'esm-only', level: 'error'},
    failOnWarn: true,
});
