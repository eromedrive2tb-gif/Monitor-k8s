import React from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

const ActionButton = ({ onClick, loading = false, children, icon: Icon, className = '', ...props }) => {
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
};

export default ActionButton;