// Préparation des tests : résout les chemins « @/… », les imports sans extension et le garde-fou « server-only »,
// pour lire directement les fichiers TypeScript du projet avec le lanceur de tests de Node (aucune dépendance ajoutée).
import { register } from "node:module";

register("./resolve.mjs", import.meta.url);
