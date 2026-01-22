import { Card } from "~/components/ui/card";
import ActionButton from "~/components/atoms/ActionButton";
import { Play, AlertCircle } from "lucide-react";

interface JobControlProps {
  onStart: () => void;
  isRunning: boolean;
  canStart: boolean;
}

export default function JobControl({
  onStart,
  isRunning,
  canStart,
}: JobControlProps) {
  return (
    <Card className="bg-gradient-to-br from-indigo-600/10 to-purple-900/10 border-indigo-700/50 p-6">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-white mb-2">
            Controle de Curadoria
          </h2>
          <p className="text-gray-400">
            {isRunning
              ? "Processamento em andamento..."
              : "Inicie a varredura para processar imagens do bucket"}
          </p>
          {!canStart && !isRunning && (
            <div className="flex items-center gap-2 mt-3 text-amber-400 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>Verifique as conexões dos serviços antes de iniciar</span>
            </div>
          )}
        </div>
        <ActionButton
          onClick={onStart}
          loading={isRunning}
          icon={Play}
          disabled={!canStart || isRunning}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-6 text-lg"
        >
          Iniciar Varredura
        </ActionButton>
      </div>
    </Card>
  );
}
