import { redirect } from 'next/navigation';

import { JOAO_PESSOA_MASTER_CONFIG } from '@/data/cities/joao-pessoa-pb.seed';

/** Evita URL duplicada — redireciona para a rota canônica do seed. */
export default function RedirectJoaoPessoa() {
  redirect(JOAO_PESSOA_MASTER_CONFIG.anchorPageUrl);
}