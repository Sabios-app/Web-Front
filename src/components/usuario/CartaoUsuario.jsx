import { obterIniciais } from '../../utils/formatadores'

export default function CartaoUsuario({ usuario, tipoUsuario }) {
  return (
    <div className="mb-8 flex items-center gap-3 rounded-3xl bg-white/10 p-4">
      {usuario.foto ? (
        <img src={usuario.foto} alt="" className="h-14 w-14 rounded-full object-cover" />
      ) : (
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg font-bold" aria-hidden="true">
          {obterIniciais(usuario.nome) || '—'}
        </span>
      )}
      <div className="min-w-0">
        {usuario.nome && <p className="truncate font-bold">{usuario.nome}</p>}
        <p className="truncate text-sm text-white/65">
          {tipoUsuario} {usuario.negocio ? `• ${usuario.negocio}` : `• ${usuario.area}`}
        </p>
      </div>
    </div>
  )
}
