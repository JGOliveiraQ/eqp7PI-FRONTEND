import { useState } from 'react';
import { Bell, Send } from 'lucide-react';
import { adminEnviarNotificacaoGeral } from '../services/api';

export default function AdminNotifications() {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [destinatarios, setDestinatarios] = useState('todos');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const response = await adminEnviarNotificacaoGeral({ titulo, descricao, destinatarios });
      setMessage(response.message || 'Notificação enviada.');
      setTitulo('');
      setDescricao('');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Não foi possível enviar a notificação.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center gap-2">
        <Bell size={18} className="text-[#078653]" />
        <h2 className="text-[14px] font-extrabold text-[#172720]">Enviar notificação geral</h2>
      </div>
      <form onSubmit={submit} className="space-y-4 rounded-[24px] bg-white p-5 shadow-[0_3px_12px_rgba(14,47,35,0.035)]">
        <label className="form-label">Título
          <input required value={titulo} onChange={(event) => setTitulo(event.target.value)} className="form-input" maxLength={120} />
        </label>
        <label className="form-label">Mensagem
          <textarea required value={descricao} onChange={(event) => setDescricao(event.target.value)} className="form-input min-h-24" maxLength={500} />
        </label>
        <label className="form-label">Destinatários
          <select value={destinatarios} onChange={(event) => setDestinatarios(event.target.value)} className="form-input">
            <option value="todos">Todos (pacientes e médicos)</option>
            <option value="pacientes">Somente pacientes</option>
            <option value="medicos">Somente médicos</option>
          </select>
        </label>
        {error && <p role="alert" className="rounded-xl bg-[#fff0f0] p-3 text-[12px] font-semibold text-[#c22920]">{error}</p>}
        {message && <p className="rounded-xl bg-[#eaf8f0] p-3 text-[12px] font-semibold text-[#078653]">{message}</p>}
        <button disabled={saving} className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#0ba561] text-[13px] font-extrabold text-white disabled:opacity-60">
          {saving ? 'Enviando...' : 'Enviar notificação'}
        </button>
      </form>
      <p className="text-[10px] leading-4 text-[#7a8781]">As notificações são salvas no banco e enviadas por push quando o dispositivo estiver inscrito.</p>
    </div>
  );
}