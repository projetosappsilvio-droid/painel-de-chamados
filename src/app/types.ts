import { Timestamp } from "firebase/firestore";

export interface Chamada {
  id?: string;
  senha: string;
  guiche: string;
  tipo: 'NORMAL' | 'PRIORITARIA';
  createdAt: Timestamp;
}
