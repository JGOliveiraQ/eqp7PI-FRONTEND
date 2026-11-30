import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, MessageCircle, Sparkles, ChevronRight, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { PatientFrame } from './PatientPortal';
import { getSupportMessages, sendSupportMessage, suggestSupportSolutions } from '../services/api';

const dateTime = (value) => new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export default function SupportChat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [aiOpen, setAiOpen] = useState(true);
  const messagesRef = useRef(null);
  const analyzedRef = useRef(-1);

  const chamado = data?.chamado;
  const mensagens = data?.mensagens || [];

  const load = useCallback(async () => {
    try {
      const response = await getSupportMessages(id);
      setData(response);
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Não foi possível carregar o atendimento.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadSuggestions = useCallback(async () => {
    setLoadingSuggestions(true);
    try {
      const response = await suggestSupportSolutions(id);
      setSuggestions(response.orientacoes || []);
    } catch {
      setSuggestions([]);
    } finally {
      setLoadingSuggestions(false);
    }
  }, [id]);

  useEffect(() => {
    load();
    const interval = window.setInterval(load, 4000);
    return () => window.clearInterval(interval);
  }, [load]);

  useEffect(() => {
    const area = messagesRef.current;
    if (area) area.scrollTop = area.scrollHeight;
  }, [data?.mensagens?.length]);

  useEffect(() => {
    if (!data) return;
    if (mensagens.length === analyzedRef.current) return;
    analyzedRef.current = mensagens.length;
    loadSuggestions();
  }, [data, mensagens.length, loadSuggestions]);

  const send = async (event) => {
    event.preventDefault();
    const message = text.trim();
    if (!message || sending) return;
    setSending(true);
    setText('');
    try {
      await sendSupportMessage(id, message);
      await load();
    } catch (requestError) {
      setText(message);
      setError(requestError.response?.data?.message || 'Não foi possível enviar a mensagem.');
    } finally {
      setSending(false);
    }
  };

  return (
    <PatientFrame title="Atendimento de suporte" back="/ajuda" bare>
      <main className="chat-screen flex min-h-0 w-full flex-1 flex-col bg-white">
        <header className="chat-header relative shrink-0 border-b border-[#e9f0ec] bg-white">
          <div className="relative z-10 mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-3 sm:px-6 sm:py-4">
            <Link aria-label="Voltar" to="/ajuda" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#13251f] transition hover:bg-[#edf8f2]">
              <ArrowLeft size={20} />
            </Link>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-[16px] font-extrabold tracking-[-0.02em] text-[#14251f] sm:text-[17px]">{chamado?.assunto || 'Atendimento de suporte'}</h1>
              <p className="mt-0.5 text-[11px] font-medium text-[#0f8b5f]">
                {chamado?.status || 'Carregando...'}{chamado?.createdAt ? ` · Aberto em ${dateTime(chamado.createdAt)}` : ''}
              </p>
            </div>
          </div>
        </header>

        <div ref={messagesRef} className="chat-messages min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="chat-messages-inner mx-auto w-full max-w-3xl space-y-3 px-4 py-4 sm:px-6 sm:py-6">
            {loading ? (
              <div className="flex min-h-24 items-center justify-center text-[#078653]">Carregando...</div>
            ) : mensagens.length ? (
              mensagens.map((mensagem) => {
                const mine = mensagem.remetenteTipo === 'paciente';
                return (
                  <div key={mensagem._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[12px] leading-5 ${mine ? 'rounded-tr-sm bg-[#0ba561] text-white' : 'rounded-tl-sm bg-[#f4faf7] text-[#25362f]'}`}>
                      <p className="whitespace-pre-wrap">{mensagem.texto}</p>
                      <p className={`mt-1 text-[9px] ${mine ? 'text-white/70' : 'text-[#7a8781]'}`}>{dateTime(mensagem.createdAt)}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-2xl border border-dashed border-[#cfe0d7] p-5 text-center">
                <p className="text-[12px] text-[#66756f]">Envie uma mensagem para iniciar a conversa com a equipe.</p>
              </div>
            )}
          </div>
        </div>

        {error && <p role="alert" className="mx-auto w-full max-w-3xl px-4 py-2 text-[12px] font-semibold text-[#c22920] sm:px-6">{error}</p>}

        <div className="chat-footer shrink-0 border-t border-[#e9f0ec] bg-white">
          <div className="chat-footer-inner mx-auto w-full max-w-3xl px-4 py-3 sm:px-6">
            {aiOpen ? (
              <div className="rounded-2xl border border-[#dcebe2] bg-gradient-to-br from-[#f2faf6] to-white p-3 sm:p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#0ba561] text-white shadow-[0_6px_14px_rgba(5,132,79,.22)]">
                      <Sparkles size={16} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12px] font-extrabold text-[#14251f]">Assistente de IA</p>
                      <p className="text-[10px] text-[#66756f]">Sugestões para resolver seu problema</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAiOpen(false)}
                    aria-label="Ocultar assistente de IA"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#dcebe2] bg-white text-[#66756f] transition hover:bg-[#f4faf7]"
                  >
                    <X size={16} />
                  </button>
                </div>

                {loadingSuggestions && (
                  <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#dcebe2] bg-white/80 p-3">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#b8e5cb] border-t-[#0ba561]" />
                    <p className="text-[11px] text-[#66756f]">Analisando seu atendimento...</p>
                  </div>
                )}

                {!loadingSuggestions && suggestions.length === 0 && (
                  <div className="mt-3 rounded-xl border border-dashed border-[#cfe0d7] bg-white/70 p-3 text-center">
                    <p className="text-[11px] text-[#66756f]">A IA está preparando sugestões para você.</p>
                  </div>
                )}

                {!loadingSuggestions && suggestions.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {suggestions.map((item, index) => (
                      <div
                        key={index}
                        className="flex w-full items-start gap-3 rounded-xl border border-[#dcebe2] bg-white p-3"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#e5f5e9] text-[10px] font-extrabold text-[#078653]">{index + 1}</span>
                        <span className="min-w-0 flex-1 text-[11px] leading-5 text-[#44534d]">{item}</span>
                      </div>
                    ))}
                    <p className="pt-1 text-[9px] text-[#7a8781]">Sugestões apenas para consulta.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setAiOpen(true)}
                  aria-label="Mostrar assistente de IA"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0ba561] text-white shadow-[0_6px_14px_rgba(5,132,79,.28)] transition hover:bg-[#078c52]"
                >
                  <Sparkles size={18} />
                </button>
              </div>
            )}

            <form onSubmit={send} className="mt-3 flex gap-2">
              <input
                value={text}
                onChange={(event) => setText(event.target.value)}
                disabled={chamado?.status === 'Concluído'}
                placeholder={chamado?.status === 'Concluído' ? 'Atendimento concluído' : 'Digite sua mensagem...'}
                className="min-h-[48px] min-w-0 flex-1 rounded-xl border border-[#dfe8e3] px-3 text-[12px] outline-none focus:border-[#0ba561] disabled:cursor-not-allowed disabled:bg-[#f4f6f5]"
              />
              <button
                type="submit"
                disabled={sending || !text.trim() || chamado?.status === 'Concluído'}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0ba561] text-white disabled:opacity-50"
                aria-label="Enviar mensagem"
              >
                {sending ? <span className="text-[10px] font-bold">...</span> : <Send size={18} />}
              </button>
            </form>
            {chamado?.status === 'Concluído' && (
              <p className="mt-3 text-[10px] leading-4 text-[#7a8781]">Este atendimento foi concluído. Abra um novo atendimento se precisar de mais ajuda.</p>
            )}
          </div>
        </div>
      </main>
    </PatientFrame>
  );
}