import { Link } from 'react-router-dom';
import { ArrowLeft, Bell, Bot, Check, CircleHelp, Database, FileText, Headphones, LockKeyhole, RefreshCw, Scale, ShieldAlert, ShieldCheck, Smartphone, Stethoscope, UserCheck } from 'lucide-react';

function PublicFrame({ title, children }) {
  return (
    <div className="patient-page min-h-screen bg-white px-3 py-4 sm:px-6 sm:py-7">
      <main className="mx-auto w-full max-w-[960px] overflow-hidden rounded-[24px] border border-[#edf1ef] bg-white shadow-[0_14px_35px_rgba(14,47,35,0.08)]">
        <header className="flex min-h-[66px] items-center border-b border-[#eef1f0] px-4 sm:px-6">
          <Link aria-label="Voltar" to="/login" className="mr-3 flex h-9 w-9 items-center justify-center rounded-lg text-[#13251f] transition hover:bg-[#edf8f2]">
            <ArrowLeft size={19} />
          </Link>
          <h1 className="flex-1 text-[15px] font-extrabold tracking-[-0.02em] text-[#15251f] sm:text-base">{title}</h1>
        </header>
        {children}
      </main>
    </div>
  );
}

export function PublicTerms() {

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
    <PublicFrame title="Termos de Uso">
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
    </PublicFrame>
  );
}

export function PublicPrivacy() {
  return (
    <PublicFrame title="Política de Privacidade">
      <div className="mx-auto max-w-[760px] bg-white p-4 sm:p-6">
        <section className="rounded-[24px] bg-white p-5 shadow-[0_3px_12px_rgba(14,47,35,0.035)] sm:p-7">
          <h1 className="text-[20px] font-extrabold tracking-[-0.02em] text-[#14251f]">Política de Privacidade</h1>
          <div className="mt-6 space-y-6 text-[12px] leading-6 text-[#53635d]">
            <section>
        <h2 className="flex items-center gap-2 text-[15px] font-extrabold text-[#172720]"><ShieldCheck size={16} className="text-[#0f8b5f]" /> 1. Dados coletados</h2>
        <p className="mt-2">Coletamos dados de cadastro, agendamentos e informações de saúde que você optar por informar, sempre que necessários para prestar os serviços da plataforma.</p>
      </section>
      <section>
        <h2 className="text-[15px] font-extrabold text-[#172720]">2. Finalidade</h2>
        <p className="mt-2">Os dados são usados para organizar consultas, exibir notificações, manter registros de atendimento e melhorar a experiência de uso.</p>
      </section>
      <section>
        <h2 className="text-[15px] font-extrabold text-[#172720]">3. Dados sensíveis</h2>
        <p className="mt-2">Informações de saúde são dados pessoais sensíveis e recebem cuidados adicionais de armazenamento e acesso, conforme a LGPD.</p>
      </section>
      <section>
        <h2 className="text-[15px] font-extrabold text-[#172720]">4. Seus direitos</h2>
        <p className="mt-2">Você pode solicitar acesso, correção ou exclusão dos seus dados pelos canais de suporte disponíveis no aplicativo após entrar com sua conta.</p>
      </section>
        </div>
        </section>
      </div>
    </PublicFrame>
  );
}
