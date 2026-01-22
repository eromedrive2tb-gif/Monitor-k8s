import { Button, type ButtonProps } from "~/components/ui/button";
import { Loader2, type LucideIcon } from "lucide-react";

interface ActionButtonProps extends ButtonProps {
  loading?: boolean;
  icon?: LucideIcon;
}

export default function ActionButton({
  onClick,
  loading = false,
  children,
  icon: Icon,
  className = "",
  ...props
}: ActionButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={loading}
      className={`relative ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Processando...
        </>
      ) : (
        <>
          {Icon && <Icon className="mr-2 h-4 w-4" />}
          {children}
        </>
      )}
    </Button>
  );
}
