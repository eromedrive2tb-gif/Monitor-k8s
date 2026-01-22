import { useState, useEffect } from 'react';
import axios from 'axios';
import MainLayout from '@/components/templates/MainLayout';
import ControlPanel from '@/components/organisms/ControlPanel';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [health, setHealth] = useState(null);
  const [stats, setStats] = useState(null);
  const [queueStats, setQueueStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [loading, setLoading] = useState(true);

  // Format timestamp
  const formatTime = () => {
    const now = new Date();
    return now.toLocaleTimeString('pt-BR');
  };

  // Add log entry
  const addLog = (message, type = 'info') => {
    setLogs(prev => [{ timestamp: formatTime(), message, type }, ...prev].slice(0, 50));
  };

  // Check health status
  const checkHealth = async () => {
    try {
      const response = await axios.get(`${API}/health`);
      setHealth(response.data);
      
      if (response.data.overall === 'healthy') {
        addLog('Todos os serviços estão operacionais', 'success');
      } else {
        addLog('Alguns serviços estão indisponíveis', 'warning');
      }
    } catch (error) {
      console.error('Health check failed:', error);
      addLog('Falha ao verificar status dos serviços', 'error');
      toast.error('Erro ao verificar status dos serviços');
    }
  };

  // Get queue statistics
  const getQueueStats = async () => {
    try {
      const response = await axios.get(`${API}/queue/stats`);
      setQueueStats(response.data);
      addLog(`Fila '${response.data.queue_name}' possui ${response.data.message_count} mensagens`, 'info');
    } catch (error) {
      console.error('Failed to get queue stats:', error);
      addLog('Falha ao obter estatísticas da fila', 'error');
    }
  };

  // Manual connection test
  const handleTestConnection = async () => {
    setIsTestingConnection(true);
    addLog('Iniciando teste de conexão manual...', 'info');
    toast.info('Testando conexões...');

    try {
      addLog('Testando conexão com DigitalOcean Spaces...', 'info');
      addLog('Testando conexão com RabbitMQ...', 'info');
      
      const response = await axios.post(`${API}/health/test`);
      setHealth(response.data);
      
      if (response.data.overall === 'healthy') {
        addLog('✓ Teste concluído: Todas as conexões estão funcionando', 'success');
        toast.success('Conexões testadas com sucesso!');
        
        // Atualizar estatísticas da fila após teste bem-sucedido
        await getQueueStats();
      } else {
        addLog('✗ Teste concluído: Algumas conexões falharam', 'error');
        toast.warning('Algumas conexões falharam no teste');
      }
      
    } catch (error) {
      console.error('Connection test failed:', error);
      addLog(`✗ Erro no teste de conexão: ${error.message}`, 'error');
      toast.error('Falha no teste de conexão');
    } finally {
      setIsTestingConnection(false);
    }
  };

  // Start curation scan
  const handleStartScan = async () => {
    if (health?.overall !== 'healthy') {
      toast.error('Verifique as conexões dos serviços antes de iniciar');
      return;
    }

    setIsRunning(true);
    addLog('Iniciando varredura de curadoria...', 'info');
    toast.info('Iniciando processamento...');

    try {
      addLog('Conectando ao DigitalOcean Spaces...', 'info');
      addLog('Conectando ao RabbitMQ...', 'info');
      
      const response = await axios.post(`${API}/scan/start`);
      const scanStats = response.data;
      
      setStats(scanStats);
      
      if (scanStats.status === 'completed') {
        addLog(`Varredura concluída com sucesso!`, 'success');
        addLog(`Total processado: ${scanStats.total_scanned} arquivos`, 'info');
        addLog(`Imagens enviadas: ${scanStats.images_sent}`, 'success');
        addLog(`Arquivos ignorados: ${scanStats.files_ignored}`, 'warning');
        
        if (scanStats.errors > 0) {
          addLog(`Erros encontrados: ${scanStats.errors}`, 'error');
        }
        
        toast.success(`Processamento concluído! ${scanStats.images_sent} imagens enviadas para a fila.`);
        
        // Atualizar estatísticas da fila após scan
        await getQueueStats();
      } else if (scanStats.status === 'error') {
        addLog(`Erro durante a varredura: ${scanStats.error_message}`, 'error');
        toast.error('Erro durante o processamento');
      }
      
    } catch (error) {
      console.error('Scan failed:', error);
      addLog(`Erro crítico: ${error.message}`, 'error');
      toast.error('Falha ao executar a varredura');
    } finally {
      setIsRunning(false);
      addLog('Processo finalizado', 'info');
    }
  };

  // Initial load
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      addLog('Inicializando dashboard...', 'info');
      await checkHealth();
      await getQueueStats();
      setLoading(false);
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-gray-400">Carregando dashboard...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <ControlPanel
        health={health}
        stats={stats}
        queueStats={queueStats}
        logs={logs}
        onStartScan={handleStartScan}
        onTestConnection={handleTestConnection}
        isRunning={isRunning}
        isTestingConnection={isTestingConnection}
      />
    </MainLayout>
  );
};

export default Dashboard;