"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BellRing, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
    tutor: z.string().min(2, {
        message: "O nome do tutor deve ter pelo menos 2 caracteres."
    }),
    pet: z.string().min(2, {
        message: "O nome do pet deve ter pelo menos 2 caracteres."
    }),
    local: z.string().min(1, {
        message: "O local é obrigatório."
    }),
});

interface NovaChamadaFormProps {
    onNovaChamada: (data: { tutor: string; pet: string; local: string }) => Promise<void>;
}

export default function NovaChamadaForm({ onNovaChamada }: NovaChamadaFormProps) {
    const { toast } = useToast();
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            tutor: "",
            pet: "",
            local: "",
        },
    });

    const { isSubmitting } = form.formState;

    async function onSubmit(values: z.infer<typeof formSchema>) {
        try {
            await onNovaChamada(values);
            toast({
                title: "Sucesso!",
                description: `Chamada para ${values.tutor} realizada com sucesso.`,
            });
            form.reset();
            form.setFocus("tutor");
        } catch (error) {
            console.error("Erro ao chamar:", error);
            toast({
                variant: "destructive",
                title: "Erro",
                description: "Não foi possível realizar a chamada. Tente novamente.",
            });
        }
    }

    return (
        <Card className="shadow-lg">
            <CardHeader>
                <CardTitle>Nova Chamada</CardTitle>
                <CardDescription>Insira os dados para realizar uma nova chamada no painel.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="tutor"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tutor</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: João da Silva" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="pet"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Pet</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: Rex" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="local"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Local</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: Consultório 2" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                            {isSubmitting ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <BellRing className="mr-2 h-4 w-4" />
                            )}
                            Chamar
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
