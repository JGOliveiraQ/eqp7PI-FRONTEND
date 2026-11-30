import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, Bot, CalendarDays, ChevronLeft, ChevronRight, CircleHelp, Clock3, Database, FileText, House, LockKeyhole, RefreshCw, Save, Scale, ShieldAlert, ShieldCheck, Smartphone, Stethoscope, Trash2, UserCheck, UserRound, Headphones } from 'lucide-react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { aplicarAcessibilidade } from '../utils/acessibilidade';
import { atualizarMeuPerfilProfissional, atualizarStatusConsulta, cadastrarDisponibilidades, getAgendaProfissional, getDetalheConsultaProfissional, getDisponibilidades, getMeuPerfilProfissional, getNotificacoes, getPacienteProfissional, marcarNotificacaoComoLida, removerDisponibilidade, salvarProntuario } from '../services/api';

const hour = (v) => new Date(v).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const fullDate = (v) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(v));
const shortDate = (v) => new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }).format(new Date(v)).replace('.', '');
const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join('').toUpperCase() || 'SR';
const age = (v) => { if (!v) return null; const birth = new Date(v); const now = new Date(); return now.getFullYear() - birth.getFullYear() - ((now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) ? 1 : 0); };
const cpf = (v = '') => v ? `***.***.***-${String(v).slice(-2)}` : 'Não informado';
const healthConditionLabels = { hipertensao: 'Hipertensão', diabetes: 'Diabetes', colesterol_alto: 'Colesterol alto', asma_bronquite: 'Asma ou bronquite', doenca_cardiaca: 'Doença cardíaca', outra_condicao: 'Outra condição' };

