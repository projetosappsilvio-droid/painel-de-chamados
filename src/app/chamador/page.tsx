
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Home } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useFirestore, useDoc, useMemoFirebase, useUser } from "@/firebase";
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
  const { user, isUserLoading } = useUser();

  const [ambiente, setAmbiente] = useState<Ambiente | null>(null);
  const [loading, setLoading] = useState(true);

  const ambienteRef = useMemoFirebase(() => {
    // Aguarda o firestore e o ID do ambiente, e também que o usuário seja carregado
    if (!firestore || !ambienteId || isUserLoading) return null;
    return doc(firestore, 'ambientes', ambienteId);
  }, [firestore, ambienteId, isUserLoading]);

  const { data: ambienteData, isLoading: isDocLoading } = useDoc<Ambiente>(ambienteRef);

  useEffect(() => {
    const isDataLoading = isUserLoading || isDocLoading;

    // Se não houver ID do ambiente na URL, redireciona imediatamente.
    if (!ambienteId) {
      setLoading(false);
      router.push('/');
      return;
    }
  
    // Só toma uma decisão quando o carregamento (usuário e documento) terminar.
    if (!isDataLoading) {
      if (ambienteData) {
        // Se os dados foram encontrados, atualiza o estado.
        setAmbiente(ambienteData);
      } else {
        // Se os dados não foram encontrados (e não estamos mais carregando), o documento não existe ou não há permissão.
        console.warn(`Ambiente com ID ${ambienteId} não encontrado.`);
        router.push('/');
      }
      // Marca o carregamento geral como concluído.
      setLoading(false);
    }
  }, [ambienteId, ambienteData, isUserLoading, isDocLoading, router]);
  

  const handleNovaChamada = async (novaChamada: { tutor: string; pet: string; prioridade: "N" | "P" }) => {
    if (!firestore || !ambiente || !ambiente.id) {
      throw new Error("Firestore ou Ambiente não está disponível");
    }

    const chamadasCollection = collection(firestore, 'ambientes', ambiente.id, 'chamadas');
    addDocumentNonBlocking(chamadasCollection, {
      ...novaChamada,
      ambienteNome: ambiente.nome, 
      ambienteId: ambiente.id,
      createdAt: serverTimestamp(),
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <div className="flex items-center gap-2 text-lg text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span>{ambienteId ? `Carregando terminal...` : 'Redirecionando...'}</span>
        </div>
      </div>
    );
  }

  // Se o carregamento terminou, mas o ambiente não foi encontrado (e o redirecionamento está em andamento)
  if (!ambiente) {
    return null; // Renderiza nada enquanto redireciona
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
