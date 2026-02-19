import { AlertTriangle, Info, XCircle } from 'lucide-react';
import { Alert } from '@/types/bus';
import { cn } from '@/lib/utils';

interface AlertBannerProps {
  alerts: Alert[];
}

const AlertBanner = ({ alerts }: AlertBannerProps) => {
  if (alerts.length === 0) return null;

  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'urgent':
        return <XCircle className="h-5 w-5 flex-shrink-0" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 flex-shrink-0" />;
      default:
        return <Info className="h-5 w-5 flex-shrink-0" />;
    }
  };

  const getAlertStyles = (type: Alert['type']) => {
    switch (type) {
      case 'urgent':
        return 'alert-banner';
      case 'warning':
        return 'bg-warning text-warning-foreground rounded-xl p-4';
      default:
        return 'bg-primary/10 text-primary rounded-xl p-4';
    }
  };

  return (
    <div className="space-y-3 animate-fade-in">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={cn(
            'flex items-start gap-3',
            getAlertStyles(alert.type)
          )}
        >
          {getAlertIcon(alert.type)}
          <div className="flex-1 min-w-0">
            <p className="font-medium leading-snug">{alert.message}</p>
            <p className="text-xs opacity-80 mt-1">
              {alert.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AlertBanner;
