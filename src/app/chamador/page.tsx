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
import type { Local } from "@/app/types";

export default function ChamadorPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const localId = searchParams.get('localId');

  const [local, setLocal] = useState<Local | null>(null);
  const [loadingLocal, setLoadingLocal] = useState(true);

  const localRef = useMemoFirebase(() => {
    if (!firestore || !localId) return null;
    return doc(firestore, 'locais', localId);
  }, [firestore, localId]);

  const { data: localData, isLoading: isDocLoading } = useDoc<Local>(localRef);

  useEffect(() => {
    if (!isDocLoading) {
      if (localData) {
        setLocal(localData);
      } else if (localId) {
         // Se não encontrar o local, redireciona ou mostra erro
         console.warn(`Local com ID ${localId} não encontrado.`);
         // Poderia redirecionar para a página de seleção de local
      }
      setLoadingLocal(false);
    }
  }, [localData, isDocLoading, localId, router]);

  useEffect(() => {
    if (!localId) {
      router.push('/selecionar-local?next=/chamador');
    }
  }, [localId, router]);

  const handleNovaChamada = async (novaChamada: { tutor: string; pet: string; prioridade: "N" | "P" }) => {
    if (!firestore || !local) {
      throw new Error("Firestore ou Local não está disponível");
    }

    const chamadasCollection = collection(firestore, 'chamadas');
    addDocumentNonBlocking(chamadasCollection, {
      ...novaChamada,
      local: local.nome, // Usar o nome do local
      localId: local.id, // Armazenar o ID do local
      createdAt: serverTimestamp(),
    });
  };

  if (loadingLocal || !local) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <div className="flex items-center gap-2 text-lg text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span>{localId ? `Carregando local...` : 'Redirecionando...'}</span>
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
               Realizando chamada para o local: <strong className="text-primary">{local?.nome}</strong>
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
