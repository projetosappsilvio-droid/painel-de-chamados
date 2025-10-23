import { Card, CardContent } from "@/components/ui/card";
import { User, PawPrint } from "lucide-react";
import type { Chamada } from "@/app/types";
import { cn } from "@/lib/utils";

interface ChamadaPrincipalCardProps {
  chamada: Chamada;
}

export default function ChamadaPrincipalCard({ chamada }: ChamadaPrincipalCardProps) {
    return (
        <Card className={cn(
            "shadow-2xl animate-fade-in-down",
            "bg-secondary border-secondary-foreground/20"
        )}>
            <CardContent className="p-8 md:p-12 flex flex-col items-center justify-center text-center">
                <div className="flex items-center gap-4 my-2">
                    <User 
                      className={cn(
                        "h-10 w-10 md:h-12 md:w-12 text-primary"
                      )} 
                    />
                    <p className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground">{chamada.tutor}</p>
                </div>
                 <div className="flex items-center gap-4 my-4">
                    <PawPrint 
                      className={cn(
                        "h-8 w-8 md:h-10 md:w-10 text-primary/80"
                      )} 
                    />
                    <p className="text-4xl md:text-5xl font-bold text-foreground/80">{chamada.pet}</p>
                </div>
                <p className="text-2xl text-muted-foreground mt-4 font-semibold">dirija-se ao</p>
                <p className="text-6xl md:text-7xl font-extrabold text-primary">{chamada.local}</p>
            </CardContent>
        </Card>
    );
}
