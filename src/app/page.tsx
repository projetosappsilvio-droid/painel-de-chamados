"use client";

import { useState, useEffect } from 'react';
import NovaChamadaForm from '@/components/nova-chamada-form';
import ChamadaPrincipalCard from '@/components/chamada-principal-card';
import HistoricoCard from '@/components/historico-card';
import { Separator } from '@/components/ui/separator';
import { Loader2 } from 'lucide-react';

export interface Chamada {
  senha: string;
  guiche: string;
  tipo: 'NORMAL' | 'PRIORITARIA';
}

export default function Home() {
  const [chamadaPrincipal, setChamadaPrincipal] = useState<Chamada | null>(null);
  const [historicoChamadas, setHistoricoChamadas] = useState<Chamada[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setChamadaPrincipal({ senha: 'N123', guiche: '1', tipo: 'NORMAL' });
    setHistoricoChamadas([
      { senha: 'P045', guiche: '5', tipo: 'PRIORITARIA' },
      { senha: 'N122', guiche: '2', tipo: 'NORMAL' },
      { senha: 'N121', guiche: '4', tipo: 'NORMAL' },
    ]);
    setIsMounted(true);
  }, []);

  const handleNovaChamada = (novaChamada: { senha: string; guiche: string }) => {
    const newMainCall: Chamada = {
      ...novaChamada,
      tipo: novaChamada.senha.toUpperCase().startsWith('P') ? 'PRIORITARIA' : 'NORMAL',
    };

    setHistoricoChamadas(prev => {
      const newHistory = chamadaPrincipal ? [chamadaPrincipal, ...prev] : prev;
      return newHistory.slice(0, 3);
    });

    setChamadaPrincipal(newMainCall);
  };
  
  if (!isMounted) {
    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-background">
            <div className="flex items-center gap-2 text-lg text-muted-foreground">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span>Carregando painel...</span>
            </div>
        </div>
    );
  }

  return (
    <main className="flex min-h-screen w-full bg-background font-body">
      <div className="flex-1 p-4 md:p-8 lg:p-12">
        <header className="mb-8 md:mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-foreground font-headline text-center">Painel de Chamadas</h1>
          <p className="text-muted-foreground text-center mt-2">Acompanhe as senhas chamadas em tempo real.</p>
        </header>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
            <div className="lg:col-span-2 space-y-8">
                <section aria-labelledby="chamada-atual-heading">
                    <h2 id="chamada-atual-heading" className="text-3xl font-bold text-foreground mb-4">Chamada Atual</h2>
                    {chamadaPrincipal ? <ChamadaPrincipalCard key={chamadaPrincipal.senha + chamadaPrincipal.guiche} chamada={chamadaPrincipal} /> : <p>Aguardando nova chamada...</p>}
                </section>
                <Separator />
                <section aria-labelledby="ultimas-chamadas-heading">
                    <h2 id="ultimas-chamadas-heading" className="text-3xl font-bold text-foreground mb-4">Últimas Chamadas</h2>
                    {historicoChamadas.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {historicoChamadas.map((chamada, index) => (
                            <HistoricoCard key={index} chamada={chamada} />
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">Nenhuma chamada no histórico.</p>
                    )}
                </section>
            </div>
            <aside className="lg:col-span-1">
                <div className="sticky top-8">
                    <NovaChamadaForm onNovaChamada={handleNovaChamada} />
                </div>
            </aside>
        </div>
      </div>
    </main>
  );
}
