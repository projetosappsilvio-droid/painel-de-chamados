"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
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
    senha: z.string().regex(/^[NPnp]\d{1,5}$/, {
        message: "Formato inválido. Use N ou P seguido de números (ex: N123, P45)."
    }),
    guiche: z.string().regex(/^\d{1,3}$/, {
        message: "Guichê deve ser um número."
    }),
});

interface NovaChamadaFormProps {
    onNovaChamada: (data: { senha: string; guiche: string }) => Promise<void>;
}

export default function NovaChamadaForm({ onNovaChamada }: NovaChamadaFormProps) {
    const { toast } = useToast();
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            senha: "",
            guiche: "",
        },
    });

    const { isSubmitting } = form.formState;

    async function onSubmit(values: z.infer<typeof formSchema>) {
        try {
            await onNovaChamada({
                senha: values.senha.toUpperCase(),
                guiche: values.guiche
            });
            toast({
                title: "Sucesso!",
                description: `Senha ${values.senha.toUpperCase()} chamada para o guichê ${values.guiche}.`,
            });
            form.reset();
            form.setFocus("senha");
        } catch (error) {
            console.error("Erro ao chamar senha:", error);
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
                <CardDescription>Insira a senha e o guichê para chamar no painel.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="senha"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Senha</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: N123 ou P45" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="guiche"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Guichê</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: 5" type="number" {...field} />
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
                            Chamar Senha
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