function Avatar({ name, photo }) { return photo ? <img src={photo} alt={`Foto de ${name}`} className="h-11 w-11 rounded-xl object-cover" /> : <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e2f5e9] text-[12px] font-extrabold text-[#078653]">{initials(name)}</span>; }
function Status({ value }) { const colors = value === 'Cancelado' ? 'bg-[#fff0f0] text-[#d92d20]' : value === 'Em andamento' ? 'bg-[#e9f2ff] text-[#2463d4]' : value === 'Concluido' ? 'bg-[#f1f3f5] text-[#65716c]' : 'bg-[#e5f6ec] text-[#078653]'; return <span className={`rounded-full px-2 py-1 text-[10px] font-extrabold ${colors}`}>{value === 'Concluido' ? 'Concluído' : value}</span>; }
function DoctorBottomNav() { const { pathname } = useLocation(); const items = [{ to: '/profissional', label: 'Início', icon: House, matches: ['/profissional'] }, { to: '/profissional/agenda', label: 'Agenda', icon: CalendarDays, matches: ['/profissional/agenda', '/profissional/consulta', '/profissional/prontuario', '/profissional/paciente'] }, { to: '/profissional/disponibilidade', label: 'Horários', icon: Clock3, matches: ['/profissional/disponibilidade'] }, { to: '/profissional/perfil', label: 'Perfil', icon: UserRound, matches: ['/profissional/perfil', '/profissional/configuracoes', '/profissional/notificacoes', '/profissional/ajuda', '/profissional/termos'] }]; return <nav aria-label="Navegação do médico" className="fixed bottom-4 left-1/2 z-30 flex w-[min(440px,calc(100%-2rem))] -translate-x-1/2 items-center justify-around rounded-2xl border border-[#e3ece6] bg-white/95 px-2 py-2 shadow-[0_12px_28px_rgba(15,50,37,.18)] backdrop-blur sm:bottom-6">{items.map(({ to, label, icon: Icon, matches }) => { const active = matches.includes(pathname); return <Link key={to} to={to} className={`flex min-w-[68px] flex-col items-center gap-1 rounded-xl px-3 py-2 text-[10px] font-bold transition ${active ? 'bg-[#e6f4ea] text-[#0f8b5f]' : 'text-[#6b7280] hover:bg-[#f4faf7] hover:text-[#0f8b5f]'}`}><Icon size={18} strokeWidth={active ? 2.6 : 2} />{label}</Link>; })}</nav>; }
function Frame({ title, back = '/profissional', action, children, whiteBg = false }) { return <div className={`doctor-page min-h-screen ${whiteBg ? 'bg-white' : 'bg-[#f7faf8]'} px-3 py-4 pb-28 sm:px-6 sm:py-7 sm:pb-28`}><main className="mx-auto w-full max-w-[960px] overflow-hidden rounded-[24px] border border-[#edf1ef] bg-white shadow-[0_14px_35px_rgba(14,47,35,0.08)]"><header className="flex min-h-[66px] items-center border-b border-[#eef1f0] px-4 sm:px-6"><Link to={back} aria-label="Voltar" className="mr-3 flex h-9 w-9 items-center justify-center rounded-lg text-[#13251f] transition hover:bg-[#edf8f2]"><ChevronLeft size={19} /></Link><h1 className="flex-1 text-[15px] font-extrabold tracking-[-0.02em] text-[#15251f] sm:text-base">{title}</h1>{action}</header>{children}</main><DoctorBottomNav /></div>; }
function Card({ children, className = '' }) { return <section className={`rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(15,48,34,.035)] ${className}`}>{children}</section>; }
function Empty({ text }) { return <p className="rounded-2xl border border-dashed border-[#d7e5dd] bg-white px-5 py-10 text-center text-[12px] text-[#67756f]">{text}</p>; }
function Notice({ children, error = false }) { return <p className={`rounded-xl p-3 text-[12px] font-medium ${error ? 'bg-[#fff0f0] text-[#bd2d25]' : 'bg-[#e5f6ec] text-[#176445]'}`}>{children}</p>; }
function Loading() { return <p className="p-10 text-center text-[12px] text-[#67756f]">Carregando informações...</p>; }
function Info({ label, value }) { return <p><span className="block text-[#77857e]">{label}</span><strong className="mt-1 block leading-5 text-[#26372f]">{value || 'Não informado'}</strong></p>; }

function useAgenda() { const [agenda, setAgenda] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const reload = useCallback(async () => { setLoading(true); try { setAgenda(await getAgendaProfissional()); setError(''); } catch (e) { setError(e.response?.data?.message || 'Não foi possível carregar a agenda.'); } finally { setLoading(false); } }, []); useEffect(() => { reload(); }, [reload]); return { agenda, loading, error, reload }; }
function AppointmentCard({ appointment }) { const navigate = useNavigate(); const patient = appointment.pacienteId || {}; return <button onClick={() => navigate(`/profissional/consulta?id=${appointment._id}`)} className="flex w-full items-center gap-3 rounded-2xl border border-[#edf1ef] bg-white p-3 text-left shadow-[0_2px_9px_rgba(15,48,34,.03)] transition hover:border-[#93dcb6]"><div className="w-[51px] shrink-0"><strong className="block text-[13px] text-[#078653]">{hour(appointment.dataHora)}</strong><span className="text-[10px] text-[#78857f]">{shortDate(appointment.dataHora)}</span></div><div className="h-9 w-px bg-[#e4ece7]" /><Avatar name={patient.nome} photo={patient.fotoUrl} /><div className="min-w-0 flex-1"><strong className="block truncate text-[13px]">{patient.nome || 'Paciente'}</strong><span className="mt-1 block truncate text-[11px] text-[#6d7b75]">{appointment.tipo} · {appointment.clinicaId?.nome || 'Clínica'}</span></div><Status value={appointment.status} /><ChevronRight size={16} className="text-[#809089]" /></button>; }
function Field({ label, value, onChange, multiline, placeholder, type = 'text' }) { return <Card><label className="form-label">{label}{multiline ? <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="form-input min-h-28 resize-y" /> : <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="form-input" />}</label></Card>; }

function Home() { const { usuario } = useAuth(); const { agenda, loading, error } = useAgenda(); const [unreadNotifications, setUnreadNotifications] = useState(0); useEffect(() => { getNotificacoes().then((data) => setUnreadNotifications(data.naoLidas || 0)).catch(() => {}); }, []); const future = agenda.filter((a) => a.status !== 'Cancelado' && new Date(a.dataHora) >= new Date()); const today = future.filter((a) => new Date(a.dataHora).toDateString() === new Date().toDateString()).length; const firstName = usuario?.nome?.replace(/^Dr(a)?\.\s*/i, '').split(' ')[0] || 'Doutor(a)'; return <div className="doctor-page min-h-screen bg-[#f7faf8] px-3 py-4 pb-28 sm:px-6 sm:py-7 sm:pb-28"><main className="mx-auto grid w-full max-w-6xl gap-5 lg:grid-cols-[minmax(0,1.25fr)_360px]"><section className="overflow-hidden rounded-[24px] bg-white shadow-[0_14px_35px_rgba(14,47,35,0.08)]"><div className="relative overflow-hidden bg-gradient-to-br from-[#27c67a] to-[#06945d] p-5 text-white sm:p-7"><div className="home-glow pointer-events-none absolute inset-0" aria-hidden="true"><span className="home-glow__light home-glow__light--1" /><span className="home-glow__light home-glow__light--2" /><span className="home-glow__light home-glow__light--3" /></div><div className="relative z-10 flex items-start justify-between"><div><p className="text-[18px] font-extrabold">Olá, Dr. {firstName}!</p><p className="mt-5 max-w-[290px] text-[13px] leading-5 text-white/90">{today ? `Você tem ${today} consulta${today === 1 ? '' : 's'} programada${today === 1 ? '' : 's'} para hoje.` : 'Você não tem consultas programadas para hoje.'}</p></div><Link to="/profissional/notificacoes" aria-label="Notificações" className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25"><Bell size={19} />{unreadNotifications > 0 && <span aria-label="Há notificações" className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full border-2 border-[#16ae68] bg-[#ef4444]" />}</Link></div></div><div className="space-y-5 p-4 sm:p-6"><section className="rounded-2xl border border-[#b8e5cb] bg-[#eaf8f0] p-4"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0ba561] text-white"><Stethoscope size={20} /></span><div><strong className="block text-[13px]">Fluxo de atendimento</strong><p className="mt-1 text-[11px] text-[#45675a]">Selecione uma consulta abaixo para ver o paciente, registrar o prontuário e concluir o atendimento.</p></div></div></section><div><h2 className="text-[16px] font-extrabold">Próximas consultas</h2><p className="mt-1 text-[12px] text-[#6c7a74]">Atendimentos confirmados e em andamento</p></div><div className="space-y-2">{loading ? <Loading /> : error ? <Notice error>{error}</Notice> : future.length ? future.slice(0, 4).map((a) => <AppointmentCard key={a._id} appointment={a} />) : <Empty text="Não há consultas futuras na sua agenda." />}</div></div></section><aside className="rounded-[24px] bg-white p-5 shadow-[0_14px_35px_rgba(14,47,35,0.08)]"><h2 className="text-[14px] font-extrabold">Resumo de atendimento</h2><div className="mt-5 grid grid-cols-2 gap-3"><Metric label="Consultas hoje" value={today} /><Metric label="Próximas" value={future.length} /></div><div className="mt-6 rounded-xl border border-[#edf1ef] p-4"><Clock3 size={18} className="text-[#078653]" /><h3 className="mt-3 text-[13px] font-extrabold">Disponibilidade</h3><p className="mt-1 text-[12px] leading-5 text-[#687770]">Gerencie seus horários pela aba Horários na navegação inferior.</p></div></aside></main><DoctorBottomNav /></div>; }
function Metric({ label, value }) { return <div className="rounded-xl bg-[#f2faf5] p-3"><strong className="block text-[21px] text-[#078653]">{value}</strong><span className="text-[10px] text-[#64726c]">{label}</span></div>; }

function Agenda() { const { agenda, loading, error } = useAgenda(); const [day, setDay] = useState(''); const dates = useMemo(() => [...new Set(agenda.filter((a) => a.status !== 'Cancelado').map((a) => a.dataHora.slice(0, 10)))], [agenda]); useEffect(() => { if (!day && dates[0]) setDay(dates[0]); }, [day, dates]); const appointments = agenda.filter((a) => a.dataHora.slice(0, 10) === day); return <Frame title="Agenda"><div className="mx-auto max-w-2xl p-4 sm:p-6"><div className="mb-5 flex flex-wrap gap-2">{dates.map((d) => <button key={d} onClick={() => setDay(d)} className={`date-button ${day === d ? 'selected' : ''}`}><span>{new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(new Date(`${d}T12:00:00`)).replace('.', '')}</span><strong>{new Date(`${d}T12:00:00`).getDate()}</strong><small>{new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(new Date(`${d}T12:00:00`)).replace('.', '')}</small></button>)}</div>{loading ? <Loading /> : error ? <Notice error>{error}</Notice> : appointments.length ? <div className="space-y-3">{appointments.map((a) => <AppointmentCard key={a._id} appointment={a} />)}</div> : <Empty text="Nenhuma consulta nesta data." />}</div></Frame>; }

function Availability() {
  const { usuario } = useAuth();
  const [slots, setSlots] = useState([]);
  const [dateTime, setDateTime] = useState('');
  const [tipo, setTipo] = useState('Presencial');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState('');

  const load = useCallback(async () => {
    try { setSlots(await getDisponibilidades({ profissionalId: usuario?._id })); }
    catch { setError('Não foi possível carregar seus horários disponíveis.'); }
  }, [usuario?._id]);

  useEffect(() => { if (usuario?._id) load(); }, [load, usuario?._id]);

  const submit = async (e) => {
    e.preventDefault();
    if (!dateTime) return;
    setSaving(true); setError(''); setMessage('');
    try {
      await cadastrarDisponibilidades(usuario._id, [{ dataHora: new Date(dateTime).toISOString(), tipo }]);
      setDateTime('');
      setMessage('Horário disponibilizado para pacientes.');
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Não foi possível salvar este horário.');
    } finally { setSaving(false); }
  };

  const aplicarHorarioRapido = (dia, hora) => {
    const d = new Date();
    d.setDate(d.getDate() + dia);
    d.setHours(hora, 0, 0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    setDateTime(d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(hora) + ':00');
  };

  const remove = async (slot) => {
    if (!window.confirm('Remover o horário de ' + fullDate(slot.dataHora) + ' às ' + hour(slot.dataHora) + '?')) return;
    setRemoving(slot._id); setError(''); setMessage('');
    try { await removerDisponibilidade(slot._id); setMessage('Horário removido da sua disponibilidade.'); await load(); }
    catch (requestError) { setError(requestError.response?.data?.message || 'Não foi possível remover este horário.'); }
    finally { setRemoving(''); }
  };

  return <Frame title="Minha disponibilidade"><div className="mx-auto max-w-xl space-y-4 p-4 sm:p-6">
    <Notice>Escolha um horário rápido ou informe uma data e hora. Os horários confirmados permanecem protegidos.</Notice>
    <Card>
      <h2 className="text-[14px] font-extrabold">Adicionar horário</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => aplicarHorarioRapido(1, 9)} className="rounded-full border border-[#d7e2dd] bg-[#f7faf8] px-3 py-2 text-[11px] font-bold text-[#0f8b5f]">Amanhã 09:00</button>
        <button type="button" onClick={() => aplicarHorarioRapido(1, 14)} className="rounded-full border border-[#d7e2dd] bg-[#f7faf8] px-3 py-2 text-[11px] font-bold text-[#0f8b5f]">Amanhã 14:00</button>
        <button type="button" onClick={() => aplicarHorarioRapido(1, 19)} className="rounded-full border border-[#d7e2dd] bg-[#f7faf8] px-3 py-2 text-[11px] font-bold text-[#0f8b5f]">Amanhã 19:00</button>
      </div>
      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="form-label">Data e hora<input required min={new Date().toISOString().slice(0, 16)} type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} className="form-input" /></label>
        <label className="form-label">Tipo<select value={tipo} onChange={(e) => setTipo(e.target.value)} className="form-input"><option>Presencial</option><option>Telemedicina</option></select></label>
        <button disabled={saving || !dateTime} className="flex min-h-[48px] items-center justify-center rounded-xl bg-[#0ba561] text-[12px] font-extrabold text-white disabled:opacity-50 sm:col-span-2">{saving ? 'Salvando...' : 'Adicionar horário'}</button>
      </form>
    </Card>
    {message && <Notice>{message}</Notice>}
    {error && <Notice error>{error}</Notice>}
    <div><h2 className="mb-3 text-[14px] font-extrabold">Horários abertos</h2>{slots.length ? <div className="space-y-2">{slots.map((slot) => <Card key={slot._id} className="flex items-center gap-3"><Clock3 size={18} className="text-[#078653]" /><div className="min-w-0 flex-1"><strong className="block text-[12px]">{fullDate(slot.dataHora)} às {hour(slot.dataHora)}</strong><span className="text-[11px] text-[#697770]">{slot.tipo}</span></div><button onClick={() => remove(slot)} disabled={removing === slot._id} aria-label="Remover horário" className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#f5b7b1] text-[#d92d20] transition hover:bg-[#fff5f4] disabled:opacity-50"><Trash2 size={15} /></button></Card>)}</div> : <Empty text="Você ainda não cadastrou horários livres." />}</div>
  </div></Frame>;
}


function Consultation() { const [params] = useSearchParams(); const navigate = useNavigate(); const id = params.get('id'); const [data, setData] = useState(null); const [error, setError] = useState(''); const [saving, setSaving] = useState(false); const load = useCallback(async () => { try { setData(await getDetalheConsultaProfissional(id)); } catch (e) { setError(e.response?.data?.message || 'Não foi possível carregar a consulta.'); } }, [id]); useEffect(() => { if (id) load(); }, [id, load]); if (error) return <Frame title="Detalhe da consulta" back="/profissional/agenda"><div className="p-5"><Notice error>{error}</Notice></div></Frame>; if (!data) return <Frame title="Detalhe da consulta" back="/profissional/agenda"><Loading /></Frame>; const { agendamento, prontuario } = data; const patient = agendamento.pacienteId; const update = async (status) => { setSaving(true); try { await atualizarStatusConsulta(id, status); await load(); } catch (e) { setError(e.response?.data?.message || 'Não foi possível atualizar a consulta.'); } finally { setSaving(false); } }; const nextAction = agendamento.status === 'Confirmado' ? ['Iniciar consulta', 'Em andamento'] : agendamento.status === 'Em andamento' ? ['Concluir consulta', 'Concluido'] : null; return <Frame title="Detalhe da consulta" back="/profissional/agenda"><div className="mx-auto max-w-xl space-y-4 p-4 sm:p-6"><Card><div className="flex items-start gap-3"><Avatar name={patient.nome} photo={patient.fotoUrl} /><div className="flex-1"><h2 className="text-[17px] font-extrabold">{patient.nome}</h2><p className="mt-1 text-[12px] text-[#6b7973]">{age(patient.dataNascimento) ?? 'Idade não informada'} anos · {agendamento.tipo}</p></div><Status value={agendamento.status} /></div><p className="mt-4 text-[12px] font-bold text-[#078653]">{fullDate(agendamento.dataHora)} · {hour(agendamento.dataHora)}</p></Card><button onClick={() => navigate(`/profissional/paciente?id=${patient._id}`)} className="flex min-h-[48px] w-full items-center gap-3 rounded-xl border border-[#dfe8e3] bg-white px-4 text-left text-[12px] font-bold text-[#25362f]"><UserRound size={17} className="text-[#078653]" /><span className="flex-1">Ver perfil completo do paciente</span><ChevronRight size={17} className="text-[#86938e]" /></button>{prontuario?.queixaPrincipal && <Card><h3 className="text-[11px] font-extrabold uppercase tracking-wide text-[#52635b]">Queixa principal registrada</h3><p className="mt-2 text-[13px] italic text-[#53635d]">“{prontuario.queixaPrincipal}”</p></Card>}<div className="grid gap-3 sm:grid-cols-2"><button onClick={() => navigate(`/profissional/prontuario?id=${id}`)} className="min-h-[48px] rounded-xl border border-[#0ba561] bg-white text-[12px] font-extrabold text-[#078653]">{prontuario ? 'Editar prontuário' : 'Abrir prontuário'}</button>{nextAction ? <button disabled={saving} onClick={() => update(nextAction[1])} className="min-h-[48px] rounded-xl bg-[#0ba561] text-[12px] font-extrabold text-white">{nextAction[0]}</button> : <button disabled className="min-h-[48px] rounded-xl bg-[#e5f6ec] text-[12px] font-extrabold text-[#078653]">Consulta concluída</button>}</div></div></Frame>; }

function Record() { const [params] = useSearchParams(); const id = params.get('id'); const [data, setData] = useState(null); const [form, setForm] = useState({ queixaPrincipal: '', anamnese: '', hipoteseDiagnostica: '', conduta: '', retornoEmDias: '' }); const [message, setMessage] = useState(''); const [error, setError] = useState(''); useEffect(() => { getDetalheConsultaProfissional(id).then((res) => { setData(res); if (res.prontuario) setForm({ queixaPrincipal: res.prontuario.queixaPrincipal || '', anamnese: res.prontuario.anamnese || '', hipoteseDiagnostica: res.prontuario.hipoteseDiagnostica || '', conduta: res.prontuario.conduta || '', retornoEmDias: res.prontuario.retornoEmDias || '' }); }).catch((e) => setError(e.response?.data?.message || 'Não foi possível abrir o prontuário.')); }, [id]); const save = async (e) => { e.preventDefault(); try { await salvarProntuario(id, { ...form, retornoEmDias: form.retornoEmDias ? Number(form.retornoEmDias) : null }); setMessage('Prontuário salvo com sucesso.'); } catch (requestError) { setError(requestError.response?.data?.message || 'Não foi possível salvar o prontuário.'); } }; if (error) return <Frame title="Prontuário" back={`/profissional/consulta?id=${id}`}><div className="p-5"><Notice error>{error}</Notice></div></Frame>; if (!data) return <Frame title="Prontuário" back={`/profissional/consulta?id=${id}`}><Loading /></Frame>; return <Frame title="Prontuário" back={`/profissional/consulta?id=${id}`}><form onSubmit={save} className="mx-auto max-w-xl space-y-4 p-4 sm:p-6"><Card><div className="flex items-center gap-3"><Avatar name={data.agendamento.pacienteId.nome} photo={data.agendamento.pacienteId.fotoUrl} /><div><strong className="block text-[13px]">{data.agendamento.pacienteId.nome}</strong><span className="text-[11px] text-[#687770]">Consulta em {fullDate(data.agendamento.dataHora)} às {hour(data.agendamento.dataHora)}</span></div></div></Card><Field label="Queixa principal" value={form.queixaPrincipal} onChange={(v) => setForm({ ...form, queixaPrincipal: v })} /><Field label="Anamnese" multiline value={form.anamnese} onChange={(v) => setForm({ ...form, anamnese: v })} placeholder="Descreva a história clínica e evolução." /><Field label="Hipótese diagnóstica (CID-10)" value={form.hipoteseDiagnostica} onChange={(v) => setForm({ ...form, hipoteseDiagnostica: v })} placeholder="Ex.: M54.5 — Lombalgia" /><Field label="Conduta / Prescrição" multiline value={form.conduta} onChange={(v) => setForm({ ...form, conduta: v })} placeholder="Medicamentos, exames, orientações ou encaminhamentos." /><Card><label className="form-label">Retorno em<select value={form.retornoEmDias} onChange={(e) => setForm({ ...form, retornoEmDias: e.target.value })} className="form-input"><option value="">Sem retorno definido</option><option value="15">15 dias</option><option value="30">30 dias</option><option value="60">60 dias</option><option value="90">90 dias</option></select></label></Card>{message && <Notice>{message}</Notice>}{error && <Notice error>{error}</Notice>}<button className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#0ba561] text-[13px] font-extrabold text-white"><Save size={17} />Salvar prontuário</button></form></Frame>; }

function Patient() { const [params] = useSearchParams(); const navigate = useNavigate(); const id = params.get('id'); const [data, setData] = useState(null); const [error, setError] = useState(''); useEffect(() => { getPacienteProfissional(id).then(setData).catch((e) => setError(e.response?.data?.message || 'Não foi possível carregar este paciente.')); }, [id]); if (error) return <Frame title="Perfil do paciente" back="/profissional/agenda"><div className="p-5"><Notice error>{error}</Notice></div></Frame>; if (!data) return <Frame title="Perfil do paciente" back="/profissional/agenda"><Loading /></Frame>; const { paciente, consultas } = data; const health = paciente.dadosSaude; const conditions = health?.condicoesConhecidas?.map((item) => healthConditionLabels[item] || item) || []; const symptomLabels = { cansaco: 'Cansaço excessivo', febre: 'Febre', dor_cabeca: 'Dor de cabeça', falta_ar: 'Falta de ar', sintomas_digestivos: 'Sintomas digestivos' }; const symptoms = health?.sintomasRecentes?.filter((item) => item !== 'nenhum_sintoma').map((item) => symptomLabels[item] || item) || []; const responseLabel = (value) => value === 'sim' ? 'Sim' : value === 'nao' ? 'Não' : value === 'nao_sei' ? 'Não informado' : 'Não informado'; return <Frame title="Perfil do paciente" back="/profissional/agenda"><div className="mx-auto max-w-xl space-y-4 p-4 sm:p-6"><Card><div className="flex gap-3"><Avatar name={paciente.nome} photo={paciente.fotoUrl} /><div className="flex-1"><h2 className="text-[18px] font-extrabold">{paciente.nome}</h2><p className="mt-1 text-[12px] text-[#6b7973]">{age(paciente.dataNascimento) ?? 'Idade não informada'} anos</p><a className="mt-4 flex min-h-[40px] items-center justify-center rounded-xl bg-[#e5f6ec] px-5 text-[12px] font-bold text-[#078653]" href={`tel:${paciente.telefone?.replace(/\D/g, '')}`}>Ligar</a></div></div></Card><Card><h3 className="text-[11px] font-extrabold uppercase tracking-wide text-[#52635b]">Dados de contato</h3><div className="mt-4 grid gap-3 text-[12px] sm:grid-cols-2"><Info label="CPF" value={cpf(paciente.cpf)} /><Info label="Telefone" value={paciente.telefone} /><Info label="E-mail" value={paciente.email} /><Info label="Nascimento" value={paciente.dataNascimento ? fullDate(paciente.dataNascimento) : ''} /></div></Card>{health && <Card><h3 className="text-[11px] font-extrabold uppercase tracking-wide text-[#52635b]">Informações de saúde declaradas</h3>{conditions.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{conditions.map((condition) => <span key={condition} className="rounded-full bg-[#fff0f0] px-2.5 py-1 text-[11px] font-bold text-[#bd2d25]">{condition}</span>)}</div>}{health.outraCondicao && <p className="mt-3 text-[12px] text-[#53635d]">{health.outraCondicao}</p>}<div className="mt-4 grid gap-3 text-[12px] sm:grid-cols-2"><Info label="Uso de medicação contínua" value={responseLabel(health.usoMedicacaoContinua)} /><Info label="Alergias a medicamentos" value={responseLabel(health.alergiasMedicamentos)} /></div>{symptoms.length > 0 && <p className="mt-4 text-[12px] text-[#53635d]"><strong>Sintomas recentes:</strong> {symptoms.join(', ')}.</p>}</Card>}<div><h3 className="mb-3 text-[14px] font-extrabold">Histórico com você</h3>{consultas.length ? <div className="space-y-2">{consultas.map((a) => <button key={a._id} onClick={() => navigate(`/profissional/consulta?id=${a._id}`)} className="flex w-full items-center gap-3 rounded-xl border border-[#edf1ef] bg-white p-3 text-left"><div className="flex-1"><strong className="block text-[12px]">{fullDate(a.dataHora)} às {hour(a.dataHora)}</strong><span className="mt-1 block text-[11px] text-[#6d7b75]">{a.tipo}</span></div><Status value={a.status} /><ChevronRight size={16} className="text-[#809089]" /></button>)}</div> : <Empty text="Não há consultas registradas." />}</div></div></Frame>; }

function Notifications() { const [items, setItems] = useState([]); const [loading, setLoading] = useState(true); const navigate = useNavigate(); useEffect(() => { getNotificacoes().then(({ notificacoes }) => setItems(notificacoes)).finally(() => setLoading(false)); }, []); const open = async (item) => { try { if (!item.lidaEm) await marcarNotificacaoComoLida(item._id); } finally { navigate(item.link); } }; return <Frame title="Notificações"><div className="mx-auto max-w-xl p-4 sm:p-6">{loading ? <Loading /> : items.length ? <Card className="divide-y divide-[#edf1ef] p-0">{items.map((item) => <button key={item._id} onClick={() => open(item)} className="flex w-full gap-3 px-4 py-4 text-left"><span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${item.lidaEm ? 'bg-[#d2ddd7]' : 'bg-[#0ba561]'}`} /><span><strong className="block text-[13px]">{item.titulo}</strong><span className="mt-1 block text-[12px] leading-5 text-[#687770]">{item.descricao}</span></span></button>)}</Card> : <Empty text="Você não tem notificações no momento." />}</div></Frame>; }

function MeuPerfilProfissional() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { getMeuPerfilProfissional().then(setProfile).catch(() => setError('Não foi possível carregar seu perfil.')); }, []);
  if (!profile) return <Frame title="Meu perfil" whiteBg><Loading /></Frame>;
  return <Frame title="Meu perfil" whiteBg><div className="mx-auto max-w-[600px] bg-white p-4 sm:p-6"><section className="overflow-hidden rounded-2xl bg-white shadow-[0_3px_12px_rgba(14,47,35,0.035)]"><div className="p-5"><div className="flex items-center gap-4"><Avatar name={profile.nome} photo={profile.fotoUrl} /><div className="min-w-0"><h2 className="truncate text-[18px] font-extrabold">{profile.nome}</h2><p className="mt-1 truncate text-[12px] text-[#66756f]">{profile.email}</p><span className="mt-2 inline-flex rounded-full bg-[#e5f6ec] px-2.5 py-1 text-[11px] font-bold text-[#078653]">Profissional</span></div></div><div className="mt-6 rounded-xl border border-[#edf1ef] px-4 py-3"><h3 className="text-[10px] font-extrabold uppercase tracking-wide text-[#62716b]">Dados profissionais</h3><div className="mt-3 grid gap-3 text-[12px] sm:grid-cols-2"><Info label="Nome completo" value={profile.nome} /><Info label="CRM" value={'CRM/PE ' + profile.crm} /><Info label="Especialidade" value={profile.especialidade} /><Info label="Clínica" value={profile.clinicaId?.nome} /></div></div></div><div className="border-t border-[#edf1ef]"><button onClick={() => navigate('/profissional/configuracoes')} className="flex w-full items-center gap-3 border-b border-[#edf1ef] px-4 py-4 text-left text-[12px] font-bold text-[#25362f]"><ShieldCheck size={16} className="text-[#078653]" /><span className="flex-1">Configurações</span><ChevronRight size={16} className="text-[#86938e]" /></button><button onClick={() => navigate('/profissional/ajuda')} className="flex w-full items-center gap-3 border-b border-[#edf1ef] px-4 py-4 text-left text-[12px] font-bold text-[#25362f]"><CircleHelp size={16} className="text-[#078653]" /><span className="flex-1">Ajuda e suporte</span><ChevronRight size={16} className="text-[#86938e]" /></button><button onClick={() => navigate('/profissional/termos')} className="flex w-full items-center gap-3 px-4 py-4 text-left text-[12px] font-bold text-[#25362f]"><FileText size={16} className="text-[#078653]" /><span className="flex-1">Termos de uso</span><ChevronRight size={16} className="text-[#86938e]" /></button></div><div className="space-y-2 p-4"><button onClick={() => navigate('/profissional/configuracoes')} className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#0ba561] text-[13px] font-extrabold text-white shadow-[0_7px_12px_rgba(5,132,79,.24)]">Editar informações</button><button onClick={logout} className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-[#ef4444] bg-white text-[13px] font-extrabold text-[#d92d20]">Sair da conta</button></div>{error && <p className="px-4 pb-4 text-[12px] font-semibold text-[#c22920]">{error}</p>}</section></div></Frame>;
}


function ConfiguracoesProfissional() {
  const { logout, atualizarUsuarioLocal, usuario } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [privacidade, setPrivacidade] = useState({
    ocultarDetalhesNotificacoes: false,
    notificacoesAgendamento: true,
    lembretesConsulta: true,
    notificacoesSuporte: true,
  });
  const [acessibilidade, setAcessibilidade] = useState({ temaEscuro: false, modoVisao: 'padrao' });
  const [saving, setSaving] = useState('');


  useEffect(() => {
    getMeuPerfilProfissional().then((p) => {
      setProfile(p);
      setForm({ nome: p.nome, email: p.email, bio: p.bio || '', atendeTelemedicina: p.atendeTelemedicina });
      if (p.preferenciasPrivacidade) setPrivacidade({ ocultarDetalhesNotificacoes: false, notificacoesAgendamento: true, lembretesConsulta: true, notificacoesSuporte: true, ...p.preferenciasPrivacidade });
      if (p.preferenciasAcessibilidade) setAcessibilidade({ temaEscuro: false, modoVisao: 'padrao', ...p.preferenciasAcessibilidade });
    }).catch(() => setError('Não foi possível carregar seu perfil.'));
  }, []);

  const salvar = async (payload, key, texto) => {
    setSaving(key);
    setError('');
    setMessage('');
    try {
      const response = await atualizarMeuPerfilProfissional(payload);
      setProfile(response.profissional);
      const atualizado = { ...response.profissional, tipo: 'MEDICO' };
      atualizarUsuarioLocal(atualizado);
      aplicarAcessibilidade(atualizado);
      setMessage(texto);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Não foi possível salvar.');
    } finally {
      setSaving('');
    }
  };

  const save = (e) => { e.preventDefault(); salvar(form, 'perfil', 'Perfil profissional atualizado.'); setEditing(false); };
  const alternarPrivacidade = (chave) => { const novo = { ...privacidade, [chave]: !privacidade[chave] }; setPrivacidade(novo); salvar({ preferenciasPrivacidade: novo }, 'privacidade', 'Preferência salva.'); };
  const alternarAcessibilidade = (novo) => { setAcessibilidade(novo); salvar({ preferenciasAcessibilidade: novo }, 'acessibilidade', 'Preferência salva.'); };

  if (!profile) return <Frame title="Configurações" whiteBg><Loading /></Frame>;
  return <Frame title="Configurações" whiteBg><div className="mx-auto max-w-[600px] bg-white p-4 sm:p-6"><div className="space-y-4">
    <section className="overflow-hidden rounded-2xl bg-white shadow-[0_3px_12px_rgba(14,47,35,0.035)]">
      {editing ? <form onSubmit={save} className="p-5"><h2 className="text-[14px] font-extrabold">Editar dados profissionais</h2><div className="mt-4 space-y-4"><Field label="Nome" value={form.nome} onChange={(v) => setForm({ ...form, nome: v })} /><Field label="E-mail" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} /><Field label="Apresentação profissional" multiline value={form.bio} onChange={(v) => setForm({ ...form, bio: v })} /><label className="flex items-center justify-between rounded-xl border border-[#edf1ef] p-4 text-[12px] font-bold"><span>Atende por telemedicina</span><input checked={Boolean(form.atendeTelemedicina)} onChange={(e) => setForm({ ...form, atendeTelemedicina: e.target.checked })} type="checkbox" className="h-5 w-5 accent-[#0ba561]" /></label></div><div className="mt-5 space-y-2"><button className="min-h-[48px] w-full rounded-xl bg-[#0ba561] text-[12px] font-extrabold text-white">Salvar alterações</button><button type="button" onClick={() => setEditing(false)} className="min-h-[48px] w-full rounded-xl border border-[#dce6e0] bg-white text-[12px] font-extrabold">Cancelar</button></div></form> : <>
        <div className="p-5"><div className="flex items-center gap-4"><Avatar name={profile.nome} photo={profile.fotoUrl} /><div className="min-w-0"><h2 className="truncate text-[18px] font-extrabold">{profile.nome}</h2><p className="mt-1 truncate text-[12px] text-[#66756f]">{profile.email}</p><span className="mt-2 inline-flex rounded-full bg-[#e5f6ec] px-2.5 py-1 text-[11px] font-bold text-[#078653]">Profissional</span></div></div><div className="mt-6 rounded-xl border border-[#edf1ef] px-4 py-3"><h3 className="text-[10px] font-extrabold uppercase tracking-wide text-[#62716b]">Dados profissionais</h3><div className="mt-3 grid gap-3 text-[12px] sm:grid-cols-2"><Info label="Especialidade" value={profile.especialidade} /><Info label="CRM" value={'CRM/PE ' + profile.crm} /><Info label="Clínica" value={profile.clinicaId?.nome} /><Info label="Telemedicina" value={profile.atendeTelemedicina ? 'Disponível' : 'Não disponível'} /></div></div></div>
        <div className="space-y-2 border-t border-[#edf1ef] p-4"><button onClick={() => setEditing(true)} className="min-h-[48px] w-full rounded-xl bg-[#0ba561] text-[12px] font-extrabold text-white">Editar perfil profissional</button></div>
      </>}
    </section>

    <section className="overflow-hidden rounded-2xl bg-white p-5 shadow-[0_3px_12px_rgba(14,47,35,0.035)]"><h2 className="text-[14px] font-extrabold">Privacidade e segurança</h2><ProfToggle label="Ocultar detalhes nas notificações" description="Mostra apenas um aviso na tela bloqueada." checked={privacidade.ocultarDetalhesNotificacoes} saving={saving === 'privacidade'} onClick={() => alternarPrivacidade('ocultarDetalhesNotificacoes')} /><ProfToggle label="Notificações de agendamento" description="Receba avisos de novas consultas na sua agenda." checked={privacidade.notificacoesAgendamento} saving={saving === 'privacidade'} onClick={() => alternarPrivacidade('notificacoesAgendamento')} /><ProfToggle label="Lembretes de consulta" description="Receba um lembrete uma hora antes do atendimento." checked={privacidade.lembretesConsulta} saving={saving === 'privacidade'} onClick={() => alternarPrivacidade('lembretesConsulta')} /><ProfToggle label="Notificações do suporte" description="Receba respostas da equipe administrativa." checked={privacidade.notificacoesSuporte} saving={saving === 'privacidade'} onClick={() => alternarPrivacidade('notificacoesSuporte')} /></section>

    <section className="overflow-hidden rounded-2xl bg-white p-5 shadow-[0_3px_12px_rgba(14,47,35,0.035)]"><h2 className="text-[14px] font-extrabold">Acessibilidade e aparência</h2><ProfToggle label="Modo escuro" description="Aplica o tema escuro em todo o aplicativo." checked={acessibilidade.temaEscuro} saving={saving === 'acessibilidade'} onClick={() => alternarAcessibilidade({ ...acessibilidade, temaEscuro: !acessibilidade.temaEscuro })} /><div className="mt-4"><label className="form-label">Modo de visão<select value={acessibilidade.modoVisao} disabled={saving === 'acessibilidade'} onChange={(e) => alternarAcessibilidade({ ...acessibilidade, modoVisao: e.target.value })} className="form-input"><option value="padrao">Padrão</option><option value="daltonismo_vermelho_verde">Daltonismo vermelho-verde</option><option value="daltonismo_azul_amarelo">Daltonismo azul-amarelo</option><option value="baixa_visao">Baixa visão</option><option value="alto_contraste">Alto contraste</option></select></label></div></section>


    {error && <div className="rounded-xl bg-[#fff0f0] p-3 text-[12px] font-semibold text-[#c22920]">{error}</div>}
    {message && <div className="rounded-xl bg-[#eaf8f0] p-3 text-[12px] font-semibold text-[#078653]">{message}</div>}
    <button onClick={logout} className="min-h-[48px] w-full rounded-xl border border-[#ef4444] bg-white text-[13px] font-extrabold text-[#d92d20]">Sair da conta</button>
  </div></div></Frame>;
}

function TermosProfissional() {

  const sections = [
    {
      id: 'apresentacao',
      icon: FileText,
      title: '1. Apresentação e aceitação',
      body: (
        <>
          <p>O Saúde Recife é uma plataforma digital voltada ao apoio à gestão da saúde e ao agendamento de consultas, conectando pacientes e profissionais de saúde em um ambiente único.</p>
          <p>Estes Termos de Uso regulam o acesso e a utilização do aplicativo, do site e dos serviços relacionados. Ao criar uma conta, acessar ou utilizar qualquer funcionalidade, o usuário declara que leu, compreendeu e concorda integralmente com este documento e com a Política de Privacidade.</p>
          <p>Caso não concorde com qualquer disposição, o usuário deve interromper o uso da plataforma.</p>
        </>
      ),
    },
    {
      id: 'plataforma',
      icon: Smartphone,
      title: '2. Sobre a plataforma',
      body: (
        <>
          <p>O Saúde Recife tem como finalidade facilitar a organização do cuidado em saúde, oferecendo recursos de busca de profissionais e unidades, agendamento de consultas, acompanhamento de atendimentos, notificações e orientação inicial por meio de assistente virtual.</p>
          <p>A plataforma é uma ferramenta de apoio. Não presta serviços médicos, não realiza diagnósticos e não substitui a avaliação de um profissional de saúde habilitado.</p>
        </>
      ),
    },
    {
      id: 'cadastro',
      icon: UserCheck,
      title: '3. Cadastro e conta do usuário',
      body: (
        <>
          <p>O usuário é responsável pela veracidade, atualização e integridade das informações fornecidas no cadastro.</p>
          <p>As credenciais de acesso são pessoais e intransferíveis. O usuário deve mantê-las em segurança e é responsável por toda atividade realizada em sua conta.</p>
          <p>O uso de informações falsas, a tentativa de acesso indevido ou o compartilhamento de credenciais podem resultar na suspensão ou no encerramento da conta.</p>
        </>
      ),
    },
    {
      id: 'servicos',
      icon: Stethoscope,
      title: '4. Serviços oferecidos',
      body: (
        <>
          <p>Para pacientes: busca de profissionais e unidades, agendamento, reagendamento e cancelamento de consultas, histórico de atendimentos, avaliação de profissionais, notificações e gerenciamento do perfil.</p>
          <p>Para profissionais: consulta de agenda, atualização de status de atendimento e registro de prontuário.</p>
          <p>A disponibilidade de horários, profissionais e unidades depende da oferta de cada clínica ou profissional cadastrado.</p>
        </>
      ),
    },
    {
      id: 'ia',
      icon: Bot,
      title: '5. Assistente de Inteligência Artificial',
      body: (
        <>
          <p>O Assistente de IA oferece orientações iniciais com base nas informações descritas pelo usuário. Suas respostas são informativas e não representam diagnóstico médico, não substituem consulta, avaliação ou tratamento por profissional habilitado.</p>
          <p>Em caso de emergência, piora importante ou risco à vida, o usuário deve ligar imediatamente para o SAMU (192) ou procurar atendimento de urgência. O assistente não deve ser utilizado para decisões de emergência.</p>
          <p>As orientações podem conter imprecisões. O usuário deve confirmar qualquer informação com um profissional de saúde.</p>
        </>
      ),
    },
    {
      id: 'responsabilidades',
      icon: ShieldAlert,
      title: '6. Responsabilidades do usuário',
      body: (
        <>
          <p>Ao utilizar a plataforma, o usuário se compromete a:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>utilizar a plataforma de forma ética e conforme a lei;</li>
            <li>fornecer informações verdadeiras e atualizadas;</li>
            <li>não tentar burlar medidas de segurança ou acessar dados de terceiros;</li>
            <li>não utilizar a plataforma para fins ilícitos, ofensivos ou que prejudiquem outros usuários;</li>
            <li>respeitar profissionais, clínicas e demais usuários.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'privacidade',
      icon: LockKeyhole,
      title: '7. Privacidade e proteção de dados',
      body: (
        <>
          <p>O tratamento de dados pessoais observa a Lei nº 13.709/2018 (LGPD). Os dados são utilizados para prestar os serviços da plataforma, gerenciar agendamentos, comunicações e cumprir obrigações legais.</p>
          <p>O usuário pode exercer seus direitos de titular (acesso, correção, exclusão, entre outros) por meio do canal de suporte do aplicativo.</p>
          <p>Detalhes sobre coleta, uso, compartilhamento e retenção estão descritos na Política de Privacidade, disponível no aplicativo.</p>
        </>
      ),
    },
    {
      id: 'dados-saude',
      icon: Database,
      title: '8. Dados de saúde',
      body: (
        <>
          <p>Informações de saúde são dados pessoais sensíveis. O Saúde Recife adota cuidados adicionais em seu tratamento, armazenando e utilizando essas informações apenas para as finalidades de atendimento, agendamento e organização do cuidado, conforme o consentimento do usuário quando aplicável.</p>
          <p>O usuário deve evitar inserir dados sensíveis desnecessários em campos não destinados a esse fim.</p>
        </>
      ),
    },
    {
      id: 'limitacoes',
      icon: Scale,
      title: '9. Limitações de responsabilidade',
      body: (
        <>
          <p>O Saúde Recife não se responsabiliza por decisões médicas, diagnósticos ou tratamentos realizados por profissionais cadastrados, nem por condutas de terceiros.</p>
          <p>A plataforma é fornecida "como está", podendo apresentar indisponibilidades temporárias. Não há garantia de funcionamento ininterrupto ou livre de erros.</p>
        </>
      ),
    },
    {
      id: 'disponibilidade',
      icon: RefreshCw,
      title: '10. Disponibilidade e atualizações',
      body: (
        <>
          <p>A plataforma pode passar por manutenções, melhorias e atualizações, com possibilidade de indisponibilidade temporária. Novas funcionalidades podem ser adicionadas ou removidas ao longo do tempo.</p>
        </>
      ),
    },
    {
      id: 'alteracoes',
      icon: Bell,
      title: '11. Alterações dos termos',
      body: (
        <>
          <p>Estes Termos podem ser alterados a qualquer momento. As alterações serão comunicadas por aviso no aplicativo ou por atualização desta página. O uso contínuo da plataforma após a publicação das alterações implica concordância com a nova versão.</p>
        </>
      ),
    },
    {
      id: 'contato',
      icon: Headphones,
      title: '12. Contato e suporte',
      body: (
        <>
          <p>Dúvidas, solicitações e esclarecimentos sobre estes Termos podem ser encaminhados pelo canal de suporte disponível no aplicativo (Ajuda e suporte).</p>
          <p>Para situações de emergência em saúde, ligue 192 (SAMU) ou procure atendimento de urgência.</p>
        </>
      ),
    },
  ];

  return (
    <Frame title="Termos de Uso" whiteBg>
      <div className="mx-auto max-w-[760px] bg-white p-4 sm:p-6">
        <section className="overflow-hidden rounded-[24px] bg-white shadow-[0_3px_12px_rgba(14,47,35,0.035)]">
        <nav aria-label="Índice dos termos" className="p-5 sm:p-7">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#62716b]">Índice</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`} className="rounded-full border border-[#dcebe2] bg-[#f4faf7] px-3 py-1.5 text-[10px] font-bold text-[#078653] transition hover:bg-[#e5f5e9]">{section.title}</a>
            ))}
          </div>
        </nav>

        <div className="mt-4 space-y-4">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <section key={section.id} id={section.id} className="scroll-mt-4 border-t border-[#edf1ef] pt-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e5f5e9] text-[#078653]"><Icon size={17} /></span>
                  <h2 className="pt-1 text-[14px] font-extrabold text-[#172720]">{section.title}</h2>
                </div>
                <div className="mt-3 space-y-3 pl-12 text-[12px] leading-6 text-[#53635d]">{section.body}</div>
              </section>
            );
          })}
        </div>


      </section>
    </div>
    </Frame>
  );
}

