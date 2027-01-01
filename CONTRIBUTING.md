# Contributing

The repository uses [pnpm](https://pnpm.io); the version is in `package.json`.

```bash
pnpm install
node --run build   # compile every package with tsdown, and check what would be published
node --run lint    # type check
node --run vitest  # the S3, Azure and Google Cloud tests need credentials
node --run smoke-test  # pack every package, and use them in a project of their own
```

Scripts run with `node --run`, so that they do not depend on the package manager. pnpm is for what
concerns the workspace: installing, running something in every package, and publishing.

## Describe your change

When a change is meant for users of a package, run `pnpm changeset` and commit the file it writes. It
says which packages change, whether that is a patch, minor or major, and what goes in the changelog.

A major of `file-storage` is also one for every package that depends on it, since its
types and errors are part of theirs. Changesets only makes that a patch, so name those packages in the changeset too.

## Releases

Every push to `main` runs `.github/workflows/release.yml`:

1. When there are unreleased changes, it opens or updates a PR named "Version Packages", with the new
   versions and changelogs.
2. Merging that PR packs the packages, runs the smoke test on those files (`packed/smoke-test.mjs`,
   which also runs on every PR), publishes the same files to npm and creates the GitHub releases.
   When the smoke test fails, nothing is published.

To publish by hand, use `pnpm publish`, never `npm publish`: only pnpm replaces the `workspace:^`
versions.

## Dependency updates

Renovate opens the PRs (`renovate.json`). When an update changes what a package depends on, Renovate
runs `scripts/dependency-changesets.ts`, which adds the changeset to the PR.

When you change a package's dependencies yourself, run `node scripts/dependency-changesets.ts` before
you commit, or describe the change with `pnpm changeset`.

| Update | PR | Release |
| --- | --- | --- |
| Patch or minor | One a week, merges itself | Raises the minimum version. Patch release, publishes itself |
| Security fix | Right away, merges itself | Same |
| Major of a dependency or peer dependency of a package | One each, to review | Major release, to review |
| Major of a development dependency | Merges itself, except TypeScript and tsdown | None |
| Minor before 1.0.0 | One each, to review | Major release if a package depends on it |

"Merges itself" means once the required checks pass. A release publishes itself only when it has nothing
but compatible dependency updates in it; with any other change in there, it waits for a maintainer.

### One-time setup

Both workflows do nothing until this is done.

They run in the `release` environment (Settings → Environments), which only `main` can use. A PR can
change a workflow, also to read a secret or to publish, but not from that environment. So keep the
app's key out of the repository's own secrets, and always name the environment in `npm trust`.

1. Create a GitHub App in the `deltic-oss` organisation, without a webhook, with these repository
   permissions: Contents, Pull requests, Issues, Workflows, Checks and Commit statuses (read and
   write), Administration and Dependabot alerts (read). Install it on this repository only.
2. On npm, publish `@flystorage/mount-manager` once by hand, since npm only trusts a workflow for a
   package that exists: `node --run build && pnpm --filter @flystorage/mount-manager publish --access public`.
3. Let the release workflow publish each package (npm 11.15 or later, asks for your second factor):

   ```bash
   for package in aws-s3 azure-storage-blob chaos file-storage google-cloud-storage in-memory local-fs mount-manager multer-storage stream-mime-type; do npm trust github "@flystorage/$package" --repo deltic-oss/flystorage --file release.yml --env release --allow-publish --yes; done
   ```

4. Add `RENOVATE_PRIVATE_KEY` (a private key of the app) as a secret of the `release` environment:
   `gh secret set RENOVATE_PRIVATE_KEY --env release --repo deltic-oss/flystorage < key.pem`.
5. In the repository's Actions settings, add the variable `RENOVATE_CLIENT_ID` (the app's client ID),
   which turns both workflows on.
