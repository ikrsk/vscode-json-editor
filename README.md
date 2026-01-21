# Json Editor

A VS Code extension to preview and edit JSON documents in a simple tree view, based on [jsoneditoronline.org](https://jsoneditoronline.org).

## Getting Started

To start, open the command palette and type `json`.
`View > Command Palette > JSON Editor: Start JSON editor session`
## Features

- Tree view updates automatically when you save the active document

    ![editor2tree](https://i.imgur.com/w0KI7QW.gif)

- Properties/values can edited in the tree view, which updates the active json document

    ![tree2editor](https://i.imgur.com/t7aPUTf.gif)

- Tree view supports searching, expand/collapse all, and undo/redo

    ![expandcollapsesearch](https://i.imgur.com/qa1hYbu.gif)

## Configuration

- `vscode-json-editor.theme`: Set the theme for the editor ('light', 'dark'). Note: you must close/reopen any existing editors for the change to take effect.

## Known Issues

1. Editing large json files (>1mb) from the tree view can sometimes cause edits to be lost or not fully synced.

## Development

This extension has been modernized and now uses:

- **Bun** as the package manager and runtime (replacing npm)
- **vanilla-jsoneditor** (v3.11.0) - the modern, framework-agnostic bundle of [svelte-jsoneditor](https://github.com/josdejong/svelte-jsoneditor)
- **VS Code 1.74+** with modern extension APIs (using `extensionUri` instead of deprecated `extensionPath`)
- **ESLint** for code quality (replacing deprecated TSLint)
- **TypeScript 5.5+** with strict mode enabled
- **ES2022** target for modern JavaScript features

### Prerequisites

- [Bun](https://bun.sh/) installed (v1.0.0 or later)
- VS Code 1.74.0 or later
- Node.js 20+ (for VS Code extension host)

### Building

```bash
# Install dependencies
bun install

# Compile TypeScript
bun run compile

# Bundle webview assets
bun run bundle

# Or build everything for publishing
bun run vscode:prepublish
```

### Running

1. Open this folder in VS Code
2. Press `F5` to launch the Extension Development Host
3. In the new window, open a JSON file
4. Run the command "JSON Editor: Start JSON editor session" from the Command Palette

### Testing

```bash
# Run tests
bun run test

# Lint code
bun run lint

# Fix linting issues automatically
bun run lint:fix
```

### Watch Mode

For development, use watch mode to automatically recompile on changes:

```bash
bun run watch
```

Then press `F5` in VS Code to launch the extension. Changes to TypeScript files will be automatically picked up.

## Contributions

- Tree view editor powered by [vanilla-jsoneditor](https://github.com/josdejong/svelte-jsoneditor) (the framework-agnostic bundle of [svelte-jsoneditor](https://github.com/josdejong/svelte-jsoneditor))
- The editor library is based on the modern Svelte implementation, providing better performance and a more maintainable codebase compared to the legacy jsoneditor library

## Release Notes

### 0.3.0

- **Major modernization**: Migrated to latest VS Code extension development practices
- **Migrated to vanilla-jsoneditor v3.11.0**: Now using the modern [svelte-jsoneditor](https://github.com/josdejong/svelte-jsoneditor) library (vanilla bundle) instead of the legacy jsoneditor
  - Better performance and maintainability
  - Modern API with improved type safety
  - Enhanced tree, text, and table editing modes
- **Migrated to Bun**: Replaced npm with [Bun](https://bun.sh/) for faster package management and execution
- **Updated VS Code engine**: Now requires VS Code 1.74.0+ (enables implicit activation events)
- **Modernized codebase**:
  - Replaced deprecated `extensionPath` with `extensionUri` API
  - Migrated from TSLint to ESLint
  - Updated to TypeScript 5.5+ with strict mode
  - Improved webview security with cryptographically secure nonce generation
  - Updated to ES2022 target for modern JavaScript features
- **Improved build system**: Using esbuild for faster bundling

### 0.2.3

- Updated to the latest jsoneditor release

### 0.2.2

- Updated to latest jsoneditor release
- Improved jsoneditor -> editor update times

### 0.2.1

- Tweaked the background color for the dark theme to better match vscode's defualt
- Azure DevOps CI/CD pipeline

### 0.2.0

- Added dark theme (fix for [#1](https://github.com/sunmorgus/vscode-json-editor/issues/1));

### 0.0.4

- Make updating the editor from the tree a bit more consistent

### 0.0.3

- Fix borked icon

### 0.0.2

- Updated screenshots
- Fixed some spelling errors in the readme

### 0.0.1

Initial release of vscode-json-editor
