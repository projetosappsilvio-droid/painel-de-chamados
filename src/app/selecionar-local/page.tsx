"use client";

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Home, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Local } from '@/app/types';

export default function SelecionarLocalPage() {
  const firestore = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next');

  const locaisQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'locais'), orderBy('nome'));
  }, [firestore]);

  const { data: locais, isLoading } = useCollection<Local>(locaisQuery);

  const handleSelectLocal = (localId: string) => {
    if (next) {
      router.push(`${next}?localId=${localId}`);
    } else {
      // Fallback se o parâmetro 'next' não for passado
      router.push('/');
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <Link href="/" passHref>
        <Button variant="ghost" size="icon" className="absolute top-4 left-4">
          <Home className="h-6 w-6" />
          <span className="sr-only">Voltar para a página inicial</span>
        </Button>
      </Link>
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle>Selecione um Local</CardTitle>
          <CardDescription>Escolha o local que você deseja {next === '/painel' ? 'visualizar' : 'utilizar para chamar'}.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : locais && locais.length > 0 ? (
            <div className="flex flex-col gap-3">
              {locais.map((local) => (
                <Button
                  key={local.id}
                  variant="outline"
                  size="lg"
                  className="w-full justify-between"
                  onClick={() => handleSelectLocal(local.id)}
                >
                  {local.nome}
                  <ChevronRight className="h-5 w-5" />
                </Button>
              ))}
            </div>
          ) : (
            <div className="text-center p-4">
              <p className="text-muted-foreground mb-4">Nenhum local foi cadastrado ainda.</p>
              <Link href="/configuracoes" passHref>
                <Button>Cadastrar Locais</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
