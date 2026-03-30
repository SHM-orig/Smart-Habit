"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";

export default function HabitsPage() {
  const [habits, setHabits] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<any>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editHours, setEditHours] = useState("");

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;

      setUser(data.user);

      const { data: habitsData } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false });

      setHabits(habitsData || []);
    }

    load();
  }, []);

  async function deleteHabit(id: number) {
    const { error } = await supabase.from("habits").delete().eq("id", id);

    if (!error) {
      setHabits((prev) => prev.filter((h) => h.id !== id));
    }
  }

  async function editHabit(habit: any) {
    setEditingHabit(habit);
    setEditTitle(habit.title);
    setEditHours(habit.hours.toString());
    setEditModalOpen(true);
  }

  async function saveEditHabit() {
    if (!editingHabit || !editTitle || !editHours) return;

    const { error } = await supabase
      .from("habits")
      .update({ 
        title: editTitle,
        hours: Number(editHours)
      })
      .eq("id", editingHabit.id);

    if (!error) {
      setHabits((prev) =>
        prev.map((h) => 
          h.id === editingHabit.id 
            ? { ...h, title: editTitle, hours: Number(editHours) }
            : h
        )
      );
      setEditModalOpen(false);
      setEditingHabit(null);
      setEditTitle("");
      setEditHours("");
    }
  }

  async function deleteAllHabits() {
    if (!user) return;

    const confirmDelete = confirm("Delete ALL habits?");
    if (!confirmDelete) return;

    const { error } = await supabase
      .from("habits")
      .delete()
      .eq("user_id", user.id);

    if (error) {
      console.log("DELETE ALL ERROR:", error);
      return;
    }

    setHabits([]);
  }

  const totalHabits = habits.length;
  const completedHabits = habits.filter(h => h.completed).length;
  const completionRate = totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <div className="flex-1 p-8">
        {/* HEADER */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gradient mb-2">Your Habits</h1>
              <p className="text-muted-foreground text-lg">
                Manage and track all your habits in one place
              </p>
            </div>
            <Button 
              variant="outline" 
              onClick={deleteAllHabits}
              className="text-destructive border-destructive hover:bg-destructive/10"
            >
              <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete All
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card variant="elevated">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-white">Total Habits</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{totalHabits}</div>
                <CardDescription>All habits created</CardDescription>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-white">Completed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-success">{completedHabits}</div>
                <CardDescription>Habs marked as done</CardDescription>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-white">Completion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-warning">{completionRate}%</div>
                <div className="w-full bg-muted rounded-full h-2 mt-2">
                  <div 
                    className="gradient-success h-2 rounded-full transition-all duration-500"
                    style={{ width: `${completionRate}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* HABITS LIST */}
        {habits.length === 0 ? (
          <Card variant="glass" className="p-12 text-center">
            <div className="text-6xl mb-6 animate-float">📝</div>
            <CardTitle className="text-2xl mb-4 text-white">No habits yet</CardTitle>
            <CardDescription className="text-lg mb-8 max-w-md mx-auto">
              Start building your better self. Create your first habit and begin your journey to consistency.
            </CardDescription>
            <Button 
              variant="primary" 
              size="lg" 
              onClick={() => window.location.href = "/"}
              className="shadow-glow"
            >
              Create Your First Habit
            </Button>
          </Card>
        ) : (
          <div className="grid gap-4">
            {habits.map((habit, index) => (
              <Card 
                key={habit.id} 
                variant="glass" 
                className={`p-6 transition-all duration-300 hover:scale-[1.02] ${
                  habit.completed ? 'opacity-75' : ''
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-3 h-3 rounded-full ${
                        habit.completed 
                          ? 'bg-success animate-pulse-slow' 
                          : 'bg-warning'
                      }`} />
                      <h3 
                        className={`text-xl font-semibold transition-all duration-300 ${
                          habit.completed 
                            ? "line-through text-muted-foreground" 
                            : "text-white"
                        }`}
                      >
                        {habit.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {habit.hours} hours
                      </span>
                      <span className="text-muted-foreground flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {new Date(habit.created_at).toLocaleDateString()}
                      </span>
                      {habit.completed && (
                        <span className="text-success flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Completed
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => editHabit(habit)}
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteHabit(habit.id)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* EDIT MODAL */}
        <Modal 
          isOpen={editModalOpen} 
          onClose={() => setEditModalOpen(false)} 
          title="Edit Habit"
          size="md"
        >
          <div className="space-y-4">
            <Input
              placeholder="Enter habit name..."
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              label="Habit Name"
            />
            
            <Input
              placeholder="Enter hours..."
              type="number"
              value={editHours}
              onChange={(e) => setEditHours(e.target.value)}
              label="Daily Hours"
            />

            <div className="flex gap-3 pt-4">
              <Button 
                variant="primary" 
                onClick={saveEditHabit}
                disabled={!editTitle || !editHours}
                className="flex-1"
              >
                Save Changes
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setEditModalOpen(false)}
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
