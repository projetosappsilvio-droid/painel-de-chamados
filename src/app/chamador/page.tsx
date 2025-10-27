"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Home, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useFirestore, useUser, useCollection, useMemoFirebase } from "@/firebase";
import { doc, onSnapshot, serverTimestamp, collection, query, orderBy } from "firebase/firestore";
import NovaChamadaForm from "@/components/nova-chamada-form";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Ambiente, Local } from "@/app/types";

export default function ChamadorPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const ambienteId = searchParams.get('ambienteId');
  const localId = searchParams.get('localId'); // Novo parâmetro
  const { isUserLoading } = useUser();

  const [ambiente, setAmbiente] = useState<Ambiente | null>(null);
  const [localFixo, setLocalFixo] = useState<Local | null>(null); // Novo estado para o local fixo
  const [loading, setLoading] = useState(true);

  // Busca os locais pré-definidos (apenas se não houver um local fixo)
  const locaisQuery = useMemoFirebase(() => {
    if (!firestore || !ambienteId || localId) return null;
    return query(collection(firestore, 'ambientes', ambienteId, 'locais'), orderBy('nome'));
  }, [firestore, ambienteId, localId]);

  const { data: locais, isLoading: isLoadingLocais } = useCollection<Local>(locaisQuery);

  useEffect(() => {
    if (!ambienteId) {
      router.push('/');
      return;
    }
    if (isUserLoading) return;

    let unsubAmbiente = () => {};
    let unsubLocal = () => {};

    const ambienteRef = doc(firestore, 'ambientes', ambienteId);
    unsubAmbiente = onSnapshot(ambienteRef, (docSnap) => {
      if (docSnap.exists()) {
        setAmbiente({ id: docSnap.id, ...docSnap.data() } as Ambiente);
      } else {
        console.warn(`Ambiente com ID ${ambienteId} não encontrado.`);
        router.push('/');
      }
    }, (error) => {
      console.error("Erro ao buscar ambiente:", error);
      router.push('/');
    });

    if (localId) {
      const localRef = doc(firestore, 'ambientes', ambienteId, 'locais', localId);
      unsubLocal = onSnapshot(localRef, (docSnap) => {
        if (docSnap.exists()) {
          setLocalFixo({ id: docSnap.id, ...docSnap.data() } as Local);
        } else {
          console.warn(`Local com ID ${localId} não encontrado.`);
          // Poderia redirecionar ou apenas não fixar o local
        }
        setLoading(false);
      }, (error) => {
        console.error("Erro ao buscar local:", error);
        setLoading(false);
      });
    } else {
      setLoading(false); // Se não há localId, paramos de carregar aqui
    }

    return () => {
      unsubAmbiente();
      unsubLocal();
    };
  }, [ambienteId, localId, isUserLoading, firestore, router]);

  const handleNovaChamada = async (novaChamada: { tutor: string; pet: string; local: string; prioridade: "N" | "P" }) => {
    if (!firestore || !ambiente || !ambiente.id) {
      throw new Error("Firestore ou Ambiente não está disponível");
    }

    const chamadasCollection = collection(firestore, 'ambientes', ambiente.id, 'chamadas');
    addDocumentNonBlocking(chamadasCollection, {
      ...novaChamada,
      local: localFixo?.nome || novaChamada.local, // Usa o local fixo se existir
      ambienteNome: ambiente.nome, 
      ambienteId: ambiente.id,
      createdAt: serverTimestamp(),
    });
  };

  const isPageLoading = (loading || isLoadingLocais || isUserLoading) && !ambiente;

  if (isPageLoading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <div className="flex items-center gap-2 text-lg text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span>{ambienteId ? `Carregando terminal...` : 'Redirecionando...'}</span>
        </div>
      </div>
    );
  }

  if (!ambiente) {
    return null;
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
               Ambiente: <strong className="text-primary">{ambiente.nome}</strong>
             </CardDescription>
             {localFixo && (
                <CardDescription className="flex items-center gap-2 pt-1 text-sm">
                    <Lock className="h-3 w-3 text-muted-foreground" />
                    Terminal dedicado ao local: <strong className="text-primary">{localFixo.nome}</strong>
                </CardDescription>
             )}
           </CardHeader>
           <CardContent>
             <NovaChamadaForm 
                onNovaChamada={handleNovaChamada} 
                locais={localFixo ? [localFixo] : (locais || [])}
                localFixo={localFixo}
            />
           </CardContent>
        </Card>
      </div>
    </main>
  );
}
