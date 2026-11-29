import { Calendar, ChevronDown, ClipboardList } from 'lucide-react'
import { useState } from 'react'
import EstadoInterface from '../../../components/EstadoInterface'
import BadgeStatusMentoria from '../../../components/mentoria/BadgeStatusMentoria'
import useMentoriasConselheiro from '../../../hooks/useMentoriasConselheiro'
import { STATUS_MENTORIA } from '../../../utils/mentoriaStatus'
import AtribuirTarefaMentoria from './AtribuirTarefaMentoria'

export default function PlanoDeAcaoConselheiro() {
  const { mentorias, carregando, erro, recarregar } = useMentoriasConselheiro()
  const [aberta, setAberta] = useState(null)

  const sessoes = mentorias.filter(
    (m) => m.status === STATUS_MENTORIA.CONFIRMED || m.status === STATUS_MENTORIA.COMPLETED,
  )

  if (carregando) {
    return (
      <EstadoInterface
        tipo="carregando"
        titulo="Carregando planos de ação"
        descricao="Buscando as sessões dos seus clientes."
      />
    )
  }
  if (erro) return <EstadoInterface tipo="erro" descricao={erro} acao={recarregar} />

  if (sessoes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-divisoria p-8 text-center text-texto-secundario">
        Você ainda não tem sessões confirmadas ou concluídas. Depois de aceitar uma solicitação,
        atribua tarefas ao cliente por aqui.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-texto-secundario">
        Escolha uma sessão para atribuir tarefas ao cliente e acompanhar o que já foi combinado.
      </p>

      {sessoes.map((s) => {
        const expandida = aberta === s.id
        return (
          <div
            key={s.id}
            className="rounded-2xl border border-divisoria bg-white p-5 shadow-sm"
          >
            <button
              type="button"
              onClick={() => setAberta(expandida ? null : s.id)}
              aria-expanded={expandida}
              aria-controls={`plano-${s.id}`}
              className="flex w-full items-center justify-between gap-4 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dourado-foco"
            >
              <span className="flex min-w-0 items-center gap-4">
                <img
                  src={s.clienteFoto}
                  alt=""
                  className="h-14 w-14 shrink-0 rounded-full border border-divisoria object-cover"
                />
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-titulo text-lg font-bold text-verde-titulo">
                      {s.clienteNome}
                    </span>
                    <BadgeStatusMentoria status={s.status} />
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-texto-secundario">
                    {s.tema}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-verde-petroleo">
                    <Calendar size={13} className="text-dourado-escuro" aria-hidden="true" />
                    {s.data} às {s.horario}
                  </span>
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-2 text-sm font-bold text-verde-petroleo">
                <ClipboardList size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Tarefas</span>
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className={`transition-transform ${expandida ? 'rotate-180' : ''}`}
                />
              </span>
            </button>

            {expandida && (
              <div id={`plano-${s.id}`} className="mt-5">
                <AtribuirTarefaMentoria mentoringId={s.id} nomeCliente={s.clienteNome} />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
