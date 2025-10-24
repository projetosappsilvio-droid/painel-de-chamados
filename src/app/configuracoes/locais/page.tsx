
"use client";

import { useState, useEffect } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, doc, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Plus, Trash, Home, ChevronLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Ambiente, Local } from '@/app/types';
import Link from 'next/link';
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useRouter, useSearchParams } from 'next/navigation';

export default function LocaisConfigPage() {
  const firestore = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const ambienteId = searchParams.get('ambienteId');
  const { isUserLoading } = useUser();
  const { toast } = useToast();
  
  const [novoLocal, setNovoLocal] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  // Cria a consulta para os locais, devidamente memorizada
  const locaisQuery = useMemoFirebase(() => {
    if (!firestore || !ambienteId) return null;
    const locaisCollectionRef = collection(firestore, 'ambientes', ambienteId, 'locais');
    return query(locaisCollectionRef, orderBy('nome'));
  }, [firestore, ambienteId]);

  // Busca os locais usando a consulta memorizada
  const { data: locais, isLoading: isLoadingLocais } = useCollection<Local>(locaisQuery);

  const handleAddLocal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoLocal.trim() || !ambienteId || !firestore) return;

    setIsSubmitting(true);
    const locaisCollectionRef = collection(firestore, 'ambientes', ambienteId, 'locais');
    addDocumentNonBlocking(locaisCollectionRef, { nome: novoLocal });
    
    toast({ title: 'Sucesso!', description: `Local "${novoLocal}" adicionado.` });
    setNovoLocal('');
    setIsSubmitting(false);
  };

  const handleDeleteLocal = async (localId: string) => {
    if (!ambienteId || !firestore) return;
    
    const docRef = doc(firestore, 'ambientes', ambienteId, 'locais', localId);
    deleteDocumentNonBlocking(docRef);

    toast({ title: 'Sucesso!', description: 'Local removido.' });
  };
  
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
            <Link href="/configuracoes" passHref>
                <Button variant="ghost" size="icon">
                <ChevronLeft className="h-6 w-6" />
                <span className="sr-only">Voltar para Configurações</span>
                </Button>
            </Link>
        </div>

      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader>
          <CardTitle>Configurar Locais</CardTitle>
          <CardDescription>
            Adicione ou remova locais de chamada para o ambiente: <strong className="text-primary">{ambiente?.nome}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddLocal} className="flex gap-2 mb-6">
            <Input
              value={novoLocal}
              onChange={(e) => setNovoLocal(e.target.value)}
              placeholder="Nome do novo local (Ex: Consultório 1)"
              disabled={isSubmitting}
            />
            <Button type="submit" disabled={!novoLocal.trim() || isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span className="hidden sm:inline ml-2">Adicionar</span>
            </Button>
          </form>

          <div className="space-y-3">
            <h3 className="text-lg font-medium text-foreground">Locais Cadastrados</h3>
            {isLoadingLocais ? (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : locais && locais.length > 0 ? (
              <ul className="divide-y divide-border rounded-md border">
                {locais.map((local) => (
                  <li key={local.id} className="flex items-center justify-between p-3">
                    <span className="font-medium">{local.nome}</span>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteLocal(local.id!)}>
                      <Trash className="h-4 w-4 text-destructive" />
                      <span className="sr-only">Remover {local.nome}</span>
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-muted-foreground p-4">Nenhum local cadastrado para este ambiente.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
