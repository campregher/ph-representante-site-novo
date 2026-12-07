import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Protege /sistema/*: exige sessão Supabase válida e mantém o token renovado.
 * A checagem de papel/permissão (profile ativo) é feita no layout da área.
 *
 * Também roda (só pra renovar o cookie, sem redirecionar) em /api/sistema/*:
 * essas rotas são chamadas por fetch() de telas client-side (ex.: os
 * modais de ProdutosView) que podem ficar abertas bastante tempo sem
 * navegação de página — e só a navegação passava por aqui antes, então o
 * token podia expirar silenciosamente e as chamadas de API voltavam 401
 * ("Não autenticado") mesmo com a página renderizada. Cada rota de API já
 * faz sua própria checagem (`getSistemaProfile()`) e devolve 401 em JSON
 * quando não há sessão — então aqui NUNCA redireciona pra /login nesse
 * caso, só tenta deixar o cookie renovado antes de a rota rodar.
 *
 * (Convenção "proxy" do Next 16 — substitui o antigo "middleware".)
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet) => {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // `getUser()` faz uma chamada de rede pro Supabase Auth — se ela travar
  // (lentidão pontual), essa função de proxy travava junto e nunca devolvia
  // resposta (visto em produção: responseStatusCode 0 pra /sistema). Com
  // timeout, na pior hipótese deixa passar pra página, que faz sua própria
  // checagem de sessão (getSistemaProfile(), em lib/sistema/auth.ts) e
  // redireciona pro /login se for o caso — nunca trava indefinidamente.
  let user: { id: string } | null = null;
  try {
    const resultado = await Promise.race([
      supabase.auth.getUser(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 4000)),
    ]);
    user = resultado.data.user;
  } catch {
    return response;
  }

  const isApi = request.nextUrl.pathname.startsWith("/api/");
  if (!user && !isApi) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/sistema/:path*", "/imprimir/:path*", "/api/sistema/:path*"],
};
