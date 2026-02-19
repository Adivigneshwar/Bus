import { Bus, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

type ViewType = 'student' | 'admin';

interface BottomNavProps {
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
}

const BottomNav = ({ activeView, onViewChange }: BottomNavProps) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="container max-w-lg mx-auto">
        <div className="flex">
          <button
            onClick={() => onViewChange('student')}
            className={cn(
              'nav-tab flex items-center justify-center gap-2 rounded-none',
              activeView === 'student' ? 'nav-tab-active' : 'nav-tab-inactive'
            )}
          >
            <Bus className="h-5 w-5" />
            <span>Student</span>
          </button>
          <button
            onClick={() => onViewChange('admin')}
            className={cn(
              'nav-tab flex items-center justify-center gap-2 rounded-none',
              activeView === 'admin' ? 'nav-tab-active' : 'nav-tab-inactive'
            )}
          >
            <Shield className="h-5 w-5" />
            <span>Driver Mode</span>
          </button>
        </div>
      </div>
      {/* Safe area for mobile devices */}
      <div className="h-safe-area-inset-bottom bg-card" />
    </nav>
  );
};

export default BottomNav;
