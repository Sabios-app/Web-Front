import { Calendar, CheckCheck, Clock, Loader2, Video } from 'lucide-react'
import { useMemo, useState } from 'react'
import EstadoInterface from '../../../components/EstadoInterface'
import AlertaFormulario from '../../../components/feedback/AlertaFormulario'
import BadgeStatusMentoria from '../../../components/mentoria/BadgeStatusMentoria'
import FiltroStatusMentoria from '../../../components/mentoria/FiltroStatusMentoria'
import useMentoriasConselheiro from '../../../hooks/useMentoriasConselheiro'
import { mentoringService } from '../../../services/sabiosServices'
import { parseApiError } from '../../../utils/apiError'
import {
  STATUS_MENTORIA,
  filtrarMentoriasPorStatus,
  obterInfoStatusMentoria,
} from '../../../utils/mentoriaStatus'

function horarioJaComecou(scheduledAt) {
  if (!scheduledAt) return false
  const inicio = new Date(scheduledAt).getTime()
  return !Number.isNaN(inicio) && inicio <= Date.now()
}

function mensagemErroConclusao(parsed) {
  if (parsed.status === 409) {
    return parsed.message || 'Só é possível concluir a sessão depois do horário marcado.'
  }
  if (parsed.status === 403) return 'Você não tem permissão para concluir esta sessão.'
  return parsed.message
}

export default function ListaSessoesConselheiro() {
  const { mentorias, carregando, erro, recarregar, atualizarStatus } = useMentoriasConselheiro()
  const [filtroStatus, setFiltroStatus] = useState('ALL')
  const [concluindo, setConcluindo] = useState(null)
  const [erroAcao, setErroAcao] = useState('')

  const sessoes = useMemo(
    () => mentorias.filter((m) => m.status !== STATUS_MENTORIA.REQUESTED),
    [mentorias],
  )
  const lista = useMemo(
    () => filtrarMentoriasPorStatus(sessoes, filtroStatus),
    [sessoes, filtroStatus],
  )

  async function concluir(sessao) {
    setErroAcao('')
    setConcluindo(sessao.id)
    try {
      await mentoringService.complete(sessao.id)
      atualizarStatus(sessao.id, STATUS_MENTORIA.COMPLETED)
    } catch (err) {
      setErroAcao(
        mensagemErroConclusao(parseApiError(err, 'Não foi possível concluir a sessão.')),
      )
    } finally {
      setConcluindo(null)
    }
  }

  if (carregando) {
    return (
      <EstadoInterface
        tipo="carregando"
        titulo="Carregando sessões"
        descricao="Buscando suas sessões agendadas."
      />
    )
  }
  if (erro) return <EstadoInterface tipo="erro" descricao={erro} acao={recarregar} />

  if (sessoes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-divisoria p-8 text-center text-texto-secundario">
        Você ainda não tem sessões agendadas. Aceite uma solicitação para começar.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <FiltroStatusMentoria
        filtro={filtroStatus}
        aoAlterar={setFiltroStatus}
        ariaLabel="Filtrar sessões por status"
      />
      <AlertaFormulario tipo="erro">{erroAcao}</AlertaFormulario>

      {lista.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-divisoria p-8 text-center text-texto-secundario">
          Nenhuma sessão encontrada com esse status.
        </div>
      ) : (
        lista.map((s) => {
          const infoStatus = obterInfoStatusMentoria(s.status)
          const podeExibirLink = Boolean(s.linkChamada) && !infoStatus.encerrada
          const confirmada = s.status === STATUS_MENTORIA.CONFIRMED
          const podeConcluir = horarioJaComecou(s.scheduledAt)

          return (
            <div
              key={s.id}
              className="rounded-2xl border border-divisoria bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <img
                    src={s.clienteFoto}
                    alt={s.clienteNome}
                    className="h-14 w-14 rounded-full border border-divisoria object-cover"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-titulo text-lg font-bold text-verde-titulo">
                        {s.clienteNome}
                      </h3>
                      <BadgeStatusMentoria status={s.status} />
                    </div>
                    <p className="mt-0.5 text-sm text-texto-secundario">{s.tema}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-verde-petroleo">
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={14} className="text-dourado-escuro" aria-hidden="true" />
                        {s.data}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={14} className="text-dourado-escuro" aria-hidden="true" />
                        {s.horario}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  {podeExibirLink ? (
                    <a
                      href={s.linkChamada}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-verde-petroleo bg-white px-4 text-sm font-bold text-verde-petroleo hover:bg-campo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dourado-foco"
                    >
                      <Video size={16} aria-hidden="true" />
                      Link da sala
                    </a>
                  ) : confirmada ? (
                    <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-divisoria bg-campo px-4 text-xs font-semibold text-texto-secundario">
                      <Video size={14} aria-hidden="true" />
                      Sem link da sala
                    </span>
                  ) : null}

                  {confirmada && (
                    <button
                      type="button"
                      onClick={() => concluir(s)}
                      disabled={!podeConcluir || concluindo === s.id}
                      title={podeConcluir ? undefined : 'Disponível após o horário da sessão'}
                      aria-label={`Marcar sessão com ${s.clienteNome} como concluída`}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-verde-petroleo px-4 text-sm font-bold text-white transition hover:bg-verde-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dourado-foco disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {concluindo === s.id ? (
                        <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                      ) : (
                        <CheckCheck size={15} aria-hidden="true" />
                      )}
                      Marcar como concluída
                    </button>
                  )}
                </div>
              </div>

              {confirmada && !podeConcluir && (
                <p className="mt-3 text-xs text-texto-secundario">
                  Disponível após o horário da sessão para marcar como concluída.
                </p>
              )}
            </div>
          )
        })
      )}
    </div>
  )
}
