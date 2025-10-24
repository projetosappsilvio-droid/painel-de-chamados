import { FieldValue, Timestamp } from "firebase/firestore";

export interface Chamada {
  id?: string;
  tutor: string;
  pet: string;
  local: string; // ex: Consultório 1
  ambienteNome: string; 
  ambienteId: string; // ID do documento do ambiente
  prioridade: "N" | "P";
  createdAt: Timestamp | FieldValue;
}

export interface Ambiente {
    id?: string;
    nome: string;
}

export interface Local {
    id?: string;
    nome: string;
}
