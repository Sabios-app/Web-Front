import { Check, Clock, Loader2, X } from 'lucide-react'
import { useState } from 'react'
import EstadoInterface from '../../../components/EstadoInterface'
import AlertaFormulario from '../../../components/feedback/AlertaFormulario'
import useMentoriasConselheiro from '../../../hooks/useMentoriasConselheiro'
import { mentoringService } from '../../../services/sabiosServices'
import { parseApiError } from '../../../utils/apiError'
import { STATUS_MENTORIA } from '../../../utils/mentoriaStatus'

function mensagemErroSolicitacao(parsed, acao) {
  if (parsed.status === 409) return 'Esse horário já foi confirmado para outra sessão.'
  if (parsed.status === 400 && acao === 'aceitar') {
    return parsed.message || 'O horário dessa solicitação já passou.'
  }
  if (parsed.status === 403) return 'Você não tem permissão para responder a esta solicitação.'
  return parsed.message
}

export default function SolicitacoesPendentesConselheiro() {
  const { mentorias, carregando, erro, recarregar, atualizarStatus } = useMentoriasConselheiro()
  const [processando, setProcessando] = useState({})
  const [links, setLinks] = useState({})
  const [mensagemSucesso, setMensagemSucesso] = useState('')
  const [erroAcao, setErroAcao] = useState('')

  const solicitacoes = mentorias.filter((m) => m.status === STATUS_MENTORIA.REQUESTED)

  async function responder(solicitacao, acao) {
    const link = (links[solicitacao.id] ?? '').trim()
    if (acao === 'aceitar' && link && !/^https:\/\//i.test(link)) {
      setErroAcao('O link da sala deve começar com https://')
      return
    }
    setErroAcao('')
    setMensagemSucesso('')
    setProcessando((p) => ({ ...p, [solicitacao.id]: acao }))
    try {
      if (acao === 'aceitar') {
        await mentoringService.accept(solicitacao.id, link)
        atualizarStatus(solicitacao.id, STATUS_MENTORIA.CONFIRMED, {
          linkChamada: link || solicitacao.linkChamada,
        })
        setMensagemSucesso(
          `Sessão com ${solicitacao.clienteNome} confirmada e adicionada à sua agenda!`,
        )
      } else {
        await mentoringService.reject(solicitacao.id)
        atualizarStatus(solicitacao.id, STATUS_MENTORIA.REJECTED)
        setMensagemSucesso(`Solicitação de ${solicitacao.clienteNome} recusada.`)
      }
    } catch (err) {
      setErroAcao(
        mensagemErroSolicitacao(
          parseApiError(err, 'Não foi possível responder à solicitação.'),
          acao,
        ),
      )
    } finally {
      setProcessando((p) => {
        const resto = { ...p }
        delete resto[solicitacao.id]
        return resto
      })
    }
  }

  if (carregando) return <EstadoInterface tipo="carregando" titulo="Carregando solicitações" descricao="Buscando os pedidos de mentoria." />
  if (erro) return <EstadoInterface tipo="erro" descricao={erro} acao={recarregar} />

  return (
    <div>
      {mensagemSucesso && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900"
        >
          <Check size={18} className="text-emerald-700" aria-hidden="true" />
          {mensagemSucesso}
        </div>
      )}
      <AlertaFormulario tipo="erro">{erroAcao}</AlertaFormulario>

      {solicitacoes.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-divisoria p-8 text-center text-texto-secundario">
          Tudo em dia! Nenhuma solicitação pendente no momento.
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {solicitacoes.map((s) => {
            const acaoAtual = processando[s.id]
            return (
              <div
                key={s.id}
                className="rounded-2xl border border-divisoria bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <img
                      src={s.clienteFoto}
                      alt={s.clienteNome}
                      className="h-14 w-14 rounded-full border border-divisoria object-cover"
                    />
                    <div>
                      <h3 className="font-titulo text-lg font-bold text-verde-titulo">
                        {s.clienteNome}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-dourado-escuro">
                        <Clock size={14} aria-hidden="true" />
                        Horário sugerido: {s.data} às {s.horario}
                      </p>
                      <p className="mt-2 text-sm font-medium text-verde-titulo">
                        <strong>Tema:</strong> {s.tema}
                      </p>
                      {s.resumo && (
                        <blockquote className="mt-2 rounded-xl bg-campo/60 p-3 text-sm italic text-texto-secundario">
                          “{s.resumo}”
                        </blockquote>
                      )}
                      <label className="mt-3 block text-xs font-bold text-verde-titulo">
                        Link da sala (opcional)
                        <input
                          type="url"
                          value={links[s.id] ?? ''}
                          onChange={(e) => setLinks((l) => ({ ...l, [s.id]: e.target.value }))}
                          placeholder="https://meet.google.com/..."
                          disabled={Boolean(acaoAtual)}
                          className="mt-1 h-10 w-full rounded-xl border border-divisoria bg-white px-3 text-sm font-normal text-verde-petroleo focus:outline-none focus:ring-2 focus:ring-dourado-foco"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-row gap-2 sm:flex-col sm:items-end">
                    <button
                      type="button"
                      onClick={() => responder(s, 'aceitar')}
                      disabled={Boolean(acaoAtual)}
                      aria-label={`Aceitar sessão com ${s.clienteNome}`}
                      className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-verde-petroleo px-5 text-sm font-bold text-white transition hover:bg-verde-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dourado-foco disabled:opacity-60 sm:flex-initial"
                    >
                      {acaoAtual === 'aceitar' ? (
                        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      ) : (
                        <Check size={16} aria-hidden="true" />
                      )}
                      Aceitar sessão
                    </button>
                    <button
                      type="button"
                      onClick={() => responder(s, 'recusar')}
                      disabled={Boolean(acaoAtual)}
                      aria-label={`Recusar solicitação de ${s.clienteNome}`}
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-divisoria bg-white px-4 text-sm font-bold text-texto-secundario transition hover:bg-campo hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dourado-foco disabled:opacity-60"
                    >
                      {acaoAtual === 'recusar' ? (
                        <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                      ) : (
                        <X size={15} aria-hidden="true" />
                      )}
                      Recusar
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
