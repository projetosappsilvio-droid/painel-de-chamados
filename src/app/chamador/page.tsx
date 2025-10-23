
"use client";

import NovaChamadaForm from '@/components/nova-chamada-form';
import { useFirestore } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function ChamadorPage() {
  const firestore = useFirestore();

  const handleNovaChamada = async (novaChamada: { tutor: string; pet: string; local: string; prioridade: "N" | "P" }) => {
    if (!firestore) {
      throw new Error("Firestore is not initialized");
    }

    const chamadasCollection = collection(firestore, 'chamadas');
    // Use non-blocking write
    addDocumentNonBlocking(chamadasCollection, {
      ...novaChamada,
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
