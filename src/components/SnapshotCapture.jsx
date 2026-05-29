import { useState, useRef } from 'react';
import { api } from '../api/client';
import { Camera, RefreshCw, Check, X, Loader2 } from 'lucide-react';

const FRAME_COUNT = 5;
const FRAME_INTERVAL_MS = 800;
const CAPTURE_WIDTH = 700;

/**
 * Crop a tight square from base64 JPEG using a face bounding box returned by
 * Claude (face = {x,y,w,h} as 0-1 fractions of the image).
 * Uses 1.3× the face size to include some forehead/chin padding.
 */
function cropToFace(base64, face) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const faceW = face.w * img.width;
      const faceH = face.h * img.height;
      const side  = Math.round(Math.max(faceW, faceH) * 1.3);
      const cx    = (face.x + face.w / 2) * img.width;
      const cy    = (face.y + face.h / 2) * img.height;

      const sx    = Math.max(0, Math.min(Math.round(cx - side / 2), img.width  - side));
      const sy    = Math.max(0, Math.min(Math.round(cy - side / 2), img.height - side));
      const clamp = Math.min(side, img.width - sx, img.height - sy);

      const scale = Math.min(1, CAPTURE_WIDTH / clamp);
      const c = document.createElement('canvas');
      c.width = c.height = Math.round(clamp * scale);
      c.getContext('2d').drawImage(img, sx, sy, clamp, clamp, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', 0.9).split(',')[1]);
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

    try {
      const { bestIndex, face } = await api.post('/snapshots/evaluate', { frames: rawFrames });
      const raw = rawFrames[bestIndex ?? 0];
      // If Claude located the face, crop to it; otherwise crop the center square
      // skipping the top 12% (Teams toolbar area)
      const finalFrame = face
        ? await cropToFace(raw, face)
        : await cropToFace(raw, { x: 0.2, y: 0.14, w: 0.6, h: 0.72 });
      setPreview(finalFrame);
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
