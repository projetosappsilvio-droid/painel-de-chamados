"use client";

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Settings, Tv, TerminalSquare, MapPin, List } from 'lucide-react';
import Link from 'next/link';
import type { Ambiente } from '@/app/types';

export default function Home() {
  const firestore = useFirestore();

  const ambientesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'ambientes'), orderBy('nome'));
  }, [firestore]);

  const { data: ambientes, isLoading } = useCollection<Ambiente>(ambientesQuery);


  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <Link href="/configuracoes" passHref>
        <Button variant="ghost" size="icon" className="absolute top-4 right-4">
          <Settings className="h-6 w-6" />
          <span className="sr-only">Configurações</span>
        </Button>
      </Link>
      <div className="text-center mb-12">
        <h1 className="text-5xl md:text-6xl font-extrabold text-foreground font-headline">Painel de Chamadas</h1>
        <p className="text-muted-foreground text-lg mt-4">Selecione um ambiente para começar ou configure um novo.</p>
      </div>

      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader>
          <CardTitle>Ambientes Disponíveis</CardTitle>
          <CardDescription>Cada ambiente funciona de forma independente.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : ambientes && ambientes.length > 0 ? (
            <div className="flex flex-col gap-3">
              {ambientes.map((ambiente) => (
                 <Card key={ambiente.id} className="hover:bg-muted/50">
                   <CardHeader className="flex flex-row items-center justify-between p-4">
                     <div>
                      <CardTitle className="text-xl">{ambiente.nome}</CardTitle>
                      <CardDescription>ID: {ambiente.id}</CardDescription>
                     </div>
                     <div className="flex flex-wrap items-center justify-end gap-2">
                       <Link href={`/configuracoes/locais?ambienteId=${ambiente.id}`} passHref>
                         <Button variant="outline" size="icon" title="Configurar Locais de Chamada">
                           <MapPin className="h-5 w-5" />
                         </Button>
                       </Link>
                       <Link href={`/chamador/selecao?ambienteId=${ambiente.id}`} passHref>
                          <Button variant="outline" size="icon" title="Selecionar Terminal por Local">
                            <List className="h-5 w-5" />
                          </Button>
                       </Link>
                       <Link href={`/painel?ambienteId=${ambiente.id}`} passHref>
                         <Button variant="outline" size="icon" title="Acessar Painel de Exibição">
                           <Tv className="h-5 w-5" />
                         </Button>
                       </Link>
                        <Link href={`/chamador?ambienteId=${ambiente.id}`} passHref>
                          <Button variant="secondary" title="Acessar Terminal Geral">
                            <TerminalSquare className="h-5 w-5 md:mr-2" />
                            <span className="hidden md:inline">Terminal Geral</span>
                          </Button>
                        </Link>
                     </div>
                   </CardHeader>
                 </Card>
              ))}
            </div>
          ) : (
            <div className="text-center p-4">
              <p className="text-muted-foreground mb-4">Nenhum ambiente foi cadastrado ainda.</p>
              <Link href="/configuracoes" passHref>
                <Button>Criar primeiro ambiente</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
