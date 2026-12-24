# Inspiration Canvas

Inspiration Canvas is the public source project for the Windows image-generation workbench packaged as `ImageStudio-Setup-21.0.0.exe`.

## Included

- `src/` contains the Electron main process, preload bridge, renderer, UI styles, templates, collection tools, reference-image workflows, and application assets.
- `package.json` contains a public build configuration with local paths removed.
- `.gitignore` excludes dependencies, release output, local settings, history, and logs.

## Run from source

1. Install Node.js and npm.
2. Run `npm install` in the repository root.
3. Run `npm start` for development.
4. Run `npm run build:win` to create a Windows installer.

The application asks the user to enter an API key and endpoint in its settings. The application stores keys through Windows secure storage. This repository does not include an API key, personal configuration, local history, release output, or `node_modules`.

## Release

- [Download ImageStudio-Setup-21.0.0.exe](https://github.com/x787699251/Inspiration-Canvas/releases/tag/v21.0.0)

## Source provenance

This repository is based on the source under the V21 source directory. Local machine paths and the original local dependency path were removed from the public build configuration. The installer and source have not been independently security-audited.

[切换到中文](README.md)

