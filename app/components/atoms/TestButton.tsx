import { Button } from "~/components/ui/button";
import { RefreshCw } from "lucide-react";

interface TestButtonProps {
  onClick: () => void;
  loading?: boolean;
  className?: string;
}

export default function TestButton({
  onClick,
  loading = false,
  className = "",
}: TestButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={loading}
      variant="outline"
      size="sm"
      className={`border-gray-700 hover:border-indigo-600 hover:bg-indigo-600/10 transition-all ${className}`}
      data-testid="test-connection-button"
    >
      <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
      {loading ? "Testando..." : "Testar Conexão"}
    </Button>
  );
}
