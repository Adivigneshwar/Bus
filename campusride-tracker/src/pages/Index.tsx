import { useState } from 'react';
import StudentView from '@/components/StudentView';
import Driver from '@/pages/Driver';
import BottomNav from '@/components/BottomNav';

type ViewType = 'student' | 'admin';

const Index = () => {
  const [activeView, setActiveView] = useState<ViewType>('student');

  return (
    <div className="min-h-screen bg-background">
      {activeView === 'student' ? <StudentView /> : <Driver />}
      <BottomNav activeView={activeView} onViewChange={setActiveView} />
    </div>
  );
};

export default Index;
