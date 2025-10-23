import { Card, CardContent } from "@/components/ui/card";
import type { Chamada } from "@/app/types";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface HistoricoCardProps {
    chamada: Chamada;
}

export default function HistoricoCard({ chamada }: HistoricoCardProps) {
    const isPriority = chamada.tipo === 'PRIORITARIA';
    return (
        <Card className="bg-card animate-in fade-in">
            <CardContent className="p-4 flex justify-between items-center">
                <div className="flex flex-col">
                    <span className={cn("font-bold text-xl", isPriority ? 'text-amber-600' : 'text-foreground')}>{chamada.senha}</span>
                    <span className="text-sm text-muted-foreground">Guichê {chamada.guiche}</span>
                </div>
                {isPriority && <Star className="h-5 w-5 text-amber-500" fill="currentColor" aria-label="Chamada prioritária"/>}
            </CardContent>
        </Card>
    );
}
