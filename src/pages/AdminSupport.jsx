import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquare, Search, CheckCircle2, Clock3, Send } from 'lucide-react';
import {
  adminListSupportTickets,
  adminGetSupportMessages,
  adminSendSupportMessage,
  adminConcludeSupportTicket,
  adminAssistSupportTicket,
} from '../services/api';

const dateTime = (value) => new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const statusOptions = ['Todos', 'Aguardando atendimento', 'Em atendimento', 'Concluído'];

export default function AdminSupport() {
  const [tickets, setTickets] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const messagesRef = useRef(null);

  const loadTickets = useCallback(async () => {
    try {
      const response = await adminListSupportTickets({
        status: statusFilter === 'Todos' ? '' : statusFilter,
        busca: search,
      });
      setTickets(response.chamados || []);
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Não foi possível carregar os atendimentos.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  const loadMessages = useCallback(async (id) => {
    if (!id) return;
    try {
      const response = await adminGetSupportMessages(id);
      setSelectedTicket(response.chamado);
      setMessages(response.mensagens || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Não foi possível carregar a conversa.');
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    loadTickets();
    const interval = window.setInterval(loadTickets, 8000);
    return () => window.clearInterval(interval);
  }, [loadTickets]);

  useEffect(() => {
    if (!selectedId) return;
    setAiResult(null);
    loadMessages(selectedId);
    const interval = window.setInterval(() => loadMessages(selectedId), 4000);
    return () => window.clearInterval(interval);
  }, [selectedId, loadMessages]);

  useEffect(() => {
    const area = messagesRef.current;
    if (area) area.scrollTop = area.scrollHeight;
  }, [messages.length]);

  const loadAi = async () => {
    if (!selectedId) return;
    setLoadingAi(true);
    setError('');
    try {
      const response = await adminAssistSupportTicket(selectedId);
      setAiResult(response);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Não foi possível gerar a assistência da IA.');
    } finally {
      setLoadingAi(false);
    }
  };
  const send = async (event) => {
    event.preventDefault();
    const message = text.trim();
    if (!message || sending || !selectedId) return;
    setSending(true);
    setText('');
    try {
      await adminSendSupportMessage(selectedId, message);
      await loadMessages(selectedId);
      await loadTickets();
    } catch (requestError) {
      setText(message);
      setError(requestError.response?.data?.message || 'Não foi possível enviar a mensagem.');
    } finally {
      setSending(false);
    }
  };

  const conclude = async () => {
    if (!selectedId) return;
    try {
      await adminConcludeSupportTicket(selectedId);
      await loadMessages(selectedId);
      await loadTickets();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Não foi possível concluir o atendimento.');
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
      <section className="rounded-[24px] bg-white p-4 shadow-[0_3px_12px_rgba(14,47,35,0.035)] sm:p-5">
        <div className="flex items-center gap-2">
          <MessageSquare size={18} className="text-[#078653]" />
          <h2 className="text-[14px] font-extrabold text-[#172720]">Atendimentos de Suporte</h2>
        </div>
        <div className="mt-4 flex flex-col gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#83918c]" size={16} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar cliente, e-mail ou assunto" className="w-full rounded-xl border border-[#e1e8e4] bg-[#fbfdfc] py-2.5 pl-9 pr-3 text-[12px] outline-none focus:border-[#0ba561]" />
          </div>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-xl border border-[#e1e8e4] bg-[#fbfdfc] px-3 py-2.5 text-[12px] outline-none focus:border-[#0ba561]">
            {statusOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </div>

        {error && <p role="alert" className="mt-3 rounded-xl bg-[#fff0f0] p-3 text-[11px] font-semibold text-[#c22920]">{error}</p>}

        <div className="mt-4 space-y-2">
          {loading ? (
            <p className="text-[12px] text-[#66756f]">Carregando...</p>
          ) : tickets.length ? (
            tickets.map((ticket) => (
              <button
                key={ticket._id}
                onClick={() => setSelectedId(ticket._id)}
                className={`w-full rounded-xl border p-3 text-left transition ${selectedId === ticket._id ? 'border-[#0ba561] bg-[#eaf8f0]' : 'border-[#e7ece9] bg-[#fbfdfc] hover:border-[#b8e5cb]'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <strong className="truncate text-[12px] text-[#14251f]">{ticket.pacienteId?.nome || 'Cliente'}</strong>
                  {ticket.naoLidasAdmin > 0 && <span className="rounded-full bg-[#ef4444] px-2 py-0.5 text-[9px] font-bold text-white">{ticket.naoLidasAdmin}</span>}
                </div>
                <p className="mt-1 truncate text-[10px] text-[#66756f]">{ticket.assunto || 'Atendimento de suporte'}</p>
                <div className="mt-2 flex items-center justify-between text-[9px] text-[#7a8781]">
                  <span>{ticket.status}</span>
                  <span>{dateTime(ticket.updatedAt || ticket.createdAt)}</span>
                </div>
              </button>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-[#cfe0d7] p-4 text-center">
              <p className="text-[11px] text-[#66756f]">Nenhum atendimento encontrado.</p>
            </div>
          )}
        </div>
      </section>

      <section className="flex min-h-[420px] flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_3px_12px_rgba(14,47,35,0.035)]">
        {selectedTicket ? (
          <>
            <div className="shrink-0 border-b border-[#edf1ef] p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <strong className="block text-[13px] text-[#14251f]">{selectedTicket.pacienteId?.nome || 'Cliente'}</strong>
                  <p className="mt-1 text-[10px] text-[#66756f]">{selectedTicket.pacienteId?.email || ''}</p>
                  <p className="mt-1 text-[10px] text-[#7a8781]">Aberto em {dateTime(selectedTicket.createdAt)} · {selectedTicket.status}</p>
                </div>
                {selectedTicket.status !== 'Concluído' && (
                  <div className="flex flex-wrap gap-2">
                    <button onClick={loadAi} disabled={loadingAi} className="flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[#cfe6da] px-4 text-[11px] font-extrabold text-[#078653] disabled:opacity-50">
                      {loadingAi ? 'Analisando...' : 'Assistência IA'}
                    </button>
                    <button onClick={conclude} className="flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-[#0ba561] px-4 text-[11px] font-extrabold text-white">
                      <CheckCircle2 size={15} /> Concluir atendimento
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div ref={messagesRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
              {messages.length ? (
                messages.map((mensagem) => {
                  const admin = mensagem.remetenteTipo === 'admin';
                  return (
                    <div key={mensagem._id} className={`flex ${admin ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[12px] leading-5 ${admin ? 'rounded-tr-sm bg-[#0ba561] text-white' : 'rounded-tl-sm bg-[#f4faf7] text-[#25362f]'}`}>
                        <p className="whitespace-pre-wrap">{mensagem.texto}</p>
                        <p className={`mt-1 text-[9px] ${admin ? 'text-white/70' : 'text-[#7a8781]'}`}>{dateTime(mensagem.createdAt)}</p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-dashed border-[#cfe0d7] p-5 text-center">
                  <p className="text-[12px] text-[#66756f]">Nenhuma mensagem ainda.</p>
                </div>
              )}
            </div>

            {error && <p role="alert" className="mx-4 mb-2 rounded-xl bg-[#fff0f0] p-3 text-[11px] font-semibold text-[#c22920]">{error}</p>}

            {aiResult && (
              <div className="mx-4 mb-2 rounded-2xl border border-[#dcebe2] bg-[#f4faf7] p-4">
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-[#62716b]">Assistência da IA</p>
                <div className="mt-3 space-y-3 text-[11px] leading-5 text-[#44534d]">
                  <div><strong className="block text-[#172720]">Resumo</strong><p>{aiResult.resumo}</p></div>
                  <div><strong className="block text-[#172720]">Problema principal</strong><p>{aiResult.problemaPrincipal}</p></div>
                  <div><strong className="block text-[#172720]">Categoria sugerida:</strong> {aiResult.categoria} · <strong>Prioridade:</strong> {aiResult.prioridade}</div>
                  {aiResult.informacoesFaltantes?.length > 0 && (
                    <div><strong className="block text-[#172720]">Informações a solicitar</strong><ul className="list-disc pl-5">{aiResult.informacoesFaltantes.map((item, index) => <li key={index}>{item}</li>)}</ul></div>
                  )}
                  {aiResult.procedimentos?.length > 0 && (
                    <div><strong className="block text-[#172720]">Procedimentos sugeridos</strong><ul className="list-disc pl-5">{aiResult.procedimentos.map((item, index) => <li key={index}>{item}</li>)}</ul></div>
                  )}
                  {aiResult.respostasSugeridas?.length > 0 && (
                    <div>
                      <strong className="block text-[#172720]">Respostas sugeridas</strong>
                      <div className="mt-2 space-y-2">
                        {aiResult.respostasSugeridas.map((item, index) => (
                          <button key={index} type="button" onClick={() => setText(item)} className="block w-full rounded-xl border border-[#cfe6da] bg-white p-3 text-left text-[11px] text-[#44534d] transition hover:bg-[#edf8f2]">
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {aiResult.chamadosRelacionados?.length > 0 && (
                    <div><strong className="block text-[#172720]">Chamados relacionados</strong><ul className="list-disc pl-5">{aiResult.chamadosRelacionados.map((item) => <li key={item._id}>{item.paciente} — {item.assunto} ({item.status})</li>)}</ul></div>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={send} className="shrink-0 border-t border-[#edf1ef] p-4 sm:p-5">
              <div className="flex gap-2">
                <input
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  disabled={selectedTicket.status === 'Concluído'}
                  placeholder={selectedTicket.status === 'Concluído' ? 'Atendimento concluído' : 'Responder ao cliente...'}
                  className="min-h-[48px] min-w-0 flex-1 rounded-xl border border-[#dfe8e3] px-3 text-[12px] outline-none focus:border-[#0ba561] disabled:cursor-not-allowed disabled:bg-[#f4f6f5]"
                />
                <button
                  type="submit"
                  disabled={sending || !text.trim() || selectedTicket.status === 'Concluído'}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0ba561] text-white disabled:opacity-50"
                  aria-label="Enviar resposta"
                >
                  {sending ? <span className="text-[10px] font-bold">...</span> : <Send size={18} />}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-6 text-center">
            <div>
              <Clock3 size={30} className="mx-auto text-[#9bb5a8]" />
              <p className="mt-3 text-[13px] font-bold text-[#25362f]">Selecione um atendimento</p>
              <p className="mt-1 text-[11px] text-[#66756f]">Escolha um chamado na lista para visualizar e responder.</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
