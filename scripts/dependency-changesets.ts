/**
 * Writes a changeset for every package whose dependencies on main differ from the ones it was last
 * published with, so that a merged dependency update leads to a release:
 *
 * - a raised minimum version, or an added dependency, is a patch;
 * - a version that is breaking for the dependency (semver) is breaking for the package too: a major.
 *
 * Run by .github/workflows/release.yml. It compares with the registry instead of with Git, so it
 * works for any dependency change, whoever made it, and can run any number of times.
 */
import {appendFileSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import semver from 'semver';

type Dependencies = Record<string, string>;

export type Manifest = {
    name: string,
    version: string,
    private?: boolean,
    dependencies?: Dependencies,
    peerDependencies?: Dependencies,
};

export type DependencyChange = {
    bump: 'patch' | 'major',
    description: string,
};

const isInternal = (range: string) => range.startsWith('workspace:');

function isBreaking(from: string, to: string): boolean {
    const [before, after] = [semver.minVersion(from), semver.minVersion(to)];

    return before !== null && after !== null && semver.gt(after, before) && !semver.satisfies(after, `^${before}`);
}

export function changesBetween(published: Manifest, current: Manifest): DependencyChange[] {
    const changes: DependencyChange[] = [];

    for (const [name, range] of Object.entries(current.dependencies ?? {})) {
        const before = published.dependencies?.[name];

        // Changesets releases the packages that depend on another package in this repository.
        if (range === before || isInternal(range)) {
            continue;
        }

        changes.push(before === undefined
            ? {bump: 'patch', description: `Add \`${name}\` ${range}`}
            : {bump: isBreaking(before, range) ? 'major' : 'patch', description: `Update \`${name}\` from ${before} to ${range}`});
    }

    for (const [name, range] of Object.entries(current.peerDependencies ?? {})) {
        const before = published.peerDependencies?.[name];

        if (range === before || isInternal(range)) {
            continue;
        }

        // Only a range that still allows everything it did before leaves existing installs alone.
        const widened = before !== undefined && semver.subset(before, range);
        changes.push({
            bump: widened ? 'patch' : 'major',
            description: before === undefined
                ? `Require \`${name}\` ${range} as a peer dependency`
                : `Update the peer dependency \`${name}\` from ${before} to ${range}`,
        });
    }

    return changes;
}

export function changesetFor(name: string, changes: DependencyChange[]): string {
    const bump = changes.some(change => change.bump === 'major') ? 'major' : 'patch';

    return `---\n"${name}": ${bump}\n---\n\n${changes.map(change => change.description).join('\n\n')}\n`;
}

async function publishedManifest({name, version}: Manifest): Promise<Manifest | undefined> {
    const response = await fetch(`https://registry.npmjs.org/${name.replace('/', '%2f')}/${version}`);

    // Not published yet: the release that is about to happen includes the current dependencies.
    if (response.status === 404) {
        return undefined;
    }

    if (!response.ok) {
        throw new Error(`Unable to fetch ${name}@${version} from the registry: ${response.status}`);
    }

    return await response.json() as Manifest;
}

async function main(): Promise<void> {
    const root = resolve(import.meta.dirname, '..');
    const changesetDirectory = join(root, '.changeset');
    const written = readdirSync(changesetDirectory).filter(file => file.endsWith('.md') && file !== 'README.md' && !file.startsWith('dependencies-'));
    let hasMajor = false;
    let count = 0;

    for (const directory of readdirSync(join(root, 'packages'))) {
        const manifest = JSON.parse(readFileSync(join(root, 'packages', directory, 'package.json'), 'utf8')) as Manifest;
        const published = manifest.private ? undefined : await publishedManifest(manifest);
        const changes = published === undefined ? [] : changesBetween(published, manifest);

        if (changes.length === 0) {
            continue;
        }

        const changeset = changesetFor(manifest.name, changes);
        writeFileSync(join(changesetDirectory, `dependencies-${directory}.md`), changeset);
        console.log(changeset);
        hasMajor ||= changes.some(change => change.bump === 'major');
        count++;
    }

    // A release of nothing but compatible dependency updates needs nobody to look at it.
    const automerge = count > 0 && written.length === 0 && !hasMajor;
    console.log(`${count} package(s) with dependency updates, ${written.length} other changeset(s), automerge: ${automerge}`);

    if (process.env.GITHUB_OUTPUT) {
        appendFileSync(process.env.GITHUB_OUTPUT, `automerge=${automerge}\n`);
    }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
    await main();
}
