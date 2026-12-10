// Tipos espejados de los DTOs del backend (org.tienda.apicampo.domain.dto)

// Campos de auditoría: los completa solo el backend (nunca se envían al crear ni editar).
export interface AuditFields {
  createdBy?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedAt?: string | null; // ISO LocalDateTime, sin zona horaria
}

export interface CategoryDto extends AuditFields {
  idCategory: number | null;
  name: string;
}

// Ojo: a diferencia de categoría (idCategory), el lote viene con el campo `id`.
export interface LoteDto extends AuditFields {
  id: number;
  name: string;
  description: string | null;
  creationDate: string; // ISO date (LocalDate)
  cantAnimals: number | null; // hoy el backend lo devuelve null
}

export type AnimalState = "ACTIVO" | "VENTA" | "MUERTE";

export interface AnimalDto extends AuditFields {
  idAnimal: number | null;
  caravanNumber: number;
  creationDate: string | null; // ISO date (LocalDate)
  lastWeight: number;
  idCategory: number | null;
  idLote: number | null;
  state: AnimalState | null; // null en animales cargados antes de existir el estado
}

export interface ObservationDto extends AuditFields {
  idObservation: number;
  animal: AnimalDto;
  weight: number | null;
  description: string | null;
  dataTime: string; // ISO datetime (LocalDateTime)
}

export interface CreationObservationDto {
  idAnimal: number;
  weight: number | null;
  description: string | null;
}

// Error estándar que devuelve el GlobalExceptionHandler (texto plano en el body)
export interface ApiErrorPayload {
  status: number;
  message: string;
}

// Usuario tal como lo devuelve GET /users (el password nunca viaja).
export interface UserDto {
  idUser: number;
  username: string;
  role: string;
}

// Observación que aplica a varios animales a la vez. Ojo con los nombres del
// backend: "animales" y "descripcion" (en español, sin tilde).
export interface GroupObservationDto extends AuditFields {
  idGroupObservation: number;
  title: string;
  descripcion: string | null;
  date: string | null; // hoy el backend lo devuelve null
  animales: AnimalDto[];
}
