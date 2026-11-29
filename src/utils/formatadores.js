export function formatarReais(valor) {
  const numero = Number(valor)
  if (!Number.isFinite(numero)) return 'R$ 0'
  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  })
}

export function obterIniciais(nome) {
  const partes = String(nome ?? '').trim().split(/\s+/).filter(Boolean)
  if (partes.length === 0) return ''
  const iniciais = partes.length === 1
    ? partes[0].slice(0, 1)
    : `${partes[0].slice(0, 1)}${partes.at(-1).slice(0, 1)}`
  return iniciais.toLocaleUpperCase('pt-BR')
}

export function formatarNota(nota) {
  const numero = Number(nota)
  if (!Number.isFinite(numero)) return '5,0'
  return numero.toFixed(1).replace('.', ',')
}

export function formatarDataBR(isoDate) {
  if (!isoDate) return 'Data a definir'
  const data = new Date(isoDate)
  if (Number.isNaN(data.getTime())) return 'Data a definir'
  return data.toLocaleDateString('pt-BR')
}

export function formatarHoraBR(isoDate) {
  if (!isoDate) return '--:--'
  const data = new Date(isoDate)
  if (Number.isNaN(data.getTime())) return '--:--'
  return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}
