import './AiAura.css';

export default function AiAura({ state = 'idle' }) {
  const estado = state === 'processing' || state === 'responding' ? state : 'idle';
  return (
    <div className={`ai-aura ai-aura--${estado}`} aria-hidden="true">
      <span className="ai-aura__blob ai-aura__blob--1" />
      <span className="ai-aura__blob ai-aura__blob--2" />
      <span className="ai-aura__blob ai-aura__blob--3" />
      <span className="ai-aura__blob ai-aura__blob--4" />
      <span className="ai-aura__blob ai-aura__blob--5" />
      <span className="ai-aura__blob ai-aura__blob--6" />
      <span className="ai-aura__energy" />
      <span className="ai-aura__veil" />
    </div>
  );
}
