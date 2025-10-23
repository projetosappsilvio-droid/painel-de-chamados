import { Timestamp } from "firebase/firestore";

export interface Chamada {
  id?: string;
  tutor: string;
  pet: string;
  local: string;
  createdAt: Timestamp;
}
