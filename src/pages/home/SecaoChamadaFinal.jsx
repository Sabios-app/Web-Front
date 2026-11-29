import { MessageSquareText } from 'lucide-react'
import Revelar from '../../components/Revelar'
import BotaoLink from '../../components/BotaoLink'

export default function SecaoChamadaFinal() {
  return (
    <section className="bg-verde-petroleo text-white">
      <Revelar className="mx-auto flex max-w-3xl flex-col items-center px-5 py-20 text-center lg:py-24">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-dourado-claro motion-safe:animate-flutuar">
          <MessageSquareText aria-hidden="true" size={26} />
        </span>
        <h2 className="mt-6 font-titulo text-4xl leading-tight sm:text-5xl">
          Grandes decisões começam com uma boa conversa.
        </h2>
        <p className="mt-4 text-xl text-white/85">Encontre hoje quem pode ajudar o seu negócio a dar o próximo passo.</p>
        <BotaoLink href="/especialistas" variante="dourado" className="mt-8">
          Encontrar meu especialista
        </BotaoLink>
      </Revelar>
    </section>
  );
}
