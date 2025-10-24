
"use client";

import { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, limit, Timestamp, doc, onSnapshot } from "firebase/firestore";
import { useFirestore, useUser } from "@/firebase";
import type { Chamada, Ambiente } from "@/app/types";
import ChamadaPrincipalCard from '@/components/chamada-principal-card';
import HistoricoCard from '@/components/historico-card';
import { Separator } from '@/components/ui/separator';
import { Loader2, MonitorOff, Home, Volume2, BellRing, Settings } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { narrateCall } from '@/ai/flows/narrate-call-flow';
import { useRouter, useSearchParams } from 'next/navigation';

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

  const alertAudioRef = useRef<HTMLAudioElement>(null);
  const ttsAudioRef = useRef<HTMLAudioElement>(null);
  const lastPlayedId = useRef<string | null>(null);

  useEffect(() => {
    if (!ambienteId) {
      router.push('/');
      return;
    }
    if (isUserLoading) {
      return;
    }

    const ambienteRef = doc(firestore, 'ambientes', ambienteId);
    const unsubscribeAmbiente = onSnapshot(
      ambienteRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setAmbiente({ id: docSnap.id, ...docSnap.data() } as Ambiente);
        } else {
          console.warn(`Ambiente com ID ${ambienteId} não encontrado.`);
          setAmbiente(null);
          setLoading(false);
          router.push('/');
        }
      },
      (error) => {
        console.error("Erro ao buscar ambiente:", error);
        setAmbiente(null);
        setLoading(false);
        router.push('/');
      }
    );

    return () => unsubscribeAmbiente();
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


  const handleEnableAudio = () => {
    setIsAudioEnabled(true);
    // Tenta tocar e pausar o audio para contornar restrições do navegador
    alertAudioRef.current?.play().then(() => {
      alertAudioRef.current?.pause();
      alertAudioRef.current!.currentTime = 0;
    }).catch(() => {});
    ttsAudioRef.current?.play().then(() => {
        ttsAudioRef.current?.pause();
        ttsAudioRef.current!.currentTime = 0;
    }).catch(() => {});
  };

  useEffect(() => {
    if (chamadas && chamadas.length > 0) {
        const novaChamadaPrincipal = chamadas[0];

        // Verifica se é uma chamada nova e diferente da que já tocou
        if (novaChamadaPrincipal.id !== chamadaPrincipal?.id && novaChamadaPrincipal.id !== lastPlayedId.current) {
            setChamadaPrincipal(novaChamadaPrincipal);
            setHistoricoChamadas(chamadas.slice(1));

            if (isAudioEnabled) {
                lastPlayedId.current = novaChamadaPrincipal.id;
                alertAudioRef.current?.play().catch(e => console.error("Error playing alert sound:", e));
            }
        }
    } else if (chamadas) { // chamadas não é undefined, mas pode ser vazio
        setChamadaPrincipal(null);
        setHistoricoChamadas([]);
    }
  }, [chamadas, isAudioEnabled, chamadaPrincipal?.id]);


 useEffect(() => {
    const alertAudio = alertAudioRef.current;
    if (!alertAudio || !isAudioEnabled) return;

    const playNarrationAfterAlert = async () => {
        if (chamadaPrincipal && isNarrationEnabled && ttsAudioRef.current) {
            try {
                const textToNarrate = `Atenção: Tutor ${chamadaPrincipal.tutor}, com o pet ${chamadaPrincipal.pet}, por favor, dirija-se ao ${chamadaPrincipal.local}.`;
                const { media } = await narrateCall(textToNarrate);
                if (media) {
                    ttsAudioRef.current.src = media;
                    await ttsAudioRef.current.play();
                }
            } catch (error) {
                console.error("Erro ao gerar ou tocar a narração:", error);
            }
        }
    };

    alertAudio.addEventListener('ended', playNarrationAfterAlert);

    return () => {
        alertAudio.removeEventListener('ended', playNarrationAfterAlert);
    };
}, [isAudioEnabled, isNarrationEnabled, chamadaPrincipal]);
  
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
    // A lógica de redirecionamento já existe no useEffect, aqui apenas evitamos renderizar
    return null; 
  }

  return (
    <main className="relative flex min-h-screen w-full bg-background font-body">
       {!isAudioEnabled && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/90 backdrop-blur-sm">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4">Habilitar Áudio</h2>
            <p className="text-muted-foreground mb-6">Clique no botão abaixo para permitir a reprodução de sons de notificação.</p>
            <Button size="lg" onClick={handleEnableAudio}>
              <BellRing className="mr-2" /> Habilitar Som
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
        >
          <Volume2 className={`h-6 w-6 ${isNarrationEnabled ? 'text-primary' : 'text-muted-foreground'}`} />
           <span className="sr-only">{isNarrationEnabled ? "Desativar Narração" : "Ativar Narração"}</span>
        </Button>
         <Link href="/configuracoes" passHref>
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
      <audio ref={alertAudioRef} src="https://github.com/firebase/firebase-ios-sdk/blob/main/FirebaseInAppMessaging/Tests/Integration/Resources/alert.mp3?raw=true" preload="auto"></audio>
      <audio ref={ttsAudioRef} preload="none" />
    </main>
  );
}
