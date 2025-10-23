"use client";

import NovaChamadaForm from '@/components/nova-chamada-form';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import type { Chamada } from '@/app/types';

export default function ChamadorPage() {
  const firestore = useFirestore();

  const handleNovaChamada = async (novaChamada: { senha: string; guiche: string }) => {
    if (!firestore) {
      throw new Error("Firestore is not initialized");
    }

    const newCall: Omit<Chamada, 'id' | 'createdAt'> = {
      ...novaChamada,
      tipo: novaChamada.senha.toUpperCase().startsWith('P') ? 'PRIORITARIA' : 'NORMAL',
    };

    const chamadasCollection = collection(firestore, 'chamadas');
    await addDoc(chamadasCollection, {
      ...newCall,
      createdAt: serverTimestamp(),
    });
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md">
        <NovaChamadaForm onNovaChamada={handleNovaChamada} />
      </div>
    </main>
  );
}
