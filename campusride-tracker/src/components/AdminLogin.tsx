import { useState, useRef, useEffect } from 'react';
import { Shield, Bus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AdminLoginProps {
  onLogin: () => void;
}

const AdminLogin = ({ onLogin }: AdminLoginProps) => {
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const CORRECT_PIN = '1234'; // Demo PIN

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    
    const newPin = [...pin];
    newPin[index] = value.slice(-1);
    setPin(newPin);
    setError('');

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all digits entered
    if (index === 3 && value) {
      const fullPin = [...newPin.slice(0, 3), value.slice(-1)].join('');
      handleSubmit(fullPin);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (submittedPin: string) => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (submittedPin === CORRECT_PIN) {
      onLogin();
    } else {
      setError('Incorrect PIN. Try again.');
      setPin(['', '', '', '']);
      inputRefs.current[0]?.focus();
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-8 animate-fade-in">
        {/* Logo */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary text-primary-foreground rounded-2xl mb-4 shadow-lg">
            <Bus className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">CampusRide</h1>
          <p className="text-muted-foreground mt-1">Admin Portal</p>
        </div>

        {/* PIN Entry */}
        <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Shield className="h-5 w-5 text-primary" />
            <span className="font-semibold text-foreground">Enter PIN</span>
          </div>

          <div className="flex justify-center gap-3 mb-6">
            {pin.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="password"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="pin-input"
                disabled={isLoading}
              />
            ))}
          </div>

          {error && (
            <p className="text-destructive text-sm text-center mb-4 animate-fade-in">
              {error}
            </p>
          )}

          <p className="text-xs text-muted-foreground text-center">
            Demo PIN: 1234
          </p>
        </div>

        <Button
          variant="ghost"
          className="w-full"
          onClick={() => window.history.back()}
        >
          Back to Student View
        </Button>
      </div>
    </div>
  );
};

export default AdminLogin;
