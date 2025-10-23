
"use client";

import NovaChamadaForm from '@/components/nova-chamada-form';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import type { Chamada } from '@/app/types';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';

export default function ChamadorPage() {
  const firestore = useFirestore();

  const handleNovaChamada = async (novaChamada: { tutor: string; pet: string; local: string }) => {
    if (!firestore) {
      throw new Error("Firestore is not initialized");
    }

    const newCall: Omit<Chamada, 'id' | 'createdAt'> = {
      ...novaChamada,
    };

    const chamadasCollection = collection(firestore, 'chamadas');
    await addDoc(chamadasCollection, {
      ...newCall,
      createdAt: serverTimestamp(),
    });
  };

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <Link href="/" passHref>
        <Button variant="ghost" size="icon" className="absolute top-4 left-4">
          <Home className="h-6 w-6" />
          <span className="sr-only">Voltar para a página inicial</span>
        </Button>
      </Link>
      <div className="w-full max-w-md">
        <NovaChamadaForm onNovaChamada={handleNovaChamada} />
      </div>
    </main>
  );
}
