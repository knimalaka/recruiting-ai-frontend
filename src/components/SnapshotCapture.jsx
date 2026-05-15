import { useState, useRef } from 'react';
import { api } from '../api/client';
import { Camera, RefreshCw, Check, X, Loader2 } from 'lucide-react';

const FRAME_COUNT = 5;
const FRAME_INTERVAL_MS = 800;
const CAPTURE_WIDTH = 640;

function resizeFrame(base64, maxWidth = CAPTURE_WIDTH) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement('canvas');
      canvas.width  = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.8).split(',')[1]);
    };
    img.src = `data:image/jpeg;base64,${base64}`;
  });
}

/**
 * Props:
 *   candidateId   — Candidate DB id
 *   candidateName — displayed in UI
 *   onComplete(snapshotUrl) — called after save with a data: URL
 *   onClose()     — called when user dismisses without saving
 */
export function SnapshotCapture({ candidateId, candidateName, onComplete, onClose }) {
  const [phase, setPhase]       = useState('idle');
  const [progress, setProgress] = useState(0);
  const [preview, setPreview]   = useState(null);
  const [error, setError]       = useState('');
  const streamRef = useRef(null);

  const startCapture = async () => {
    setError('');
    setPhase('capturing');
    setProgress(0);

    let stream;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 2 } });
      streamRef.current = stream;
    } catch {
      setPhase('idle');
      setError('Screen share cancelled or denied.');
      return;
    }

    const video = document.createElement('video');
    video.srcObject = stream;
    await video.play();

    const rawFrames = [];
    for (let i = 0; i < FRAME_COUNT; i++) {
      await new Promise(r => setTimeout(r, i === 0 ? 300 : FRAME_INTERVAL_MS));
      const canvas = document.createElement('canvas');
      canvas.width  = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      rawFrames.push(canvas.toDataURL('image/jpeg', 0.85).split(',')[1]);
      setProgress(i + 1);
    }

    stream.getTracks().forEach(t => t.stop());
    streamRef.current = null;

    setPhase('analysing');
    const frames = await Promise.all(rawFrames.map(f => resizeFrame(f)));

    try {
      const { bestFrame } = await api.post('/snapshots/evaluate', { frames });
      setPreview(bestFrame);
      setPhase('preview');
    } catch (e) {
      setPhase('idle');
      setError(`Analysis failed: ${e.message}`);
    }
  };

  const savePhoto = async () => {
    setPhase('saving');
    try {
      const { snapshotUrl } = await api.post('/snapshots/save', {
        candidateId,
        frame: preview,
      });
      onComplete(snapshotUrl);
    } catch (e) {
      setPhase('preview');
      setError(`Save failed: ${e.message}`);
    }
  };

  const retake = () => {
    setPreview(null);
    setPhase('idle');
    setError('');
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-rm-lg shadow-xl w-full max-w-md p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-rm-text font-bold text-lg flex items-center gap-2">
              <Camera size={18} className="text-rm-teal" />
              Candidate Snapshot
            </div>
            <div className="text-rm-muted text-xs font-mono">{candidateName}</div>
          </div>
          <button onClick={onClose} className="text-rm-muted hover:text-rm-text transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Idle */}
        {phase === 'idle' && (
          <div className="space-y-4">
            <p className="text-rm-muted text-sm">
              Share your screen (select the Teams window), and the app will automatically
              capture {FRAME_COUNT} frames. AI will select the best one showing the candidate clearly.
            </p>
            {error && <p className="text-rm-pink text-xs font-mono">{error}</p>}
            <button
              onClick={startCapture}
              className="w-full flex items-center justify-center gap-2 bg-rm-teal hover:bg-rm-tealDk text-white font-bold py-3 rounded-rm transition-colors"
            >
              <Camera size={16} /> Start Screen Capture
            </button>
          </div>
        )}

        {/* Capturing */}
        {phase === 'capturing' && (
          <div className="space-y-4 text-center py-2">
            <Loader2 size={32} className="animate-spin text-rm-teal mx-auto" />
            <p className="text-rm-text font-medium">Capturing frames…</p>
            <div className="flex justify-center gap-2">
              {Array.from({ length: FRAME_COUNT }, (_, i) => (
                <div key={i} className={`w-3 h-3 rounded-full transition-colors ${i < progress ? 'bg-rm-teal' : 'bg-rm-border'}`} />
              ))}
            </div>
            <p className="text-rm-muted text-xs font-mono">{progress} / {FRAME_COUNT}</p>
          </div>
        )}

        {/* Analysing */}
        {phase === 'analysing' && (
          <div className="space-y-3 text-center py-2">
            <Loader2 size={32} className="animate-spin text-rm-purple mx-auto" />
            <p className="text-rm-text font-medium">AI selecting best frame…</p>
            <p className="text-rm-muted text-xs font-mono">Checking clarity, face visibility, no blur</p>
          </div>
        )}

        {/* Preview */}
        {phase === 'preview' && preview && (
          <div className="space-y-4">
            <img
              src={`data:image/jpeg;base64,${preview}`}
              alt="Candidate preview"
              className="w-full rounded-rm border border-rm-border object-cover max-h-64"
            />
            <p className="text-rm-muted text-xs font-mono text-center">AI-selected best frame</p>
            {error && <p className="text-rm-pink text-xs font-mono">{error}</p>}
            <div className="flex gap-3">
              <button
                onClick={retake}
                className="flex-1 flex items-center justify-center gap-2 border border-rm-border text-rm-text hover:border-rm-purple rounded-rm py-2 text-sm font-medium transition-colors"
              >
                <RefreshCw size={14} /> Retake
              </button>
              <button
                onClick={savePhoto}
                className="flex-1 flex items-center justify-center gap-2 bg-rm-teal hover:bg-rm-tealDk text-white font-bold py-2 rounded-rm transition-colors"
              >
                <Check size={14} /> Use this photo
              </button>
            </div>
          </div>
        )}

        {/* Saving */}
        {phase === 'saving' && (
          <div className="space-y-3 text-center py-2">
            <Loader2 size={32} className="animate-spin text-rm-teal mx-auto" />
            <p className="text-rm-text font-medium">Saving snapshot…</p>
            <p className="text-rm-muted text-xs font-mono">Uploading to SharePoint</p>
          </div>
        )}
      </div>
    </div>
  );
}
