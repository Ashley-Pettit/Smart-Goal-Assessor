import { toast } from "@/hooks/use-toast";

export async function copyText(text: string, said: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast({ title: said });
  } catch {
    window.prompt("Copy this:", text);
  }
}
