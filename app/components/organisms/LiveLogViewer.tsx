import { Card } from "~/components/ui/card";
import { ScrollArea } from "~/components/ui/scroll-area";
import LogLine from "~/components/atoms/LogLine";

interface LogEntry {
  timestamp: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
}

interface LiveLogViewerProps {
  logs: LogEntry[];
}

export default function LiveLogViewer({ logs }: LiveLogViewerProps) {
  return (
    <Card className="bg-gray-950/80 border-gray-800 p-4 backdrop-blur-sm">
      <h3 className="text-lg font-semibold text-white mb-3">
        Logs de Execução
      </h3>
      <ScrollArea className="h-[300px] rounded-md border border-gray-800 bg-black/50 p-3">
        {logs && logs.length > 0 ? (
          logs.map((log, index) => (
            <LogLine
              key={index}
              timestamp={log.timestamp}
              message={log.message}
              type={log.type}
            />
          ))
        ) : (
          <div className="text-center text-gray-500 py-8">
            <p>Nenhum log disponível</p>
            <p className="text-xs mt-2">Inicie uma varredura para ver os logs</p>
          </div>
        )}
      </ScrollArea>
    </Card>
  );
}
