"use client";

import { ErrorScreen } from "@/components/ui/ErrorScreen";

/** Une page de l'espace de travail a cassé : le menu reste en place, seul le contenu est remplacé. */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} home="/app/explorer" homeLabel="Aller à l'explorateur" />;
}
