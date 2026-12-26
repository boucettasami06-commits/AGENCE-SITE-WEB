/** Fond Dark Tech : trame fine et une lueur bleue et violette. Purement décoratif. */
export function Sky({ className = "" }: { className?: string }) {
  return (
    <div className={`wb-grid pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      <div className="wb-beam absolute inset-x-0 top-0 h-px" />
    </div>
  );
}
