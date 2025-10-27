
"use client";

import { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, limit, doc, onSnapshot } from "firebase/firestore";
import { useFirestore, useUser } from "@/firebase";
import type { Chamada, Ambiente } from "@/app/types";
import ChamadaPrincipalCard from '@/components/chamada-principal-card';
import HistoricoCard from '@/components/historico-card';
import { Separator } from '@/components/ui/separator';
import { Loader2, MonitorOff, Home, Volume2, Settings, Maximize } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { narrateCall } from '@/ai/flows/narrate-call-flow';
import { useRouter, useSearchParams } from 'next/navigation';

// Um pequeno arquivo de áudio WAV silencioso em base64 para "acordar" o AudioContext
const SILENT_AUDIO = "data:audio/wav;base64,UklGRjIAAABXQVZFZm10IBIAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

export default function PainelPage() {
  const firestore = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const ambienteId = searchParams.get('ambienteId');
  const { isUserLoading } = useUser();

  const [chamadaPrincipal, setChamadaPrincipal] = useState<Chamada | null>(null);
  const [historicoChamadas, setHistoricoChamadas] = useState<Chamada[]>([]);
  const [isNarrationEnabled, setIsNarrationEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [ambiente, setAmbiente] = useState<Ambiente | null>(null);
  const [loading, setLoading] = useState(true);
  const [chamadas, setChamadas] = useState<Chamada[]>([]);

  const ttsAudioRef = useRef<HTMLAudioElement>(null);
  const lastPlayedId = useRef<string | null>(null);
  const audioCache = useRef<Record<string, string>>({});
  const audioHandlerAttached = useRef(false);

  useEffect(() => {
    if (!ambienteId) {
      router.push('/');
      return;
    }
    if (isUserLoading) {
      return;
    }

    const unsub = onSnapshot(doc(firestore, "ambientes", ambienteId), (docSnap) => {
        if (docSnap.exists()) {
            setAmbiente({ id: docSnap.id, ...docSnap.data() } as Ambiente);
        } else {
            console.warn(`Ambiente com ID ${ambienteId} não encontrado.`);
            setAmbiente(null);
            setLoading(false);
            router.push('/');
        }
    }, (error) => {
        console.error("Erro ao buscar ambiente:", error);
        setAmbiente(null);
        setLoading(false);
        router.push('/');
    });

    return () => unsub();
  }, [ambienteId, isUserLoading, firestore, router]);

  useEffect(() => {
    if (!ambiente) return;

    const q = query(
      collection(firestore, "ambientes", ambiente.id!, "chamadas"),
      orderBy("createdAt", "desc"),
      limit(4)
    );

    const unsubscribeChamadas = onSnapshot(q, (snapshot) => {
      const chamadasData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Chamada));
      setChamadas(chamadasData);
      if (loading) setLoading(false);
    }, (error) => {
      console.error("Erro ao buscar chamadas:", error);
      setLoading(false);
    });

    return () => unsubscribeChamadas();
  }, [ambiente, firestore, loading]);


  const handleEnableAudioAndFullscreen = async () => {
    setIsAudioEnabled(true);

    // Solicita o modo de tela cheia
    try {
        if (document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
        }
    } catch(err) {
        console.warn("Não foi possível entrar em modo tela cheia automaticamente:", err);
    }

    // Prepara o áudio para tocar
    if (ttsAudioRef.current) {
        ttsAudioRef.current.src = SILENT_AUDIO;
        try {
            await ttsAudioRef.current.play();
            console.log("Audio context primed successfully.");
        } catch (error) {
            console.error("Error priming audio:", error);
        }
    }
  };

  const playNarration = async (chamada: Chamada) => {
    if (!isNarrationEnabled || !isAudioEnabled || !ttsAudioRef.current) return;
    
    const textToNarrate = `Atenção: Tutor ${chamada.tutor}, com o pet ${chamada.pet}, por favor, dirija-se ao ${chamada.local}.`;

    if (audioCache.current[textToNarrate]) {
        console.log("Playing from cache.");
        ttsAudioRef.current.src = audioCache.current[textToNarrate];
        await ttsAudioRef.current.play();
        return;
    }

    try {
        console.log("Generating new audio for:", textToNarrate);
        const { media } = await narrateCall(textToNarrate);
        if (media) {
            audioCache.current[textToNarrate] = media;
            ttsAudioRef.current.src = media;
            await ttsAudioRef.current.play();
        }
    } catch (error) {
        console.error("Erro ao gerar ou tocar a narração:", error);
    }
  };

  useEffect(() => {
    if (!isAudioEnabled) return;

    if (chamadas && chamadas.length > 0) {
        const novaChamadaPrincipal = chamadas[0];

        if (novaChamadaPrincipal.id !== lastPlayedId.current) {
            lastPlayedId.current = novaChamadaPrincipal.id;

            if (ttsAudioRef.current && !audioHandlerAttached.current) {
                ttsAudioRef.current.onplay = () => {
                    // Este evento é disparado quando o áudio começa a tocar.
                    // Atualiza a UI neste exato momento.
                    console.log("Audio started playing, updating UI.");
                    setChamadaPrincipal(novaChamadaPrincipal);
                    setHistoricoChamadas(chamadas.slice(1));
                };
                audioHandlerAttached.current = true;
            }
            
            playNarration(novaChamadaPrincipal);
        }
    } else if (chamadas) { 
        // Se a lista de chamadas ficar vazia
        setChamadaPrincipal(null);
        setHistoricoChamadas([]);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chamadas, isAudioEnabled, isNarrationEnabled]);
  
  if (loading || isUserLoading) {
    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-background">
            <div className="flex items-center gap-2 text-lg text-muted-foreground">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span>{ambienteId ? `Carregando painel...` : 'Redirecionando...'}</span>
            </div>
        </div>
    );
  }
  
  if (!ambiente && !loading) {
    return null; 
  }

  return (
    <main className="relative flex min-h-screen w-full bg-background font-body">
       {!isAudioEnabled && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/90 backdrop-blur-sm p-4 text-center">
          <div>
            <h2 className="text-3xl font-bold mb-4">Iniciar Painel</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">Clique no botão abaixo para habilitar o som e entrar em modo de tela cheia para uma experiência completa.</p>
            <Button size="lg" onClick={handleEnableAudioAndFullscreen}>
              <Maximize className="mr-2" /> Iniciar e Entrar em Tela Cheia
            </Button>
          </div>
        </div>
      )}
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon" >
            <Home className="h-6 w-6" />
            <span className="sr-only">Voltar para a página inicial</span>
          </Button>
        </Link>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setIsNarrationEnabled(!isNarrationEnabled)}
          title={isNarrationEnabled ? "Desativar Narração" : "Ativar Narração"}
          disabled={!isAudioEnabled}
        >
          <Volume2 className={`h-6 w-6 ${isNarrationEnabled ? 'text-primary' : 'text-muted-foreground'}`} />
           <span className="sr-only">{isNarrationEnabled ? "Desativar Narração" : "Ativar Narração"}</span>
        </Button>
         <Link href={`/configuracoes?ambienteId=${ambienteId}`} passHref>
          <Button variant="ghost" size="icon" title="Configurações">
            <Settings className="h-6 w-6" />
            <span className="sr-only">Configurações</span>
          </Button>
        </Link>
      </div>

      <div className="flex-1 p-4 md:p-8 lg:p-12">
        <header className="mb-8 md:mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-foreground font-headline text-center">Painel de Chamadas</h1>
          <p className="text-muted-foreground text-center mt-2">{ambiente?.nome || 'Acompanhe as senhas chamadas em tempo real.'}</p>
        </header>
        
        <div className="max-w-7xl mx-auto">
            <section aria-labelledby="chamada-atual-heading">
                <h2 id="chamada-atual-heading" className="sr-only">Chamada Atual</h2>
                {chamadaPrincipal ? (
                  <ChamadaPrincipalCard key={chamadaPrincipal.id} chamada={chamadaPrincipal} />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center bg-card shadow-lg rounded-lg p-12 min-h-[350px]">
                      <MonitorOff className="h-24 w-24 text-muted-foreground/50 mb-4" />
                      <h3 className="text-3xl font-bold text-foreground">Aguardando Chamada</h3>
                      <p className="text-muted-foreground mt-2">Nenhuma senha foi chamada neste ambiente ainda.</p>
                  </div>
                )}
            </section>
            
            {historicoChamadas.length > 0 && (
              <>
                <Separator className="my-8 md:my-12" />
                <section aria-labelledby="ultimas-chamadas-heading">
                    <h2 id="ultimas-chamadas-heading" className="text-3xl font-bold text-foreground mb-4 text-center md:text-left">Últimas Chamadas</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {historicoChamadas.map((chamada) => (
                          <HistoricoCard key={chamada.id} chamada={chamada} />
                      ))}
                    </div>
                </section>
              </>
            )}
        </div>
      </div>
      <audio ref={ttsAudioRef} preload="auto" />
    </main>
  );
}
