import { Card, CardContent } from "@/components/ui/card";
import type { Chamada } from "@/app/types";
import { User, PawPrint, Star, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface HistoricoCardProps {
    chamada: Chamada;
}

export default function HistoricoCard({ chamada }: HistoricoCardProps) {
    const isPrioridade = chamada.prioridade === 'P';
    return (
        <Card className={cn("bg-card animate-in fade-in", isPrioridade && "border-yellow-400/50")}>
            <CardContent className="p-4 flex flex-col justify-center items-start gap-1">
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                        <User className="h-5 w-5 text-muted-foreground"/>
                        <span className="font-bold text-lg text-foreground">{chamada.tutor}</span>
                    </div>
                     {isPrioridade && <Star className="h-4 w-4 text-yellow-500" />}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground pl-1">
                     <PawPrint className="h-4 w-4"/>
                    <span>Pet: {chamada.pet}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground pl-1">
                    <MapPin className="h-4 w-4" />
                    <span>Local: {chamada.local}</span>
                </div>
            </CardContent>
        </Card>
    );
}
