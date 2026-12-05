import Link from "next/link";

export default function PaginaNaoEncontrada() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <h1 className="font-titulo text-3xl font-semibold">Não encontramos esta página</h1>
      <p>O endereço pode ter mudado ou estar digitado errado.</p>
      <Link href="/viajometro" className="font-semibold underline">Ir para o Viajômetro</Link>
    </main>
  );
}