function SuporteProfissional() {
  const [open, setOpen] = useState('');
  const faqs = [
    { q: 'Como ajusto minha agenda?', a: 'Acesse a aba Horários para adicionar ou remover disponibilidades.' },
    { q: 'Como concluo uma consulta?', a: 'Em Agenda, abra o atendimento e use a opção para alterar o status.' },
    { q: 'Como-registro o prontuário?', a: 'Abra a consulta na agenda e preencha o prontuário do paciente.' },
    { q: 'Como solicito suporte?', a: 'Use os canais institucionais disponíveis na sua unidade ou administração.' },
  ];
  return <Frame title="Ajuda e Suporte"><div className="mx-auto max-w-[600px] bg-white p-4 sm:p-6"><section className="rounded-2xl bg-white p-5 shadow-[0_3px_12px_rgba(14,47,35,0.035)]"><h2 className="text-[14px] font-extrabold">Dúvidas frequentes</h2><div className="mt-3 space-y-2">{faqs.map((f) => <details key={f.q} open={open === f.q} onToggle={(e) => setOpen(e.currentTarget.open ? f.q : '')} className="overflow-hidden rounded-xl border border-[#e7ece9]"><summary className="cursor-pointer px-4 py-3 text-[12px] font-bold">{f.q}</summary><p className="border-t border-[#edf1ef] px-4 py-3 text-[11px] leading-5 text-[#66756f]">{f.a}</p></details>)}</div></section></div></Frame>;
}

