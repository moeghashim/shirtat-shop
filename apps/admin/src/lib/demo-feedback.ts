import { toast } from "@/components/ui/toast";
export function demoFeedback(action: string) {
  toast.add({
    title: `${action} · Demo only`,
    description: "This example does not send or save changes.",
    type: "info",
  });
}
export async function copyLink() {
  try {
    await navigator.clipboard.writeText(window.location.href);
    toast.add({ title: "Page link copied", type: "success" });
  } catch {
    toast.add({ title: "Copy unavailable", description: "Copy the address from your browser.", type: "error" });
  }
}
