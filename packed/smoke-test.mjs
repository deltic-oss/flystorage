/**
 * Installs the packages the way a user gets them, in a project outside of this repository, and uses
 * them there: with import, with require(), in Jest and from TypeScript.
 *
 *     node packed/smoke-test.mjs <directory with the packed packages>
 *
 * A package without a tarball in there is installed from npm. That is what happens in a release that
 * does not include every package.
 */
import {execFileSync} from 'node:child_process';
import {cpSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const directory = resolve(process.argv[2] ?? join(root, 'packed/tarballs'));
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));

const tarballs = new Map(readdirSync(directory, {recursive: true})
    .filter(file => file.endsWith('.tgz'))
    .map(file => {
        const path = join(directory, file);
        const manifest = JSON.parse(execFileSync('tar', ['-xOzf', path, 'package/package.json'], {encoding: 'utf8'}));

        return [manifest.name, {path, manifest}];
    }));

if (tarballs.size === 0) {
    throw new Error(`There are no packed packages in ${directory}`);
}

// What the project uses itself, in the versions that the packages ask for.
const clients = ['@aws-sdk/client-s3', '@azure/storage-blob', '@google-cloud/storage', 'multer'];
const dependencies = {};

for (const name of readdirSync(join(root, 'packages'))) {
    const {name: packageName, version, private: isPrivate, dependencies: own = {}} = readJson(join(root, 'packages', name, 'package.json'));

    if (isPrivate) {
        continue;
    }

    const tarball = tarballs.get(packageName);

    if (tarball !== undefined && tarball.manifest.version !== version) {
        throw new Error(`The tarball of ${packageName} has version ${tarball.manifest.version}, expected ${version}`);
    }

    dependencies[packageName] = tarball === undefined ? version : `file:${tarball.path}`;
    clients.filter(client => client in own).forEach(client => dependencies[client] = own[client]);
    console.log(`${packageName}@${version} ${tarball === undefined ? 'from npm' : 'from its tarball'}`);
}

const project = realpathSync(mkdtempSync(join(tmpdir(), 'flystorage-smoke-test-')));

function run(title, command, args, env = {}) {
    console.log(`\n> ${title}`);
    execFileSync(command, args, {cwd: project, stdio: 'inherit', env: {...process.env, ...env}});
}

try {
    cpSync(join(root, 'packed/project'), project, {recursive: true});
    const manifest = readJson(join(project, 'package.json'));
    writeFileSync(join(project, 'package.json'), JSON.stringify({...manifest, dependencies}, null, 2));

    const install = ['install', '--ignore-scripts', '--no-audit', '--no-fund'];
    run('npm install', 'npm', install);

    // A second copy means that one package does not accept the version of another that is released with it.
    const copies = Object.keys(readJson(join(project, 'package-lock.json')).packages)
        .filter(path => /node_modules\/@flystorage\/[^/]+$/.test(path) && path.lastIndexOf('node_modules/') !== 0);

    if (copies.length > 0) {
        throw new Error(`These packages were installed twice: ${copies.join(', ')}`);
    }

    run('import', process.execPath, ['import.mjs']);
    run('require()', process.execPath, ['require.cjs']);
    run('Jest', process.execPath, ['--experimental-vm-modules', 'node_modules/jest/bin/jest.js']);
    run('TypeScript', process.execPath, ['node_modules/typescript/bin/tsc', '--project', '.']);

    // Otherwise a dependency that a package does not declare is found when another package has it.
    rmSync(join(project, 'node_modules'), {recursive: true});
    rmSync(join(project, 'package-lock.json'));
    run('npm install, with only its own dependencies for each package', 'npm', [...install, '--install-strategy=linked']);
    run('import', process.execPath, ['import.mjs']);
    console.log('\nThe packed packages work.');
} finally {
    rmSync(project, {recursive: true, force: true});
}
