"use client";

import { ErrorScreen } from "@/components/ui/ErrorScreen";

/** Une page publique a cassé. */
export default function PublicError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} home="/" />;
}
