import { JSONEditor } from 'vanilla-jsoneditor';

const vscode = acquireVsCodeApi();

let editor;
let content = { text: undefined, json: {} };

function init() {
  const container = document.getElementById('jsoneditor');

  editor = new JSONEditor({
    target: container,
    props: {
      content,
      mode: 'tree',
      mainMenuBar: true,
      navigationBar: true,
      statusBar: true,
      onChange(updatedContent, previousContent, info) {
        content = updatedContent;
        vscode.postMessage({
          type: 'changed',
          content
        });
      }
    }
  });

  window.addEventListener('message', (event) => {
    const msg = event.data;

    if (msg.type === 'setJson') {
      // Receive JSON from VS Code and load into editor
      content = { json: msg.json };
      editor.updateProps({ content });
    }

    if (msg.type === 'setReadOnly') {
      editor.updateProps({ readOnly: msg.readOnly });
    }

    if (msg.type === 'setTheme') {
      // Remove existing theme link if any
      const existingThemeLink = document.getElementById('jse-theme-stylesheet');
      if (existingThemeLink) {
        existingThemeLink.remove();
      }

      if (msg.theme === 'dark') {
        container.classList.add('jse-theme-dark');
        // Dynamically load dark theme CSS
        const themeLink = document.createElement('link');
        themeLink.id = 'jse-theme-stylesheet';
        themeLink.rel = 'stylesheet';
        themeLink.href = msg.themeUri || './jse-theme-dark.css';
        document.head.appendChild(themeLink);
      } else {
        container.classList.remove('jse-theme-dark');
      }
    }
  });
}

window.addEventListener('load', init);
