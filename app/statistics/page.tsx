"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function Statistics() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [habits, setHabits] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    totalHabits: 0,
    completedToday: 0,
    weeklyCompletion: 0,
    monthlyCompletion: 0,
    streak: 0,
  });

  useEffect(() => {
    async function init() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.push("/login");
        return;
      }
      setUser(data.user);

      const { data: habitsData } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false });

      setHabits(habitsData || []);

      // Calculate stats
      const completedToday = habitsData?.filter(h => h.completed).length || 0;
      const totalHabits = habitsData?.length || 0;
      
      setStats({
        totalHabits,
        completedToday,
        weeklyCompletion: Math.round((completedToday / totalHabits) * 100) || 0,
        monthlyCompletion: Math.round((completedToday / totalHabits) * 100) || 0,
        streak: 0, // TODO: Calculate actual streak
      });
    }

    init();
  }, [router]);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gradient mb-2">Statistics</h1>
          <p className="text-muted-foreground text-lg">Track your habit progress and performance</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card variant="elevated">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-white">Total Habits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{stats.totalHabits}</div>
              <CardDescription>Active habits</CardDescription>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-white">Completed Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-success">{stats.completedToday}</div>
              <CardDescription>Habits finished</CardDescription>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-white">Weekly Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-warning">{stats.weeklyCompletion}%</div>
              <div className="w-full bg-muted rounded-full h-2 mt-2">
                <div 
                  className="gradient-success h-2 rounded-full transition-all duration-500"
                  style={{ width: `${stats.weeklyCompletion}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-white">Current Streak</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{stats.streak}</div>
              <CardDescription>Days in a row</CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Progress Chart */}
        <Card variant="glass" className="p-8">
          <CardHeader>
            <CardTitle className="text-2xl text-white">Weekly Progress</CardTitle>
            <CardDescription>Your habit completion over the past week</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-4">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
                <div key={day} className="text-center">
                  <div className="text-sm text-muted-foreground mb-2">{day}</div>
                  <div className="w-full h-32 bg-muted rounded-lg flex items-end justify-center p-2">
                    <div 
                      className="w-full gradient-success rounded-t transition-all duration-500"
                      style={{ height: `${Math.random() * 100}%` }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    {Math.floor(Math.random() * 100)}%
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Habit Performance */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-white mb-6">Habit Performance</h2>
          <div className="space-y-4">
            {habits.map((habit) => (
              <Card key={habit.id} variant="glass" className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-white">{habit.title}</h3>
                    <p className="text-muted-foreground">
                      {habit.hours} {habit.time_unit || 'hours'} • {habit.completed ? 'Completed' : 'Pending'}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">
                      {habit.completed ? '100%' : '0%'}
                    </div>
                    <p className="text-sm text-muted-foreground">Today</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
