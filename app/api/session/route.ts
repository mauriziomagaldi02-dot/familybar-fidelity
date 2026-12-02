import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE_NAME } from "@/lib/session";

// Controllo leggero (nessuna chiamata a Cassa in Cloud): dice solo se il
// cliente ha già una sessione valida, cosi la pagina di accesso puo
// saltare direttamente al saldo senza fargli reinserire i dati.
export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}
