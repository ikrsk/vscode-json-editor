import * as vscode from 'vscode';
import { JsonEditorPanel } from './JsonEditorPanel';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext): void {
    const startCommand = vscode.commands.registerCommand('vscode-json-editor.start', () => {
        JsonEditorPanel.CreateOrShow(context.extensionUri);
    });

    context.subscriptions.push(startCommand);
}
