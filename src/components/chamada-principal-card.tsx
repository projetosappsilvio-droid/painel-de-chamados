import { Card, CardContent } from "@/components/ui/card";
import { User, PawPrint, Star, MapPin } from "lucide-react";
import type { Chamada } from "@/app/types";
import { cn } from "@/lib/utils";

interface ChamadaPrincipalCardProps {
  chamada: Chamada;
}

export default function ChamadaPrincipalCard({ chamada }: ChamadaPrincipalCardProps) {
    const isPrioridade = chamada.prioridade === 'P';

    return (
        <Card className={cn(
            "shadow-2xl animate-fade-in-down",
            isPrioridade ? "bg-yellow-100 dark:bg-yellow-900/30 border-yellow-400/50" : "bg-secondary border-secondary-foreground/20"
        )}>
            <CardContent className="p-8 md:p-12 flex flex-col items-center justify-center text-center relative">
                {isPrioridade && (
                  <div className="absolute top-4 right-4 flex items-center gap-2 bg-yellow-400/80 text-yellow-900 font-bold px-3 py-1 rounded-full text-sm">
                    <Star className="h-4 w-4" />
                    <span>Prioridade</span>
                  </div>
                )}
                <div className="flex items-center gap-4 my-2">
                    <User 
                      className={cn(
                        "h-10 w-10 md:h-12 md:w-12",
                        isPrioridade ? "text-yellow-600" : "text-primary"
                      )} 
                    />
                    <p className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground">{chamada.tutor}</p>
                </div>
                 <div className="flex items-center gap-4 my-4">
                    <PawPrint 
                      className={cn(
                        "h-8 w-8 md:h-10 md:w-10",
                         isPrioridade ? "text-yellow-600/80" : "text-primary/80"
                      )} 
                    />
                    <p className="text-4xl md:text-5xl font-bold text-foreground/80">{chamada.pet}</p>
                </div>
                <p className="text-2xl text-muted-foreground mt-4 font-semibold">dirija-se ao</p>
                <p className={cn(
                  "text-6xl md:text-7xl font-extrabold",
                   isPrioridade ? "text-yellow-500" : "text-primary"
                )}>{chamada.local}</p>
            </CardContent>
        </Card>
    );
}
