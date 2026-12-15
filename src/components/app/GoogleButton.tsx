/** Inscription ou connexion avec un compte Google (même bouton : le compte est créé s'il n'existe pas). */
export function GoogleButton({ className = "" }: { className?: string }) {
  return (
    <a
      href="/auth/google"
      data-google
      className={`flex w-full items-center justify-center gap-3 rounded-full bg-[#fff] px-5 py-3 text-sm font-semibold text-[#1f1f1f] shadow-sm ring-1 ring-black/10 transition hover:bg-[#f2f2f2] ${className}`}
    >
      <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
        <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.500-4.800 7.200l7.700 6c4.500-4.200 6.900-10.300 6.900-17.700z" />
        <path fill="#FBBC05" d="M10.500 28.600A14.500 14.500 0 0 1 9.500 24c0-1.600.300-3.200.800-4.600l-7.900-6.200A24 24 0 0 0 0 24c0 3.900.900 7.500 2.600 10.800l7.900-6.200z" />
        <path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.100-13.500-9.900l-7.900 6.200C6.500 42.600 14.600 48 24 48z" />
      </svg>
      Continuer avec Google
    </a>
  );
}