function ProfToggle({ label, description, checked, saving, onClick }) { return <div className="flex items-center gap-3 border-t border-[#edf1ef] py-4 first:mt-3"><div className="flex-1"><strong className="block text-[12px] text-[#25362f]">{label}</strong><span className="mt-1 block text-[10px] leading-4 text-[#718079]">{description}</span></div><button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={saving} onClick={onClick} className={'h-6 w-11 shrink-0 rounded-full p-0.5 transition ' + (checked ? 'bg-[#0ba561]' : 'bg-[#94a3b8]') + (saving ? ' opacity-60' : '')}><span className={'block h-5 w-5 rounded-full bg-white shadow transition-transform ' + (checked ? 'translate-x-5' : 'translate-x-0')} /></button></div>; }

export default function ProfessionalDashboard() { const { pathname } = useLocation(); if (pathname === '/profissional/agenda') return <Agenda />; if (pathname === '/profissional/disponibilidade') return <Availability />; if (pathname === '/profissional/consulta') return <Consultation />; if (pathname === '/profissional/prontuario') return <Record />; if (pathname === '/profissional/paciente') return <Patient />; if (pathname === '/profissional/notificacoes') return <Notifications />; if (pathname === '/profissional/termos') return <TermosProfissional />; if (pathname === '/profissional/ajuda') return <SuporteProfissional />; if (pathname === '/profissional/configuracoes') return <ConfiguracoesProfissional />; if (pathname === '/profissional/perfil') return <MeuPerfilProfissional />; return <Home />; }
