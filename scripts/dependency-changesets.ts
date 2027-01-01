/**
 * Writes a changeset for every package whose dependencies differ from the last commit:
 *
 * - a raised minimum version, or an added dependency, is a patch;
 * - a version that is breaking for the dependency (semver) is breaking for the package too: a major.
 *
 * Renovate runs this in its update PRs (postUpgradeTasks in renovate.json), with the base branch
 * checked out and the update not committed yet. That is a clone without node_modules, so this can
 * only import what Node.js has built in. It also works for an uncommitted change of your own.
 */
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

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

/** The part of a version that only changes in a breaking release: 1.2.3 → 1, 0.2.3 → 0.2, 0.0.3 → 0.0.3 */
function breakingPart(range: string): string {
    const [, major, minor = '0', patch = '0'] = /(\d+)(?:\.(\d+))?(?:\.(\d+))?/.exec(range) ?? [];

    if (major === undefined) {
        return range;
    }

    return major !== '0' ? major : minor !== '0' ? `0.${minor}` : `0.0.${patch}`;
}

const isBreaking = (from: string, to: string) => breakingPart(from) !== breakingPart(to);

const alternatives = (range: string) => range.split('||').map(alternative => alternative.trim());

export function changesBetween(previous: Manifest, current: Manifest): DependencyChange[] {
    const changes: DependencyChange[] = [];

    for (const [name, range] of Object.entries(current.dependencies ?? {})) {
        const before = previous.dependencies?.[name];

        // Changesets releases the packages that depend on another package in this repository.
        if (range === before || isInternal(range)) {
            continue;
        }

        changes.push(before === undefined
            ? {bump: 'patch', description: `Add \`${name}\` ${range}`}
            : {bump: isBreaking(before, range) ? 'major' : 'patch', description: `Update \`${name}\` from ${before} to ${range}`});
    }

    for (const [name, range] of Object.entries(current.peerDependencies ?? {})) {
        const before = previous.peerDependencies?.[name];

        if (range === before || isInternal(range)) {
            continue;
        }

        // Only a range that still allows everything it did before leaves existing installs alone.
        const widened = before !== undefined && alternatives(before).every(alternative => alternatives(range).includes(alternative));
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

/** Unique to the change, so that it never overwrites the changeset of an update that is not released yet. */
export function changesetFile(directory: string, changeset: string): string {
    return `dependencies-${directory}-${createHash('sha256').update(changeset).digest('hex').slice(0, 8)}.md`;
}

function main(): void {
    const root = resolve(import.meta.dirname, '..');
    const git = (...args: string[]) => execFileSync('git', args, {cwd: root, encoding: 'utf8'});
    const manifests = git('ls-tree', '-r', '--name-only', 'HEAD', 'packages/')
        .split('\n')
        .filter(path => /^packages\/[^/]+\/package\.json$/.test(path));

    for (const path of manifests) {
        const current = JSON.parse(readFileSync(join(root, path), 'utf8')) as Manifest;
        const changes = current.private ? [] : changesBetween(JSON.parse(git('show', `HEAD:${path}`)) as Manifest, current);

        if (changes.length === 0) {
            continue;
        }

        const changeset = changesetFor(current.name, changes);
        const file = join('.changeset', changesetFile(path.split('/')[1]!, changeset));
        writeFileSync(join(root, file), changeset);
        console.log(`${file}\n${changeset}`);
    }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
    main();
}
