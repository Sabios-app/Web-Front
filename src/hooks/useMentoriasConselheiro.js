import { useCallback, useEffect, useState } from 'react'
import { mentoringService } from '../services/sabiosServices'
import { parseApiError } from '../utils/apiError'
import { extrairListaPaginada, mapearMentoriaApi } from '../utils/especialistaMapper'

/**
 * Carrega as mentorias reais do conselheiro autenticado.
 * `atualizarStatus` altera a mentoria localmente após uma ação bem-sucedida na API.
 */
export default function useMentoriasConselheiro() {
  const [mentorias, setMentorias] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [versao, setVersao] = useState(0)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        const data = await mentoringService.listMyMentorings({ size: 100 })
        if (ativo) setMentorias(extrairListaPaginada(data).map(mapearMentoriaApi))
      } catch (err) {
        if (ativo) {
          setErro(parseApiError(err, 'Não foi possível carregar as mentorias.').message)
        }
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    carregar()
    return () => {
      ativo = false
    }
  }, [versao])

  const recarregar = useCallback(() => setVersao((v) => v + 1), [])

  const atualizarStatus = useCallback((id, status, extra = {}) => {
    setMentorias((atuais) =>
      atuais.map((m) => (m.id === id ? { ...m, status, ...extra } : m)),
    )
  }, [])

  return { mentorias, carregando, erro, recarregar, atualizarStatus }
}
