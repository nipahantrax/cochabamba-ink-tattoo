/**
 * Master Account Login Modal for Elvis Sossa.
 *
 * Keeps the public site visually untouched while giving Elvis secure access
 * to manage artists and portfolios from any device.
 */
import { useState, type FormEvent } from "react";
import { Crown, KeyRound, Lock, ShieldCheck, X } from "lucide-react";
import { loginMasterAccountFn } from "@/lib/master-cms";

interface MasterLoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function MasterLoginModal({ open, onClose, onSuccess }: MasterLoginModalProps) {
  const [accessCode, setAccessCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!accessCode.trim() || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      const result = await loginMasterAccountFn({ data: { accessCode: accessCode.trim() } });
      if (result.ok) {
        setAccessCode("");
        onSuccess();
      } else {
        setError(result.error ?? "Clave maestra incorrecta.");
      }
    } catch {
      setError("No se pudo verificar el acceso. Intenta nuevamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Acceso Cuenta Maestra — Elvis Sossa"
      onClick={onClose}
      className="animate-lightbox-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-lightbox-zoom border-gold-luxe relative w-full max-w-md overflow-hidden rounded-3xl bg-[#100809] p-6 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar acceso maestro"
          className="pill-nav-glass absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full text-foreground/80 hover:text-gold"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-black/60 px-3.5 py-1 text-[11px] font-semibold tracking-[0.2em] text-gold uppercase">
          <Crown className="h-3.5 w-3.5" />
          Cuenta Maestra · Estudio
        </div>

        <h2
          className="mt-4 text-2xl font-bold tracking-tight text-white"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Acceso de <span className="text-gold">Elvis Sossa</span>
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Ingresa tu clave maestra para agregar nuevos artistas paso a paso, editar biografías o
          reemplazar y borrar fotos del portafolio sin alterar el diseño del sitio.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="master-access-code"
              className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-gold uppercase"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Clave Maestra
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="master-access-code"
                type="password"
                autoFocus
                autoComplete="current-password"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="Ingresa la clave maestra..."
                className="w-full rounded-2xl border border-white/15 bg-black/65 py-3 pr-4 pl-10 text-sm text-white placeholder:text-muted-foreground/60 focus:border-gold focus:ring-1 focus:ring-gold focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-primary/50 bg-primary/15 px-4 py-2.5 text-xs font-medium text-white">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !accessCode.trim()}
            className="cta-gold flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-xs font-bold tracking-[0.16em] uppercase disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            {submitting ? "Verificando..." : "Entrar al Panel Maestro"}
          </button>
        </form>
      </div>
    </div>
  );
}
