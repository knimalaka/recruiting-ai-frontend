import { useState, useRef } from 'react';
import { api } from '../api/client';
import { Camera, RefreshCw, Check, X, Loader2 } from 'lucide-react';

const FRAME_COUNT = 5;
const FRAME_INTERVAL_MS = 800;
const CAPTURE_WIDTH = 812;

/**
 * Detect the largest face, crop a tight square around it (1.8× face size),
 * staying fully within the image bounds — i.e. never reaching outside the
 * Teams video tile into toolbar/chrome areas.
 * Falls back to centre-square if FaceDetector is unavailable or finds nothing.
 */
async function faceCropFrame(base64) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = async () => {
      const centreSquare = () => {
        const side = Math.min(img.width, img.height);
        const sx = Math.round((img.width  - side) / 2);
        const sy = Math.round((img.height - side) / 2);
        const scale = Math.min(1, CAPTURE_WIDTH / side);
        const c = document.createElement('canvas');
        c.width = c.height = Math.round(side * scale);
        c.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.9).split(',')[1]);
      };

      if (!('FaceDetector' in window)) { centreSquare(); return; }

      try {
        const faces = await new window.FaceDetector({ fastMode: false }).detect(img);
        if (!faces.length) { centreSquare(); return; }

        // Largest face = the candidate
        const bb = faces.reduce((best, f) =>
          f.boundingBox.width * f.boundingBox.height > best.boundingBox.width * best.boundingBox.height
            ? f : best
        ).boundingBox;

        // 1.8× gives head + shoulders without spilling into Teams chrome
        const side = Math.round(Math.max(bb.width, bb.height) * 1.8);
        const cx   = bb.x + bb.width  / 2;
        const cy   = bb.y + bb.height / 2;

        // Clamp so the square never goes outside the captured image
        const sx = Math.max(0, Math.min(Math.round(cx - side / 2), img.width  - side));
        const sy = Math.max(0, Math.min(Math.round(cy - side / 2), img.height - side));
        const clamp = Math.min(side, img.width - sx, img.height - sy);

        const scale = Math.min(1, CAPTURE_WIDTH / clamp);
        const c = document.createElement('canvas');
        c.width = c.height = Math.round(clamp * scale);
        c.getContext('2d').drawImage(img, sx, sy, clamp, clamp, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.9).split(',')[1]);
      } catch { centreSquare(); }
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
      const c = document.createElement('canvas');
      c.width  = video.videoWidth;
      c.height = video.videoHeight;
      c.getContext('2d').drawImage(video, 0, 0);
      rawFrames.push(c.toDataURL('image/jpeg', 0.85).split(',')[1]);
      setProgress(i + 1);
    }

    stream.getTracks().forEach(t => t.stop());
    streamRef.current = null;

    setPhase('analysing');

    let frames;
    try {
      frames = await Promise.all(rawFrames.map(f => faceCropFrame(f)));
    } catch {
      frames = rawFrames;
    }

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
      const { snapshotUrl } = await api.post('/snapshots/save', { candidateId, frame: preview });
      onComplete(snapshotUrl);
    } catch (e) {
      setPhase('preview');
      setError(`Save failed: ${e.message}`);
    }
  };

  const retake = () => { setPreview(null); setPhase('idle'); setError(''); };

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
              Share your screen (select the Teams window). The app captures {FRAME_COUNT} frames,
              detects the candidate's face, and crops tightly to it — then AI picks the sharpest shot.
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
            <p className="text-rm-text font-medium">Detecting face &amp; selecting best frame…</p>
          </div>
        )}

        {/* Preview */}
        {phase === 'preview' && preview && (
          <div className="space-y-4">
            <div className="flex justify-center">
              <img
                src={`data:image/jpeg;base64,${preview}`}
                alt="Candidate preview"
                className="w-48 h-48 rounded-full object-cover border-4 border-rm-teal shadow-lg"
              />
            </div>
            <p className="text-rm-muted text-xs font-mono text-center">Face-detected · AI-selected best frame</p>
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
          </div>
        )}
      </div>
    </div>
  );
}
