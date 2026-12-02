"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [cardNumber, setCardNumber] = useState("");
  const [surname, setSurname] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    // Se il cliente ha già una sessione valida (cookie salvato da una
    // visita precedente), salta subito al saldo invece di chiedergli
    // di nuovo tessera e cognome.
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/session", { cache: "no-store" });
        if (!cancelled && res.ok) {
          router.replace("/saldo");
          return;
        }
      } catch {
        // nessuna connessione: mostra comunque il modulo di accesso
      }
      if (!cancelled) setCheckingSession(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardNumber, surname }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Accesso non riuscito.");
        return;
      }

      router.push("/saldo");
    } catch {
      setError("Errore di connessione. Riprova.");
    } finally {
      setLoading(false);
    }
  }

  if (checkingSession) {
    return <div className="spinner-page">Caricamento...</div>;
  }

  return (
    <div className="page">
      <div className="card">
        <div className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marturi-logo.svg" alt="Marturi" className="brand-logo" />
          <span className="brand-suffix">fidelity</span>
        </div>

        <h1>La tua Fidelity Card</h1>
        <p className="subtitle">
          Inserisci il numero della tua tessera e il tuo cognome per vedere il
          saldo e i movimenti.
        </p>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="cardNumber">Numero tessera</label>
          <input
            id="cardNumber"
            type="text"
            inputMode="text"
            autoCapitalize="characters"
            autoComplete="off"
            placeholder="Es. 000123456 o ABC123"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
            required
          />

          <label htmlFor="surname">Cognome</label>
          <input
            id="surname"
            type="text"
            autoComplete="family-name"
            placeholder="Es. Rossi"
            value={surname}
            onChange={(e) => setSurname(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Verifica in corso..." : "Accedi"}
          </button>
        </form>
      </div>
    </div>
  );
}
