"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Monitor, Terminal } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 font-body">
      <div className="text-center mb-12">
        <h1 className="text-5xl md:text-6xl font-extrabold text-foreground font-headline">Bem-vindo ao Painel de Chamadas</h1>
        <p className="text-muted-foreground text-lg mt-4">Selecione uma das opções abaixo para continuar.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full">
        <Link href="/painel" className="h-full">
          <Card className="h-full transform transition-transform hover:scale-105 hover:shadow-xl cursor-pointer bg-card">
            <CardHeader className="items-center text-center">
              <Monitor className="h-12 w-12 text-primary mb-4" />
              <CardTitle className="text-3xl">Painel de Visualização</CardTitle>
              <CardDescription className="text-base">
                Abra a tela que exibe as senhas chamadas em tempo real. Ideal para televisores e monitores.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" size="lg">Acessar Painel</Button>
            </CardContent>
          </Card>
        </Link>
        <Link href="/chamador" className="h-full">
          <Card className="h-full transform transition-transform hover:scale-105 hover:shadow-xl cursor-pointer bg-card">
            <CardHeader className="items-center text-center">
              <Terminal className="h-12 w-12 text-accent mb-4" />
              <CardTitle className="text-3xl">Terminal de Chamada</CardTitle>
              <CardDescription className="text-base">
                Abra o terminal para chamar novas senhas para os guichês de atendimento.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" size="lg" variant="secondary">Acessar Terminal</Button>
            </CardContent>
          </Card>
        </Link>
      </div>
    </main>
  );
}
