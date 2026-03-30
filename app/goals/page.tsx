"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

export default function Goals() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [goals, setGoals] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [priority, setPriority] = useState("medium");

  useEffect(() => {
    async function init() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.push("/login");
        return;
      }
      setUser(data.user);

      // For now, we'll use habits as goals data
      const { data: habitsData } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false });

      // Transform habits into goals format
      const transformedGoals = habitsData?.map(habit => ({
        id: habit.id,
        title: habit.title,
        description: `Complete ${habit.hours} ${habit.time_unit || 'hours'} daily`,
        target_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        priority: 'medium',
        completed: habit.completed,
        progress: habit.completed ? 100 : 0,
      })) || [];

      setGoals(transformedGoals);
    }

    init();
  }, [router]);

  async function addGoal() {
    if (!title || !user) return;

    const newGoal = {
      id: Date.now(),
      title,
      description: description || 'No description',
      target_date: targetDate,
      priority,
      completed: false,
      progress: 0,
    };

    setGoals((prev) => [newGoal, ...prev]);
    setOpen(false);
    setTitle("");
    setDescription("");
    setTargetDate("");
    setPriority("medium");
  }

  function deleteGoal(id: number) {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }

  function toggleGoalComplete(id: number) {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === id
          ? { ...g, completed: !g.completed, progress: !g.completed ? 100 : 0 }
          : g
      )
    );
  }

  const priorityOptions = [
    { value: "low", label: "Low Priority" },
    { value: "medium", label: "Medium Priority" },
    { value: "high", label: "High Priority" },
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-destructive';
      case 'medium': return 'text-warning';
      case 'low': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress === 100) return 'gradient-success';
    if (progress >= 50) return 'gradient-warning';
    return 'gradient-primary';
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gradient mb-2">Goals</h1>
          <p className="text-muted-foreground text-lg">Set and track your long-term objectives</p>
        </div>

        {/* Goals Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card variant="elevated">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-white">Total Goals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{goals.length}</div>
              <CardDescription>Active goals</CardDescription>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-white">Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-success">
                {goals.filter(g => g.completed).length}
              </div>
              <CardDescription>Achieved goals</CardDescription>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-white">In Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-warning">
                {goals.filter(g => !g.completed).length}
              </div>
              <CardDescription>Active goals</CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Goals List */}
        <div className="space-y-4">
          {goals.length === 0 ? (
            <Card variant="glass" className="p-12 text-center">
              <div className="text-6xl mb-6 animate-float">🎯</div>
              <CardTitle className="text-2xl mb-4 text-white">No goals yet</CardTitle>
              <CardDescription className="text-lg mb-8 max-w-md mx-auto">
                Start setting meaningful goals to track your progress and achieve your dreams.
              </CardDescription>
              <Button 
                variant="primary" 
                size="lg" 
                onClick={() => setOpen(true)}
                className="shadow-glow"
              >
                + Create your first goal
              </Button>
            </Card>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Your Goals</h2>
                <Button 
                  variant="primary" 
                  onClick={() => setOpen(true)}
                  className="shadow-glow"
                >
                  + Add Goal
                </Button>
              </div>

              <div className="grid gap-4">
                {goals.map((goal) => (
                  <Card 
                    key={goal.id} 
                    variant="glass" 
                    className={`p-6 transition-all duration-300 hover:scale-[1.02] ${
                      goal.completed ? 'opacity-75' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex-1">
                        <h3 
                          className={`text-xl font-semibold transition-all duration-300 ${
                            goal.completed 
                              ? "line-through text-muted-foreground" 
                              : "text-white"
                          }`}
                        >
                          {goal.title}
                        </h3>
                        <p className="text-muted-foreground mt-1">{goal.description}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className={`text-sm ${getPriorityColor(goal.priority)}`}>
                            {goal.priority.charAt(0).toUpperCase() + goal.priority.slice(1)} Priority
                          </span>
                          <span className="text-sm text-muted-foreground">
                            Target: {new Date(goal.target_date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Button
                          variant={goal.completed ? "secondary" : "success"}
                          size="sm"
                          onClick={() => toggleGoalComplete(goal.id)}
                          className={goal.completed ? "" : "shadow-glow-success"}
                        >
                          {goal.completed ? "Completed" : "Mark Complete"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteGoal(goal.id)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </Button>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-muted rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full transition-all duration-500 ${getProgressColor(goal.progress)}`}
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                    <div className="text-right mt-2">
                      <span className="text-sm text-muted-foreground">{goal.progress}% Complete</span>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Add Goal Modal */}
        <Modal 
          isOpen={open} 
          onClose={() => setOpen(false)} 
          title="Add New Goal"
          size="md"
        >
          <div className="space-y-4">
            <Input
              placeholder="Enter goal title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              label="Goal Title"
            />
            
            <Input
              placeholder="Enter description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              label="Description"
            />

            <Input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              label="Target Date"
            />

            <Select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              label="Priority"
              options={priorityOptions}
            />

            <div className="flex gap-3 pt-4">
              <Button 
                variant="primary" 
                onClick={addGoal}
                disabled={!title}
                className="flex-1"
              >
                Save Goal
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}
