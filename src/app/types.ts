import { FieldValue, Timestamp } from "firebase/firestore";

export interface Chamada {
  id?: string;
  tutor: string;
  pet: string;
  local: string;
  prioridade: "N" | "P";
  createdAt: Timestamp | FieldValue;
}
