
"use client";

import { useState, useEffect } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, doc, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Home, ChevronLeft, TerminalSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Ambiente, Local } from '@/app/types';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

export default function SelecaoChamadorPage() {
  const firestore = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const ambienteId = searchParams.get('ambienteId');
  const { isUserLoading } = useUser();
  const { toast } = useToast();
  
  const [ambiente, setAmbiente] = useState<Ambiente | null>(null);
  const [loading, setLoading] = useState(true);

  // Busca dados do ambiente
  useEffect(() => {
    if (!ambienteId) {
      router.push('/');
      return;
    }
    if (isUserLoading) return;

    const unsub = onSnapshot(doc(firestore, "ambientes", ambienteId), (docSnap) => {
        if (docSnap.exists()) {
            setAmbiente({ id: docSnap.id, ...docSnap.data() } as Ambiente);
        } else {
            toast({ variant: 'destructive', title: 'Erro', description: 'Ambiente não encontrado.' });
            router.push('/');
        }
        setLoading(false);
    });

    return () => unsub();
  }, [ambienteId, firestore, isUserLoading, router, toast]);

  // Cria a consulta para os locais
  const locaisQuery = useMemoFirebase(() => {
    if (!firestore || !ambienteId) return null;
    const locaisCollectionRef = collection(firestore, 'ambientes', ambienteId, 'locais');
    return query(locaisCollectionRef, orderBy('nome'));
  }, [firestore, ambienteId]);

  // Busca os locais
  const { data: locais, isLoading: isLoadingLocais } = useCollection<Local>(locaisQuery);
  
  const isPageLoading = loading || isUserLoading;

  if (isPageLoading) {
      return (
         <div className="flex min-h-screen w-full items-center justify-center bg-background">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center bg-gray-100 dark:bg-gray-900 p-4 pt-20">
       <div className="absolute top-4 left-4 flex items-center gap-2">
            <Link href="/" passHref>
                <Button variant="ghost" size="icon">
                <Home className="h-6 w-6" />
                <span className="sr-only">Página Inicial</span>
                </Button>
            </Link>
        </div>

      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader>
          <CardTitle>Selecionar Terminal por Local</CardTitle>
          <CardDescription>
            Escolha um local para abrir um terminal de chamadas dedicado para o ambiente: <strong className="text-primary">{ambiente?.nome}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {isLoadingLocais && !locais ? (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : locais && locais.length > 0 ? (
              <ul className="divide-y divide-border rounded-md border">
                {locais.map((local) => (
                  <li key={local.id} className="flex items-center justify-between p-3">
                    <span className="font-medium">{local.nome}</span>
                     <Link href={`/chamador?ambienteId=${ambienteId}&localId=${local.id}`} passHref>
                        <Button variant="secondary">
                           <TerminalSquare className="h-5 w-5 mr-2" />
                           Acessar Terminal
                        </Button>
                     </Link>
                  </li>
                ))}
              </ul>
            ) : (
                <div className="text-center p-4">
                    <p className="text-muted-foreground mb-4">Nenhum local cadastrado para este ambiente.</p>
                    <Link href={`/configuracoes/locais?ambienteId=${ambienteId}`} passHref>
                        <Button variant="outline">Configurar Locais</Button>
                    </Link>
                </div>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
