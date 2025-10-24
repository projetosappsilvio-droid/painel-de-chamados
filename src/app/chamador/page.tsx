"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Home } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import NovaChamadaForm from "@/components/nova-chamada-form";
import { serverTimestamp, collection } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Loader2 } from "lucide-react";
import type { Ambiente } from "@/app/types";

export default function ChamadorPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const ambienteId = searchParams.get('ambienteId');

  const [ambiente, setAmbiente] = useState<Ambiente | null>(null);
  const [loadingAmbiente, setLoadingAmbiente] = useState(true);

  const ambienteRef = useMemoFirebase(() => {
    if (!firestore || !ambienteId) return null;
    return doc(firestore, 'ambientes', ambienteId);
  }, [firestore, ambienteId]);

  const { data: ambienteData, isLoading: isDocLoading } = useDoc<Ambiente>(ambienteRef);

  useEffect(() => {
    // If no ID in URL, redirect immediately.
    if (!ambienteId) {
      router.push('/');
      return;
    }
  
    // When loading is finished...
    if (!isDocLoading) {
      if (ambienteData) {
        // If data is available, set it.
        setAmbiente(ambienteData);
      } else {
        // If no data, the document doesn't exist.
        console.warn(`Ambiente com ID ${ambienteId} não encontrado.`);
        router.push('/');
      }
      // In both cases (data or no data), loading is complete.
      setLoadingAmbiente(false);
    }
    // This effect depends on the loading state and the data itself.
  }, [ambienteData, isDocLoading, ambienteId, router]);
  

  const handleNovaChamada = async (novaChamada: { tutor: string; pet: string; prioridade: "N" | "P" }) => {
    if (!firestore || !ambiente) {
      throw new Error("Firestore ou Ambiente não está disponível");
    }

    const chamadasCollection = collection(firestore, 'ambientes', ambiente.id!, 'chamadas');
    addDocumentNonBlocking(chamadasCollection, {
      ...novaChamada,
      ambienteNome: ambiente.nome, 
      ambienteId: ambiente.id,
      createdAt: serverTimestamp(),
    });
  };

  if (loadingAmbiente) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <div className="flex items-center gap-2 text-lg text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span>{ambienteId ? `Carregando terminal...` : 'Redirecionando...'}</span>
        </div>
      </div>
    );
  }


  return (
    <main className="relative flex min-h-screen w-full items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <div className="absolute top-4 left-4 flex gap-2">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon" title="Página Inicial">
            <Home className="h-6 w-6" />
          </Button>
        </Link>
      </div>

      <div className="w-full max-w-md">
        <Card>
           <CardHeader>
             <CardTitle>Nova Chamada</CardTitle>
             <CardDescription>
               Ambiente: <strong className="text-primary">{ambiente?.nome}</strong>
             </CardDescription>
           </CardHeader>
           <CardContent>
             <NovaChamadaForm onNovaChamada={handleNovaChamada} />
           </CardContent>
        </Card>
      </div>
    </main>
  );
}
