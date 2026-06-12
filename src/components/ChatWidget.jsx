import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X, Send, Loader2 } from 'lucide-react';
import { api } from '../api/client';

const SUGGESTIONS = [
  'How many candidates for each job?',
  'What interviews are scheduled today?',
  'Which new hires are currently onboarding?',
  'What is the onboarding status for each department?',
];

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-3 py-2">
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className="w-2 h-2 rounded-full bg-rm-muted animate-bounce"
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </div>
  );
}

function MessageBubble({ role, content }) {
  const isUser = role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-2`}>
      <div
        className={`max-w-[85%] px-3 py-2 rounded-rm text-sm leading-relaxed whitespace-pre-wrap break-words ${isUser
            ? 'bg-rm-purple text-white'
            : 'bg-rm-surface2 text-rm-text'
          }`}
      >
        {content}
      </div>
    </div>
  );
}

export function ChatWidget() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 80);
  }, [open]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    setInput('');
    setError('');

    const next = [...messages, { role: 'user', content }];
    setMessages(next);
    setLoading(true);

    try {
      const { reply } = await api.post('/chat', { messages: next });
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  if (location.pathname === '/login') return null;

  return (
    <>
      {/* Floating trigger button */}
      <button
        onClick={() => setOpen(o => !o)}
        className={!open ? "animate-bounce fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-rm-teal hover:bg-rm-tealDk text-rm-black shadow-teal flex items-center justify-center transition-all"
          : "fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-rm-teal hover:bg-rm-tealDk text-rm-black shadow-teal flex items-center justify-center transition-all"}
        title="Chat with Annemone"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[380px] h-[520px] bg-white rounded-rm-lg shadow-xl flex flex-col border border-rm-border overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-rm-border bg-rm-black flex-shrink-0">
            <div className="w-7 h-7 rounded-full bg-rm-teal flex items-center justify-center">
              <MessageCircle size={14} className="text-rm-black" />
            </div>
            <div>
              <div className="text-white font-semibold text-sm">Chat with Annemone</div>
              {/* <div className="text-white/50 text-xs font-mono">Read-only · all jobs</div> */}
            </div>
            {messages.length > 0 && (
              <button
                onClick={() => { setMessages([]); setError(''); }}
                className="ml-auto text-white/40 hover:text-white/80 text-xs font-mono transition-colors"
              >
                clear
              </button>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            {messages.length === 0 && !loading && (
              <div className="space-y-4">
                <p className="text-rm-muted text-xs font-mono text-center">
                  Ask anything about candidates, jobs, interviews, or onboarding.
                </p>
                <div className="space-y-2">
                  {SUGGESTIONS.map(s => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="w-full text-left text-xs px-3 py-2 rounded-rm border border-rm-border bg-rm-surface2 hover:border-rm-purple hover:bg-rm-purpleLt text-rm-text transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <MessageBubble key={i} role={m.role} content={m.content} />
            ))}

            {loading && (
              <div className="flex justify-start mb-2">
                <div className="bg-rm-surface2 rounded-rm">
                  <TypingDots />
                </div>
              </div>
            )}

            {error && (
              <div className="text-rm-pink text-xs font-mono mt-2 px-1">{error}</div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="flex items-end gap-2 px-3 py-3 border-t border-rm-border flex-shrink-0">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKey}
              rows={1}
              placeholder="Ask about candidates, jobs, onboarding…"
              className="flex-1 resize-none text-sm border border-rm-border rounded-rm px-3 py-2 focus:outline-none focus:border-rm-purple text-rm-text placeholder:text-rm-muted font-sans"
              style={{ maxHeight: '96px', overflowY: 'auto' }}
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || loading}
              className="w-9 h-9 rounded-rm bg-rm-purple hover:bg-rm-purple/80 disabled:opacity-40 text-white flex items-center justify-center flex-shrink-0 transition-colors"
            >
              {loading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
