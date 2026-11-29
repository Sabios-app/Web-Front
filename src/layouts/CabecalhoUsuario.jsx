import BotaoNotificacoes from '../components/usuario/BotaoNotificacoes'
import LinkMenuUsuario from '../components/usuario/LinkMenuUsuario'
import { obterIniciais } from '../utils/formatadores'

export default function CabecalhoUsuario({ usuario, tipoUsuario, menu }) {
  return (
    <header className="border-b border-divisoria bg-white/70">
      <div className="flex min-h-24 items-center justify-between px-5 lg:px-10">
        <p className="text-base text-texto-secundario">Área do {tipoUsuario.toLowerCase()}</p>
        <div className="flex items-center gap-4">
          <BotaoNotificacoes tipoUsuario={tipoUsuario} />
          <div className="hidden text-right sm:block">
            {usuario.nome && <p className="font-bold text-verde-titulo">{usuario.nome}</p>}
            <p className="text-sm text-texto-secundario">Configurações</p>
          </div>
          {usuario.foto ? (
            <img src={usuario.foto} alt="" className="h-12 w-12 rounded-full object-cover" />
          ) : (
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-campo text-sm font-bold text-verde-petroleo" aria-hidden="true">
              {obterIniciais(usuario.nome) || '—'}
            </span>
          )}
        </div>
      </div>
      <nav aria-label="Navegação rápida" className="sem-barra-rolagem flex gap-2 overflow-x-auto px-5 pb-3 lg:hidden">
        {menu.map((item) => (
          <LinkMenuUsuario key={`${item.texto}-mobile`} item={item} mobile />
        ))}
      </nav>
    </header>
  )
}
