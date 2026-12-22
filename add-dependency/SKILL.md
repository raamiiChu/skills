---
name: add-dependency
description: Vets and installs a new third-party package before the project relies on it - compares candidates, checks what it drags in, how old the release is, its licence and how it loads, installs it with the project's own package manager, confirms nothing unexpected came with it, and records it. Use when a task needs a library ("裝套件", "幫我裝", "pnpm add", "pip install", "uv add", "有沒有 library 可以…", "要用哪個套件"), or when choosing between ports or forks of the same library.
---

# Adding a dependency

A package is cheap to install and expensive to live with. Vet it first, then
check what actually landed.

## 1. Use the project's tool

Find the package manager from the lockfile and the project's agent
instructions (`AGENTS.md`, `CLAUDE.md`, `.cursor/rules/`), and use only that
one: `pnpm-lock.yaml` → pnpm, `package-lock.json` → npm, `yarn.lock` → yarn,
`uv.lock` → uv, `poetry.lock` → poetry, `requirements*.txt` / `requirements.in`
→ pip (or pip-tools). Inside a container-based project, run it where the
project says (e.g. a `run_docker.sh shell` wrapper), not on the host.

## 2. Choose a candidate

- List the realistic options (ports and forks often exist under several
  names) and compare version, licence, last release and dependencies:
  - JS: `pnpm view <name> version license time.modified dependencies peerDependencies`
  - Python: `curl -s https://pypi.org/pypi/<name>/json` (`info.license`,
    `info.requires_dist`, `info.requires_python`, `releases`), or
    `pip index versions <name>`.
- **Read what it pulls in.**
  - JS: read `peerDependencies`. pnpm installs missing peers by default, so a
    framework peer comes along whole (a geometry port that declared Angular
    brought in `@angular/core`, `rxjs` and `zone.js`).
  - Python: dry-run the resolve (`pip install --dry-run --report - <name>`,
    or `uv pip install --dry-run <name>`) and look for heavy or conflicting
    pins (an old `numpy`, a `protobuf` major, anything that would move a
    package the project already pins).
  - Prefer a package with few or no dependencies for build scripts and small
    utilities.
- **Check the release date.** Pick a version at least two weeks old; a
  release from the last few days has had no time for its problems to surface.
  JS: `pnpm view <name> time --json`; Python: the `upload_time` of the
  version in the PyPI JSON. A `latest` tag pointing at a prerelease
  (`1.5.4-3.abc`, `2.0.0rc1`) is a reason to pin the plain version.
- **Check how it loads.**
  - JS: `main`, `module`, `exports`, `types` in its `package.json`; a package
    without types needs `@types/…` or a local declaration.
  - Python: supported Python versions, whether it ships wheels for the
    project's platform (a source-only build needs a compiler in the image),
    and `py.typed` if the project type-checks.
- Check the licence is compatible with the project.
- Tell the user which one and why before installing.

## 3. Install

- Put it in the right group: build/test/lint-only packages are dev
  dependencies (`pnpm add -D`, `uv add --dev`, `poetry add --group dev`, a
  `requirements-dev` file).
- Pin the exact version you vetted (`name@x.y.z`, `name==x.y.z`) unless the
  project's convention is ranges; follow the convention in the manifest.
- On Windows, `EPERM: operation not permitted, rename …_tmp_…` is a file lock
  (antivirus, a running dev server). Retry once before looking further.

## 4. Check what came with it

- `git diff` the manifest and lockfile: every new entry should be expected.
- JS: `pnpm why <peer>` for each declared peer, and look in
  `node_modules/.pnpm` for anything unexpected.
- Python: `pip list` / `uv tree` / `pipdeptree -p <name>`; check no existing
  pin moved.
- If it brought too much, remove it (`pnpm remove` + `pnpm prune`,
  `uv remove`, revert the requirements line and reinstall), and confirm the
  manifest and lockfile diff is clean before trying the next candidate.
- Read the API you need in its type declarations or source when behaviour
  matters (default arguments, precision, overloads), rather than trusting
  memory of another port or an older major version.

## 5. Record it

- If the project keeps a dependency list or version table (in the agent
  instructions, `README`, `docs/`), add the package there.
- If a candidate was rejected for a reason worth remembering (a framework
  peer, an abandoned fork), note it beside where the package is used, so the
  next search does not land on it again.
- Run the project's checks (see the `commit-check` skill) and commit the
  manifest and lockfile with the change that uses the package.
