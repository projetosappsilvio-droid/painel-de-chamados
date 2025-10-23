import { FieldValue, Timestamp } from "firebase/firestore";

export interface Chamada {
  id?: string;
  tutor: string;
  pet: string;
  local: string; // Nome do local
  localId: string; // ID do documento do local
  prioridade: "N" | "P";
  createdAt: Timestamp | FieldValue;
}

export interface Local {
    id?: string;
    nome: string;
}
