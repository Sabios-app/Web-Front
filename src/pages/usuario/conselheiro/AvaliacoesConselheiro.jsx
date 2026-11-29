import { Star } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import EstadoInterface from '../../../components/EstadoInterface'
import { reviewService } from '../../../services/sabiosServices'
import { parseApiError } from '../../../utils/apiError'
import { extrairListaPaginada, mapearAvaliacaoApi } from '../../../utils/especialistaMapper'

export default function AvaliacoesConselheiro() {
  const [avaliacoes, setAvaliacoes] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [versao, setVersao] = useState(0)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        const data = await reviewService.getMy()
        if (ativo) setAvaliacoes(extrairListaPaginada(data).map(mapearAvaliacaoApi))
      } catch (err) {
        if (ativo) setErro(parseApiError(err, 'Não foi possível carregar as avaliações.').message)
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    carregar()
    return () => {
      ativo = false
    }
  }, [versao])

  const media = useMemo(() => {
    if (avaliacoes.length === 0) return 0
    return avaliacoes.reduce((soma, av) => soma + av.nota, 0) / avaliacoes.length
  }, [avaliacoes])

  if (carregando) {
    return (
      <EstadoInterface
        tipo="carregando"
        titulo="Carregando avaliações"
        descricao="Buscando as avaliações que você recebeu."
      />
    )
  }
  if (erro) {
    return <EstadoInterface tipo="erro" descricao={erro} acao={() => setVersao((v) => v + 1)} />
  }

  if (avaliacoes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-divisoria p-8 text-center text-texto-secundario">
        Você ainda não recebeu avaliações.
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4 rounded-2xl border border-divisoria bg-white p-5 shadow-sm">
        <span className="font-titulo text-4xl text-verde-titulo">
          {media.toFixed(1).replace('.', ',')}
        </span>
        <div>
          <div className="flex items-center gap-1 text-dourado" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={16} fill={i < Math.round(media) ? 'currentColor' : 'none'} />
            ))}
          </div>
          <p className="text-sm text-texto-secundario">
            Média de {avaliacoes.length} {avaliacoes.length === 1 ? 'avaliação' : 'avaliações'}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {avaliacoes.map((av) => (
          <div
            key={av.id}
            className="rounded-2xl border border-divisoria bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={av.avatarUrl}
                  alt=""
                  className="h-10 w-10 shrink-0 rounded-full border border-divisoria object-cover"
                />
                <p className="truncate font-bold text-verde-titulo">{av.autor}</p>
              </div>
              <div
                className="flex shrink-0 items-center gap-1 text-dourado"
                role="img"
                aria-label={`Nota ${av.nota} de 5`}
              >
                {Array.from({ length: av.nota }).map((_, i) => (
                  <Star key={i} size={15} fill="currentColor" aria-hidden="true" />
                ))}
              </div>
            </div>
            {av.texto && (
              <p className="mt-3 text-sm italic leading-relaxed text-verde-titulo">“{av.texto}”</p>
            )}
            <p className="mt-3 text-right text-xs text-texto-secundario">{av.data}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
