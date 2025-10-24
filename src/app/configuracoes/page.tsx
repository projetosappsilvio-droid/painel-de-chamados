"use client";

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Plus, Trash, Home } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Ambiente } from '@/app/types';
import Link from 'next/link';
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function ConfiguracoesPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [novoAmbiente, setNovoAmbiente] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // CORREÇÃO: Garante que a referência é para a coleção 'ambientes'
  const ambientesCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'ambientes');
  }, [firestore]);

  const { data: ambientes, isLoading } = useCollection<Ambiente>(ambientesCollectionRef);

  const handleAddAmbiente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoAmbiente.trim() || !firestore || !ambientesCollectionRef) return;

    setIsSubmitting(true);
    // Usa a referência correta da coleção para adicionar o novo documento
    addDocumentNonBlocking(ambientesCollectionRef, { nome: novoAmbiente });
    
    // Optimistic UI update
    toast({ title: 'Sucesso!', description: `Ambiente "${novoAmbiente}" adicionado.` });
    setNovoAmbiente('');
    setIsSubmitting(false);
  };

  const handleDeleteAmbiente = async (ambienteId: string) => {
    if (!firestore || !ambientesCollectionRef) return;
    
    // A exclusão já estava usando a referência correta, mas garantimos consistência.
    const docRef = doc(ambientesCollectionRef, ambienteId);
    deleteDocumentNonBlocking(docRef);

    // Optimistic UI update
    toast({ title: 'Sucesso!', description: 'Ambiente removido.' });
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center bg-gray-100 dark:bg-gray-900 p-4 pt-20">
       <Link href="/" passHref>
        <Button variant="ghost" size="icon" className="absolute top-4 left-4">
          <Home className="h-6 w-6" />
          <span className="sr-only">Voltar para a página inicial</span>
        </Button>
      </Link>
      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader>
          <CardTitle>Configurar Ambientes</CardTitle>
          <CardDescription>Adicione ou remova ambientes de chamada. Cada ambiente é independente.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddAmbiente} className="flex gap-2 mb-6">
            <Input
              value={novoAmbiente}
              onChange={(e) => setNovoAmbiente(e.target.value)}
              placeholder="Nome do novo cliente ou ambiente"
              disabled={isSubmitting}
            />
            <Button type="submit" disabled={!novoAmbiente.trim() || isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span className="hidden sm:inline ml-2">Adicionar</span>
            </Button>
          </form>

          <div className="space-y-3">
            <h3 className="text-lg font-medium text-foreground">Ambientes Cadastrados</h3>
            {isLoading ? (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : ambientes && ambientes.length > 0 ? (
              <ul className="divide-y divide-border rounded-md border">
                {ambientes.map((ambiente) => (
                  <li key={ambiente.id} className="flex items-center justify-between p-3">
                    <span className="font-medium">{ambiente.nome}</span>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteAmbiente(ambiente.id!)}>
                      <Trash className="h-4 w-4 text-destructive" />
                      <span className="sr-only">Remover {ambiente.nome}</span>
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-muted-foreground p-4">Nenhum ambiente cadastrado ainda.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
