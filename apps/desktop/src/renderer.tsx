import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { basicSetup } from 'codemirror';
import { EditorView, keymap } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import { history, historyKeymap } from '@codemirror/commands';
import { searchKeymap } from '@codemirror/search';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { VaultFileDto } from './types';
import './styles.css';

function MarkdownEditor({
  filePath,
  initialDoc,
  onDocChange,
}: {
  filePath: string | null;
  initialDoc: string;
  onDocChange: (doc: string) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const callbackRef = useRef(onDocChange);
  callbackRef.current = onDocChange;

  useEffect(() => {
    if (!hostRef.current) return;
    const state = EditorState.create({
      doc: initialDoc,
      extensions: [
        basicSetup,
        markdown(),
        history(),
        keymap.of([...historyKeymap, ...searchKeymap]),
        EditorView.lineWrapping,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) callbackRef.current(update.state.doc.toString());
        }),
        EditorView.theme({
          '&': { height: '100%', fontSize: '15px' },
          '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.7' },
          '.cm-content': { padding: '24px 0' },
          '&.cm-focused': { outline: 'none' },
        }),
      ],
    });
    viewRef.current = new EditorView({ state, parent: hostRef.current });
    return () => {
      viewRef.current?.destroy();
      viewRef.current = null;
    };
    // The editor is recreated only when switching files.
  }, [filePath]);

  return <div className="editor-host" ref={hostRef} />;
}

function App() {
  const [root, setRoot] = useState<string | null>(null);
  const [files, setFiles] = useState<VaultFileDto[]>([]);
  const [activePath, setActivePath] = useState<string | null>(null);
  const [doc, setDoc] = useState('');
  const [savedDoc, setSavedDoc] = useState('');
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState(false);
  const [status, setStatus] = useState('Ready');

  const dirty = doc !== savedDoc;

  const refreshFiles = useCallback(async (vaultRoot: string) => {
    const next = await window.openObsidian.listFiles(vaultRoot);
    setFiles(next);
    return next;
  }, []);

  const openFile = useCallback(async (vaultRoot: string, relativePath: string) => {
    const content = await window.openObsidian.readFile(vaultRoot, relativePath);
    setActivePath(relativePath);
    setDoc(content);
    setSavedDoc(content);
    setStatus(`Opened ${relativePath}`);
  }, []);

  const openVault = useCallback(async () => {
    const selected = await window.openObsidian.selectVault();
    if (!selected) return;
    setRoot(selected);
    setActivePath(null);
    setDoc('');
    setSavedDoc('');
    setStatus(`Vault: ${selected}`);
    const next = await refreshFiles(selected);
    await window.openObsidian.watchVault(selected);
    if (next[0]) await openFile(selected, next[0].path);
  }, [openFile, refreshFiles]);

  const save = useCallback(async () => {
    if (!root || !activePath) return;
    await window.openObsidian.writeFile(root, activePath, doc);
    setSavedDoc(doc);
    setStatus(`Saved ${activePath}`);
  }, [activePath, doc, root]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        void save();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [save]);

  useEffect(() => {
    if (!root) return;
    return window.openObsidian.onVaultChanged(() => {
      void refreshFiles(root);
    });
  }, [refreshFiles, root]);

  const filteredFiles = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return files;
    return files.filter((file) => file.path.toLowerCase().includes(query));
  }, [files, search]);

  return (
    <div className="app-shell">
      <header className="titlebar">
        <div className="brand">
          <span className="brand-mark">◈</span>
          <span>OpenObsidian</span>
        </div>
        <div className="titlebar-actions">
          <button className="secondary" onClick={() => void openVault()}>
            Open vault
          </button>
          <button className="secondary" onClick={() => setPreview((value) => !value)}>
            {preview ? 'Edit' : 'Preview'}
          </button>
          <button className="primary" disabled={!dirty || !activePath} onClick={() => void save()}>
            Save
          </button>
        </div>
      </header>

      <div className="workspace">
        <nav className="rail" aria-label="Main navigation">
          <button title="Files" className="rail-active">
            ▤
          </button>
          <button title="Search">⌕</button>
          <button title="Graph">◌</button>
          <button title="Settings">⚙</button>
        </nav>

        <aside className="sidebar">
          <div className="sidebar-header">
            <strong>Files</strong>
            <span>{files.length}</span>
          </div>
          <input
            className="search-input"
            placeholder="Search files"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="file-list">
            {filteredFiles.map((file) => (
              <button
                key={file.path}
                className={`file-item ${activePath === file.path ? 'active' : ''}`}
                onClick={() => root && void openFile(root, file.path)}
                title={file.path}
              >
                <span className="file-icon">▧</span>
                <span>{file.name}</span>
              </button>
            ))}
            {filteredFiles.length === 0 && (
              <div className="empty-state">
                {root ? 'No Markdown files found' : 'Open a vault to begin'}
              </div>
            )}
          </div>
        </aside>

        <main className="main-pane">
          {activePath ? (
            <>
              <div className="tabbar">
                <div className="tab active">
                  <span>▧</span>
                  {activePath.split('/').at(-1)}
                  {dirty && <span className="dirty-dot">●</span>}
                </div>
              </div>
              <div className="editor-area">
                {preview ? (
                  <article className="markdown-preview">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{doc}</ReactMarkdown>
                  </article>
                ) : (
                  <MarkdownEditor filePath={activePath} initialDoc={doc} onDocChange={setDoc} />
                )}
              </div>
            </>
          ) : (
            <div className="welcome">
              <h1>OpenObsidian</h1>
              <p>Open a local Obsidian vault. Your files stay on your machine.</p>
              <button className="primary large" onClick={() => void openVault()}>
                Open vault
              </button>
            </div>
          )}
        </main>
      </div>

      <footer className="statusbar">
        <span>{status}</span>
        <span>{dirty ? 'Unsaved changes' : 'All changes saved'}</span>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
