import { Badge } from "~/components/ui/badge";

type StatusType =
  | "idle"
  | "processing"
  | "success"
  | "error"
  | "connected"
  | "disconnected"
  | "running"
  | "completed";

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

const variants: Record<
  StatusType,
  { text: string; className: string }
> = {
  idle: { text: "Inativo", className: "bg-gray-700 text-gray-300" },
  processing: {
    text: "Processando",
    className: "bg-blue-600 text-white animate-pulse",
  },
  success: { text: "Sucesso", className: "bg-green-600 text-white" },
  error: { text: "Erro", className: "bg-red-600 text-white" },
  connected: { text: "Conectado", className: "bg-emerald-600 text-white" },
  disconnected: { text: "Desconectado", className: "bg-red-600 text-white" },
  running: { text: "Em Execução", className: "bg-blue-600 text-white" },
  completed: { text: "Concluído", className: "bg-green-600 text-white" },
};

export default function StatusBadge({
  status,
  className = "",
}: StatusBadgeProps) {
  const config = variants[status] || variants.idle;

  return (
    <Badge className={`${config.className} ${className}`}>{config.text}</Badge>
  );
}
