import * as vscode from 'vscode';
import * as path from 'path';
import * as crypto from 'crypto';
import { configurationSettings } from './globals/enums';

export class JsonEditorPanel {
    public static currentPanel: JsonEditorPanel | undefined;

    private static readonly viewType: string = 'jsonEditor';
    private static readonly extensionPrefix: string = 'vscode-json-editor';

    private readonly _panel: vscode.WebviewPanel;
    private readonly _extensionUri: vscode.Uri;
    private _disposables: vscode.Disposable[] = [];
    private _currentEditor: vscode.TextEditor | undefined;

    private constructor(extensionUri: vscode.Uri, column: vscode.ViewColumn, theme: string) {
        this._extensionUri = extensionUri;
        this._currentEditor = vscode.window.activeTextEditor;
        this._panel = vscode.window.createWebviewPanel(JsonEditorPanel.viewType, "Json editor", column, {
            enableScripts: true,
            localResourceRoots: [
                vscode.Uri.file(path.join(this._extensionUri.fsPath, 'media'))
            ]
        });
        this._panel.webview.html = this.getHtmlForWebview(theme);

        // Send initial theme with theme URI
        const themeUri = this._panel.webview.asWebviewUri(
            vscode.Uri.file(path.join(this._extensionUri.fsPath, 'media', 'jse-theme-dark.css'))
        );
        this._panel.webview.postMessage({ type: 'setTheme', theme: theme, themeUri: themeUri.toString() });

        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

        this._panel.webview.onDidReceiveMessage(message => {
            if (message.type === 'changed' && this._currentEditor) {
                const content = message.content as { json?: unknown; text?: string };
                let newText: string;

                if (content.text != null) {
                    newText = content.text;
                } else {
                    newText = JSON.stringify(content.json != null ? content.json : {}, null, 2);
                }

                const edit = new vscode.WorkspaceEdit();
                const fullRange = new vscode.Range(
                    this._currentEditor.document.positionAt(0),
                    this._currentEditor.document.positionAt(this._currentEditor.document.getText().length)
                );
                edit.replace(this._currentEditor.document.uri, fullRange, newText);
                vscode.workspace.applyEdit(edit);
            }
        });

        vscode.window.onDidChangeActiveTextEditor(() => this.onActiveEditorChanged());
        vscode.workspace.onDidSaveTextDocument(() => this.onDocumentChanged());

        // Listen for VS Code theme changes
        vscode.window.onDidChangeActiveColorTheme(() => {
            const config = vscode.workspace.getConfiguration(JsonEditorPanel.extensionPrefix);
            const themeSetting = config.get<string>(configurationSettings.theme) ?? 'auto';
            if (themeSetting === 'auto') {
                const detectedTheme = JsonEditorPanel.detectVSCodeTheme();
                this.updateTheme(detectedTheme);
            }
        }, null, this._disposables);

        this.onActiveEditorChanged();
    }

    private updateTheme(theme: string): void {
        const themeUri = this._panel.webview.asWebviewUri(
            vscode.Uri.file(path.join(this._extensionUri.fsPath, 'media', 'jse-theme-dark.css'))
        );
        this._panel.webview.postMessage({ type: 'setTheme', theme: theme, themeUri: themeUri.toString() });
    }

    private static detectVSCodeTheme(): string {
        const colorTheme = vscode.window.activeColorTheme;
        // Map VS Code theme to JSON editor theme
        // ColorThemeKind: Light = 1, Dark = 2, HighContrast = 3, HighContrastLight = 4
        if (colorTheme.kind === vscode.ColorThemeKind.Dark ||
            colorTheme.kind === vscode.ColorThemeKind.HighContrast) {
            return 'dark';
        }
        return 'light';
    }

    public static CreateOrShow(extensionUri: vscode.Uri): void {
        const column = vscode.ViewColumn.Three;
        const config: vscode.WorkspaceConfiguration = vscode.workspace.getConfiguration(this.extensionPrefix);
        let theme: string = config.get<string>(configurationSettings.theme) ?? 'auto';

        // If theme is 'auto', detect from VS Code's current theme
        if (theme === 'auto') {
            theme = this.detectVSCodeTheme();
        }

        if (JsonEditorPanel.currentPanel) {
            JsonEditorPanel.currentPanel._panel.reveal(column);
            // Update theme if it changed (theme is already resolved above)
            JsonEditorPanel.currentPanel.updateTheme(theme);
        } else {
            JsonEditorPanel.currentPanel = new JsonEditorPanel(extensionUri, column, theme);
        }
    }

    public dispose(): void {
        JsonEditorPanel.currentPanel = undefined;

        this._panel.dispose();

        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }

    private getJson(): string {
        if (this._currentEditor) {
            return this._currentEditor.document.getText();
        }
        return '';
    }

    private onActiveEditorChanged(): void {
        if (vscode.window.activeTextEditor) {
            this._currentEditor = vscode.window.activeTextEditor;
            const jsonText: string = this.getJson();
            try {
                const json = JSON.parse(jsonText);
                this._panel.webview.postMessage({ type: 'setJson', json: json });
            } catch (e) {
                // If JSON is invalid, send empty object
                this._panel.webview.postMessage({ type: 'setJson', json: {} });
            }
        }
    }

    private onDocumentChanged(): void {
        const jsonText: string = this.getJson();
        try {
            const json = JSON.parse(jsonText);
            this._panel.webview.postMessage({ type: 'setJson', json: json });
        } catch (e) {
            // If JSON is invalid, send empty object
            this._panel.webview.postMessage({ type: 'setJson', json: {} });
        }
    }

    private getHtmlForWebview(theme: string): string {
        const webview = this._panel.webview;
        const scriptUri = webview.asWebviewUri(
            vscode.Uri.file(path.join(this._extensionUri.fsPath, 'media', 'editor.bundle.js'))
        );
        const styleUri = webview.asWebviewUri(
            vscode.Uri.file(path.join(this._extensionUri.fsPath, 'media', 'editor.css'))
        );
        const themeUri = webview.asWebviewUri(
            vscode.Uri.file(path.join(this._extensionUri.fsPath, 'media', 'jse-theme-dark.css'))
        );

        const nonce = this.getNonce();
        const themeClass = theme === 'dark' ? 'jse-theme-dark' : 'jse-theme-light';
        const themeLink = theme === 'dark' ? `<link rel="stylesheet" href="${themeUri}">` : '';

        return `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource} https:; script-src 'nonce-${nonce}' 'unsafe-eval'; style-src ${webview.cspSource} 'unsafe-inline'; font-src ${webview.cspSource};">
            <link rel="stylesheet" href="${styleUri}">
            ${themeLink}
            <title>JSON Editor</title>
        </head>
        <body>
            <div id="jsoneditor" class="${themeClass}"></div>
            <script nonce="${nonce}" type="module" src="${scriptUri}"></script>
        </body>
        </html>`;
    }

    private getNonce(): string {
        // Generate a cryptographically secure random nonce using Node.js crypto
        return crypto.randomBytes(32).toString('base64');
    }
}
