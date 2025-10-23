import { Card, CardContent } from "@/components/ui/card";
import { User, Star } from "lucide-react";
import type { Chamada } from "@/app/types";
import { cn } from "@/lib/utils";

interface ChamadaPrincipalCardProps {
  chamada: Chamada;
}

export default function ChamadaPrincipalCard({ chamada }: ChamadaPrincipalCardProps) {
    const isPriority = chamada.tipo === 'PRIORITARIA';
    const Icon = isPriority ? Star : User;

    return (
        <Card className={cn(
            "shadow-2xl animate-fade-in-down",
            isPriority ? "bg-accent/30 border-accent" : "bg-secondary border-secondary-foreground/20"
        )}>
            <CardContent className="p-8 md:p-12 flex flex-col items-center justify-center text-center">
                <p className="text-2xl text-muted-foreground font-semibold">SENHA</p>
                <div className="flex items-center gap-4 my-2">
                    <Icon 
                      className={cn(
                        "h-10 w-10 md:h-12 md:w-12",
                        isPriority ? "text-amber-500" : "text-primary"
                      )} 
                      fill={isPriority ? 'currentColor' : 'none'}
                    />
                    <p className="text-7xl md:text-8xl font-extrabold tracking-tighter text-foreground">{chamada.senha}</p>
                </div>
                <p className="text-2xl text-muted-foreground mt-4 font-semibold">dirija-se ao</p>
                <p className="text-6xl md:text-7xl font-extrabold text-primary">GUICHÊ {chamada.guiche}</p>
            </CardContent>
        </Card>
    );
}
