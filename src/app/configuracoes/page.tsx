"use client";

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Plus, Trash, X, Home } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Local } from '@/app/types';
import Link from 'next/link';

export default function ConfiguracoesPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [novoLocal, setNovoLocal] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const locaisCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'locais');
  }, [firestore]);

  const { data: locais, isLoading } = useCollection<Local>(locaisCollectionRef);

  const handleAddLocal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoLocal.trim() || !firestore) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(firestore, 'locais'), { nome: novoLocal });
      toast({ title: 'Sucesso!', description: `Local "${novoLocal}" adicionado.` });
      setNovoLocal('');
    } catch (error) {
      console.error("Erro ao adicionar local:", error);
      toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível adicionar o local.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteLocal = async (localId: string) => {
    if (!firestore) return;
    try {
      await deleteDoc(doc(firestore, 'locais', localId));
      toast({ title: 'Sucesso!', description: 'Local removido.' });
    } catch (error) {
      console.error("Erro ao remover local:", error);
      toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível remover o local.' });
    }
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
          <CardTitle>Configurar Locais de Atendimento</CardTitle>
          <CardDescription>Adicione ou remova os locais onde as chamadas serão realizadas e exibidas.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddLocal} className="flex gap-2 mb-6">
            <Input
              value={novoLocal}
              onChange={(e) => setNovoLocal(e.target.value)}
              placeholder="Nome do novo local (ex: Consultório 1)"
              disabled={isSubmitting}
            />
            <Button type="submit" disabled={!novoLocal.trim() || isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span className="hidden sm:inline ml-2">Adicionar</span>
            </Button>
          </form>

          <div className="space-y-3">
            <h3 className="text-lg font-medium text-foreground">Locais Cadastrados</h3>
            {isLoading ? (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : locais && locais.length > 0 ? (
              <ul className="divide-y divide-border rounded-md border">
                {locais.map((local) => (
                  <li key={local.id} className="flex items-center justify-between p-3">
                    <span className="font-medium">{local.nome}</span>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteLocal(local.id)}>
                      <Trash className="h-4 w-4 text-destructive" />
                      <span className="sr-only">Remover {local.nome}</span>
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-muted-foreground p-4">Nenhum local cadastrado ainda.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
