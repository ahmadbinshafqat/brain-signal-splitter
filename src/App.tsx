import { useEffect, useMemo, useState } from 'react';
import { Clipboard, Eraser, Scissors, Sparkles } from 'lucide-react';
import { SAMPLE_TRANSCRIPT } from './seed';
import { formatSegments, splitTranscript } from './lib/splitter';
import { loadTranscript, saveTranscript } from './lib/storage';
import type { DialogueSegment, Transcript } from './types';

function createTranscript(rawText: string, segments: DialogueSegment[]): Transcript {
  return {
    id: crypto.randomUUID(),
    rawText,
    processedText: formatSegments(segments),
    createdAt: new Date().toISOString(),
    optionalSpeakerLabels: Array.from(new Set(segments.map((segment) => segment.speaker)))
  };
}

export default function App() {
  const [rawText, setRawText] = useState('');
  const [segments, setSegments] = useState<DialogueSegment[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = loadTranscript();
    if (!saved) return;
    setRawText(saved.rawText);
    setSegments(splitTranscript(saved.processedText || saved.rawText));
  }, []);

  const processedText = useMemo(() => formatSegments(segments), [segments]);
  const wordCount = rawText.trim() ? rawText.trim().split(/\s+/).length : 0;

  useEffect(() => {
    if (!rawText && segments.length === 0) return;
    saveTranscript(createTranscript(rawText, segments));
  }, [rawText, segments]);

  function handleSplit() {
    setCopied(false);
    setSegments(splitTranscript(rawText));
  }

  function updateSegment(id: string, patch: Partial<DialogueSegment>) {
    setSegments((current) => current.map((segment) => (segment.id === id ? { ...segment, ...patch } : segment)));
  }

  async function copyOutput() {
    if (!processedText) return;
    await navigator.clipboard.writeText(processedText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  function clearAll() {
    setRawText('');
    setSegments([]);
    setCopied(false);
  }

  return (
    <main className="shell">
      <section className="hero">
        <div>
          <p className="eyebrow"><Sparkles size={16} /> Productivity MVP</p>
          <h1>Signal Splitter</h1>
          <p className="subtitle">Paste a messy transcript and turn it into readable, editable speaker-labeled dialogue in seconds.</p>
        </div>
        <div className="status-card">
          <strong>{segments.length}</strong>
          <span>speaker turns</span>
        </div>
      </section>

      <section className="grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Raw transcript</h2>
              <p>{wordCount} words</p>
            </div>
            <button className="ghost" onClick={() => setRawText(SAMPLE_TRANSCRIPT)}>Use sample</button>
          </div>
          <textarea
            value={rawText}
            onChange={(event) => setRawText(event.target.value)}
            placeholder="Paste transcript text here. Explicit labels like 'Alex:' are preserved; unlabeled dialogue is split with lightweight heuristics."
            aria-label="Raw transcript input"
          />
          <div className="actions">
            <button className="primary" onClick={handleSplit} disabled={!rawText.trim()}><Scissors size={18} /> Split signal</button>
            <button className="secondary" onClick={clearAll}><Eraser size={18} /> Clear</button>
          </div>
        </div>

        <div className="panel output-panel">
          <div className="panel-header">
            <div>
              <h2>Editable output</h2>
              <p>{processedText.length} characters ready to copy</p>
            </div>
            <button className="ghost" onClick={copyOutput} disabled={!processedText}><Clipboard size={16} /> {copied ? 'Copied!' : 'Copy'}</button>
          </div>

          {segments.length === 0 ? (
            <div className="empty">Your split dialogue will appear here. You can edit speaker names and text before copying.</div>
          ) : (
            <div className="segments">
              {segments.map((segment) => (
                <article className="segment" key={segment.id}>
                  <input
                    value={segment.speaker}
                    onChange={(event) => updateSegment(segment.id, { speaker: event.target.value })}
                    aria-label="Speaker label"
                  />
                  <textarea
                    value={segment.text}
                    onChange={(event) => updateSegment(segment.id, { text: event.target.value })}
                    aria-label="Dialogue text"
                  />
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
