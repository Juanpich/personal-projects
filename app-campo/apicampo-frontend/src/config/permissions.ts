/**
 * TABLA DE PERMISOS DEL FRONTEND — el único lugar para cambiar quién puede qué en la UI.
 *
 * Cada fila es una acción y la lista de roles que pueden hacerla. Ejemplos:
 *   "animal.edit":   ["ENCARGADO", "PEON"],   // encargado y peón pueden editar
 *   "animal.delete": ["ENCARGADO"],           // solo el encargado puede borrar
 *
 * IMPORTANTE: esto solo habilita o deshabilita botones. La seguridad real está
 * en el backend (reglas equivalentes en SecurityConfig). Si cambiás una fila
 * acá, cambiá la regla equivalente allá (cada acción es una ruta + método HTTP). Si solo la
 * cambiás acá, el botón se habilita pero el backend responde 403.
 *
 * Una acción que no está en la tabla ni siquiera compila (el tipo Action sale
 * de las claves de esta tabla), así que un typo se detecta enseguida.
 */
export const PERMISSIONS = {
  // Animales
  "animal.create": ["ENCARGADO", "PEON"], // POST   /animal
  "animal.edit": ["ENCARGADO", "PEON"], // PUT    /animal/{id}
  "animal.assignLote": ["ENCARGADO", "PEON"], // PUT    /animal/{id}/lote
  "animal.delete": ["ENCARGADO"], // DELETE /animal/{id}

  // Observaciones de un animal
  "observation.create": ["ENCARGADO", "PEON"], // POST   /observation
  "observation.delete": ["ENCARGADO"], // DELETE /observation/{id}

  // Categorías
  "category.create": ["ENCARGADO", "PEON"], // POST   /category
  "category.delete": ["ENCARGADO"], // DELETE /category/{id}

  // Lotes
  "lote.create": ["ENCARGADO", "PEON"], // POST   /lote
  "lote.delete": ["ENCARGADO"], // DELETE /lote/{id}

  // Observaciones grupales
  "groupObservation.create": ["ENCARGADO", "PEON"], // POST   /groupObservation
  "groupObservation.edit": ["ENCARGADO", "PEON"], // PUT    /groupObservation/{id}
  "groupObservation.manageAnimals": ["ENCARGADO", "PEON"], // PUT .../associate | disassociate/caravan/{nro}
  "groupObservation.delete": ["ENCARGADO"], // DELETE /groupObservation/{id}

  // Usuarios
  "user.changeRole": ["ENCARGADO"], // GET /users y PUT /users/changeRole

  // Ver quién creó o modificó cada registro y cuándo (createdBy, lastModifiedBy,
  // lastModifiedAt). Solo lectura. OJO: esto solo lo oculta en pantalla; si el
  // backend lo manda igual, el espectador lo ve en la pestaña Red del navegador.
  "audit.view": ["ENCARGADO", "PEON"],
} as const;

export type Action = keyof typeof PERMISSIONS;

export function isAllowed(roles: string[], action: Action): boolean {
  const allowed: readonly string[] = PERMISSIONS[action];
  return roles.some((r) => allowed.includes(r));
}

// Roles que existen en el backend, con la etiqueta que se muestra en pantalla.
export const ROLES = [
  { value: "ESPECTADOR", label: "Espectador" },
  { value: "PEON", label: "Peón" },
  { value: "ENCARGADO", label: "Encargado" },
];
