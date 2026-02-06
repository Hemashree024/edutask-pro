
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  BarChart3, 
  Settings, 
  Plus, 
  Calendar,
  Zap,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
  Trophy
} from 'lucide-react';
import { Task, Priority, UserStats } from './types';
import AddTaskModal from './components/AddTaskModal';
import PomodoroTimer from './components/PomodoroTimer';
import { getMotivationalQuote } from './services/geminiService';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

type Tab = 'dashboard' | 'tasks' | 'analytics' | 'settings';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [quote, setQuote] = useState<string>('Loading inspiration...');
  const [stats, setStats] = useState<UserStats>({ xp: 0, level: 1, streak: 0 });

  useEffect(() => {
    const savedTasks = localStorage.getItem('edutask_tasks');
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    
    const savedStats = localStorage.getItem('edutask_stats');
    if (savedStats) setStats(JSON.parse(savedStats));

    getMotivationalQuote().then(setQuote);
  }, []);

  useEffect(() => {
    localStorage.setItem('edutask_tasks', JSON.stringify(tasks));
    localStorage.setItem('edutask_stats', JSON.stringify(stats));
  }, [tasks, stats]);

  const addTask = (task: Task) => {
    setTasks([...tasks, task]);
    addXp(10); // Reward for planning
  };

  const addXp = (amount: number) => {
    setStats(prev => {
      let newXp = prev.xp + amount;
      let newLevel = prev.level;
      const xpNeeded = newLevel * 200;
      
      if (newXp >= xpNeeded) {
        newXp -= xpNeeded;
        newLevel += 1;
        // Level up celebration could be triggered here
      }
      return { ...prev, xp: newXp, level: newLevel };
    });
  };

  const toggleTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    if (!task.completed) {
      addXp(50); // Significant reward for completion
    }
    
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const pendingCount = tasks.length - completedCount;

  const chartData = [
    { name: 'Completed', value: completedCount, color: '#4f46e5' },
    { name: 'Pending', value: pendingCount, color: '#e2e8f0' }
  ];

  const xpProgress = (stats.xp / (stats.level * 200)) * 100;

  return (
    <div className="flex flex-col h-screen max-w-screen-md mx-auto bg-slate-50 relative overflow-hidden">
      {/* Header with Gamification */}
      <header className="bg-white px-6 pt-8 pb-4 border-b border-slate-100 shrink-0">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">EduTask Pro</h1>
            <p className="text-slate-500 text-sm font-medium italic">Level {stats.level} Scholar 🎓</p>
          </div>
          <div className="flex items-center gap-2 bg-indigo-50 px-3 py-1.5 rounded-full text-indigo-600 font-bold text-sm">
            <Trophy size={16} />
            {stats.xp} XP
          </div>
        </div>
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700 ease-out"
            style={{ width: `${xpProgress}%` }}
          />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto px-6 py-6 hide-scrollbar">
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            {/* Quote Card */}
            <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-6 rounded-3xl text-white shadow-lg shadow-indigo-200 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                 <Sparkles size={120} />
               </div>
              <h2 className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-2">Daily Focus</h2>
              <p className="text-lg font-medium italic leading-snug relative z-10">"{quote}"</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded-xl text-green-600">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <div className="text-xl font-bold text-slate-800">{completedCount}</div>
                  <div className="text-xs text-slate-500 font-medium">Done</div>
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
                <div className="bg-amber-100 p-2 rounded-xl text-amber-600">
                  <Clock size={24} />
                </div>
                <div>
                  <div className="text-xl font-bold text-slate-800">{pendingCount}</div>
                  <div className="text-xs text-slate-500 font-medium">Pending</div>
                </div>
              </div>
            </div>

            {/* Pomodoro Timer */}
            <PomodoroTimer />

            {/* Upcoming Tasks Preview */}
            <section>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-800">Priority List</h3>
                <button onClick={() => setActiveTab('tasks')} className="text-indigo-600 text-sm font-semibold flex items-center gap-1">
                  All Plans <ArrowRight size={14} />
                </button>
              </div>
              <div className="space-y-3">
                {tasks.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 bg-white rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center gap-2">
                    <Sparkles size={32} />
                    <span className="font-medium">No tasks yet. Create one by voice!</span>
                  </div>
                ) : (
                  tasks.slice(0, 3).map(task => (
                    <div key={task.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between group hover:border-indigo-200 transition-all">
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => toggleTask(task.id)}
                          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'}`}
                        >
                          {task.completed && <CheckCircle2 size={16} className="text-white" />}
                        </button>
                        <div>
                          <h4 className={`font-semibold text-slate-800 ${task.completed ? 'line-through text-slate-400' : ''}`}>{task.title}</h4>
                          <p className="text-xs text-slate-500">{task.subject} • Due {task.dueDate}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                        task.priority === Priority.HIGH ? 'bg-red-50 text-red-600' :
                        task.priority === Priority.MEDIUM ? 'bg-amber-50 text-amber-600' :
                        'bg-blue-50 text-blue-600'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-bold text-slate-800">My Study Plan</h2>
            <div className="space-y-4">
              {tasks.length === 0 ? (
                 <div className="text-center py-20 opacity-50">
                    <CheckSquare size={64} className="mx-auto mb-4" />
                    <p>Your schedule is clear!</p>
                 </div>
              ) : tasks.map(task => (
                <div key={task.id} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex gap-4">
                      <button 
                        onClick={() => toggleTask(task.id)}
                        className={`w-7 h-7 mt-1 rounded-xl border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-green-500 border-green-500' : 'border-slate-300'}`}
                      >
                        {task.completed && <CheckCircle2 size={18} className="text-white" />}
                      </button>
                      <div>
                        <h3 className={`text-lg font-bold text-slate-800 leading-tight ${task.completed ? 'line-through opacity-50' : ''}`}>{task.title}</h3>
                        <p className="text-sm text-slate-500 font-medium">{task.subject}</p>
                      </div>
                    </div>
                    <button onClick={() => deleteTask(task.id)} className="text-slate-300 hover:text-red-500">
                      <Plus size={20} className="rotate-45" />
                    </button>
                  </div>
                  
                  {task.breakdown && task.breakdown.length > 0 && !task.completed && (
                    <div className="mt-4 pt-4 border-t border-slate-50 space-y-2">
                      <p className="text-[10px] font-bold text-indigo-500 uppercase flex items-center gap-1">
                        <Sparkles size={12} /> AI Strategy
                      </p>
                      {task.breakdown.map((step, idx) => (
                        <div key={idx} className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl">
                          <span className="w-5 h-5 flex items-center justify-center bg-white border border-slate-200 text-[10px] font-bold rounded-full text-slate-400 shrink-0">{idx + 1}</span>
                          <span className="text-sm text-slate-600">{step}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-4 mt-4 text-xs font-semibold text-slate-400">
                    <div className="flex items-center gap-1">
                      <Calendar size={14} /> {task.dueDate}
                    </div>
                    <div className={`px-2 py-0.5 rounded uppercase ${
                      task.priority === Priority.HIGH ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-500'
                    }`}>
                      {task.priority} Priority
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-bold text-slate-800">Growth Tracking</h2>
            
            <div className="bg-white p-6 rounded-3xl border border-slate-100">
              <h3 className="text-center font-bold text-slate-700 mb-4">Mastery Progress</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-around text-center mt-4">
                <div>
                  <div className="text-2xl font-bold text-indigo-600">{completedCount}</div>
                  <div className="text-xs text-slate-500">Mastered</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-300">{pendingCount}</div>
                  <div className="text-xs text-slate-500">Learning</div>
                </div>
              </div>
            </div>

            <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100 flex items-start gap-4">
              <div className="bg-indigo-600 text-white p-3 rounded-2xl shrink-0">
                <Trophy size={24} />
              </div>
              <div>
                <h3 className="font-bold text-indigo-900 mb-1">Scholar Achievements</h3>
                <p className="text-sm text-indigo-700 leading-relaxed">
                  You're currently in the top 15% of focused students this month! Earn <span className="font-bold">150 more XP</span> to reach Level {stats.level + 1}.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
           <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
             <h2 className="text-2xl font-bold text-slate-800">Customization</h2>
             <div className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm">
               {[
                 { icon: <Zap size={20} />, label: 'AI Strategy Intensity', value: 'High' },
                 { icon: <Calendar size={20} />, label: 'Cloud Sync', value: 'Active' },
                 { icon: <Clock size={20} />, label: 'Standard Focus Block', value: '25 min' },
                 { icon: <Trophy size={20} />, label: 'Show XP Badge', value: 'Always' },
               ].map((item, i) => (
                 <div key={i} className="flex items-center justify-between p-5 border-b border-slate-50 last:border-none">
                   <div className="flex items-center gap-4">
                     <div className="text-slate-400">{item.icon}</div>
                     <span className="font-medium text-slate-700">{item.label}</span>
                   </div>
                   <span className="text-indigo-600 font-bold text-sm">{item.value}</span>
                 </div>
               ))}
             </div>
             
             <button 
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="w-full bg-slate-200 text-slate-600 py-4 rounded-2xl font-bold hover:bg-red-50 hover:text-red-600 transition-all"
             >
               Reset Academic Journey
             </button>
           </div>
        )}
      </main>

      {/* FAB - Add Button */}
      {activeTab !== 'settings' && (
        <button 
          onClick={() => setIsModalOpen(true)}
          className="absolute bottom-24 right-6 w-16 h-16 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-full text-white shadow-xl shadow-indigo-200 flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40"
        >
          <Plus size={32} />
        </button>
      )}

      {/* Navigation Bar */}
      <nav className="bg-white border-t border-slate-100 px-6 pt-3 pb-8 flex justify-between items-center shrink-0">
        <NavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard size={24} />} label="Home" />
        <NavButton active={activeTab === 'tasks'} onClick={() => setActiveTab('tasks')} icon={<CheckSquare size={24} />} label="Plans" />
        <NavButton active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} icon={<BarChart3 size={24} />} label="Stats" />
        <NavButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<Settings size={24} />} label="Tools" />
      </nav>

      {/* Modals */}
      <AddTaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={addTask} 
      />
    </div>
  );
};

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
  >
    <div className={`p-1.5 rounded-xl ${active ? 'bg-indigo-50' : ''}`}>
      {icon}
    </div>
    <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
  </button>
);

export default App;
