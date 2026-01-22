interface LogLineProps {
  timestamp: string;
  message: string;
  type?: "info" | "success" | "warning" | "error";
}

export default function LogLine({
  timestamp,
  message,
  type = "info",
}: LogLineProps) {
  const typeColors = {
    info: "text-blue-400",
    success: "text-green-400",
    warning: "text-yellow-400",
    error: "text-red-400",
  };

  return (
    <div className="font-mono text-xs py-1 border-b border-gray-800/50">
      <span className="text-gray-500">[{timestamp}]</span>
      <span className={`ml-2 ${typeColors[type]}`}>{message}</span>
    </div>
  );
}
