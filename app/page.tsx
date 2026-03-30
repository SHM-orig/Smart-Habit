"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

export default function Home() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [habits, setHabits] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [hours, setHours] = useState("");
  const [timeUnit, setTimeUnit] = useState("hours");

  // ==================== INIT ====================
  useEffect(() => {
    async function init() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.push("/login");
        return;
      }

      setUser(user);

      // Profile
      let { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      // If profile doesn't exist, create one from user metadata
      if (!profileData) {
        const { data: userData } = await supabase.auth.getUser();
        const userName = userData.user?.user_metadata;

        const newProfile = {
          id: user.id,
          first_name: userName?.first_name || "",
          last_name: userName?.last_name || "",
          location: userName?.location || null,
          daily_streak: 0,
          last_streak_date: null,
        };

        const { data: createdProfile, error: insertError } = await supabase
          .from("profiles")
          .insert([newProfile])
          .select()
          .single();

        if (insertError) {
          console.error("Profile creation error:", insertError);
        } else {
          profileData = createdProfile;
        }
      }

      setProfile(profileData);

      // Habits
      const { data: habitsData } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      setHabits(habitsData || []);
    }

    init();
  }, [router]);

  // ==================== FUNCTIONS ====================
  async function addHabit() {
    if (!title || !hours || !user) return;

    const { data, error } = await supabase
      .from("habits")
      .insert([
        {
          title: title.trim(),
          hours: Number(hours),
          time_unit: timeUnit,
          completed: false,
          user_id: user.id,
        },
      ])
      .select();

    if (error) {
      alert(`Xato: ${error.message}`);
      return;
    }

    if (data?.[0]) {
      setHabits((prev) => [data[0], ...prev]);
    }

    setOpen(false);
    setTitle("");
    setHours("");
    setTimeUnit("hours");
  }

  async function editHabit(habit: any) {
    const newTitle = prompt("Yangi nom:", habit.title);
    if (!newTitle) return;

    const { error } = await supabase
      .from("habits")
      .update({ title: newTitle.trim() })
      .eq("id", habit.id);

    if (error) return;

    setHabits((prev) =>
      prev.map((h) =>
        h.id === habit.id ? { ...h, title: newTitle.trim() } : h
      )
    );
  }

  async function toggleComplete(habit: any) {
    const { error } = await supabase
      .from("habits")
      .update({ completed: !habit.completed })
      .eq("id", habit.id);

    if (error) return;

    const updatedHabits = habits.map((h) =>
      h.id === habit.id ? { ...h, completed: !h.completed } : h
    );

    setHabits(updatedHabits);

    // Streak
    const allCompleted = updatedHabits.every((h) => h.completed);
    if (!allCompleted) return;

    const today = new Date().toISOString().split("T")[0];
    if (profile?.last_streak_date === today) return;

    const newStreak = (profile?.daily_streak || 0) + 1;

    await supabase
      .from("profiles")
      .update({
        daily_streak: newStreak,
        last_streak_date: today,
      })
      .eq("id", user.id);

    setProfile((prev: any) => ({
      ...prev,
      daily_streak: newStreak,
      last_streak_date: today,
    }));
  }

  async function deleteHabit(id: number) {
    if (!user) return;

    const { error } = await supabase
      .from("habits")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      alert("O‘chirishda xato: " + error.message);
      return;
    }

    setHabits((prev) => prev.filter((h) => h.id !== id));
  }

  async function deleteAllHabits() {
    if (!user) return;
    if (!confirm("Barcha habitlarni o‘chirmoqchimisiz?")) return;

    const { error } = await supabase
      .from("habits")
      .delete()
      .eq("user_id", user.id);

    if (error) return;

    setHabits([]);
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  // ==================== UI HELPERS ====================
  const fullName =
    [profile?.first_name, profile?.last_name]
      .filter(Boolean)
      .join(" ")
      .trim() || "User";

  const avatarLetter = (
    profile?.first_name?.[0] ||
    profile?.last_name?.[0] ||
    "U"
  ).toUpperCase();

  const todayStr = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const hour = new Date().getHours();
  const greeting =
    hour >= 5 && hour < 12
      ? "Good morning"
      : hour >= 12 && hour < 17
      ? "Good afternoon"
      : hour >= 17 && hour < 21
      ? "Good evening"
      : "Sweet dreams";
  const emoji =
    hour >= 5 && hour < 12
      ? "🌅"
      : hour >= 12 && hour < 17
      ? "☀️"
      : hour >= 17 && hour < 21
      ? "🌆"
      : "🌙";

  const completedHabits = habits.filter((h) => h.completed).length;
  const totalHabits = habits.length;
  const completionRate =
    totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <div className="flex-1 p-4 sm:p-6 lg:p-8 lg:ml-0">
        {/* HEADER */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-gradient">
                  {greeting},{" "}
                  {profile?.first_name ? `${profile.first_name}` : "User"}!{" "}
                </h1>
                <span className="text-2xl sm:text-3xl">{emoji}</span>
              </div>
              <p className="text-muted-foreground text-sm sm:text-lg">{todayStr}</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Card variant="glass" className="px-4 sm:px-6 py-3 sm:py-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl bg-gradient-success text-white text-xl sm:text-2xl animate-pulse-slow">
                    🔥
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs sm:text-sm font-medium">
                      Daily Streak
                    </p>
                    <p className="text-white text-lg sm:text-2xl font-bold">
                      {profile?.daily_streak || 0} days
                    </p>
                  </div>
                </div>
              </Card>

              <Card variant="glass" className="px-4 sm:px-6 py-3 sm:py-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                    <span className="text-primary font-bold text-sm sm:text-base">
                      {avatarLetter}
                    </span>
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm sm:text-base">{fullName}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={logout}
                      className="h-auto p-0 text-muted-foreground hover:text-foreground text-xs sm:text-sm"
                    >
                      Logout
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <Card variant="elevated">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-white">
                  Total Habits
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {totalHabits}
                </div>
                <CardDescription>Active habits tracking</CardDescription>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-white">
                  Completed Today
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-success">
                  {completedHabits}
                </div>
                <CardDescription>Habs finished today</CardDescription>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-white">
                  Completion Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-warning">
                  {completionRate}%
                </div>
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

        {/* HABITS SECTION */}
        <div className="space-y-4">
          {habits.length === 0 ? (
            <Card variant="glass" className="p-6 sm:p-8 lg:p-12 text-center">
              <div className="text-4xl sm:text-5xl lg:text-6xl mb-4 sm:mb-6 animate-float">🚀</div>
              <CardTitle className="text-xl sm:text-2xl mb-3 sm:mb-4 text-white">
                No habits yet
              </CardTitle>
              <CardDescription className="text-base sm:text-lg mb-6 sm:mb-8 max-w-md mx-auto">
                Start building your better self. Add your first habit and stay
                consistent every day.
              </CardDescription>
              <Button
                variant="primary"
                size="lg"
                onClick={() => setOpen(true)}
                className="shadow-glow w-full sm:w-auto"
              >
                + Create your first habit
              </Button>
            </Card>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-white">Your Habits</h2>
                <Button
                  variant="outline"
                  onClick={deleteAllHabits}
                  className="text-destructive border-destructive hover:bg-destructive/10 w-full sm:w-auto"
                >
                  Delete All
                </Button>
              </div>

              <div className="grid gap-4">
                {habits.map((h, index) => (
                  <Card
                    key={h.id || `habit-${index}`}
                    variant="glass"
                    className={`p-4 sm:p-6 transition-all duration-300 hover:scale-[1.02] ${
                      h.completed ? "opacity-75" : ""
                    }`}
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex-1">
                        <h3
                          className={`text-lg sm:text-xl font-semibold transition-all duration-300 ${
                            h.completed
                              ? "line-through text-muted-foreground"
                              : "text-white"
                          }`}
                        >
                          {h.title}
                        </h3>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2">
                          <span className="text-muted-foreground flex items-center gap-1 text-sm">
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            {h.hours} {h.time_unit || "hours"}
                          </span>
                          {h.completed && (
                            <span className="text-success flex items-center gap-1 text-sm">
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                              Completed
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-row gap-2 sm:gap-3">
                        <Button
                          variant={h.completed ? "secondary" : "success"}
                          size="sm"
                          onClick={() => toggleComplete(h)}
                          className="flex-1 sm:flex-none"
                        >
                          {h.completed ? "Undo" : "Complete"}
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => editHabit(h)}
                          className="px-3"
                        >
                          ✏️
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteHabit(h.id)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10 px-3"
                        >
                          🗑️
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>

        {/* FLOATING BUTTON */}
        <Button
          variant="primary"
          size="xl"
          onClick={() => setOpen(true)}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 lg:bottom-8 lg:right-8 w-14 h-14 sm:w-16 sm:h-16 rounded-full shadow-glow hover:scale-110 transition-transform flex items-center justify-center z-30"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-6 h-6 sm:w-8 sm:h-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4v16m8-8H4"
            />
          </svg>
        </Button>

        {/* ADD MODAL */}
        <Modal
          isOpen={open}
          onClose={() => setOpen(false)}
          title="Add New Habit"
          size="md"
        >
          <div className="space-y-4">
            <Input
              placeholder="Enter habit name..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              label="Habit Name"
            />
            <Input
              placeholder="Enter hours..."
              type="number"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              label="Duration"
            />
            <Select
              value={timeUnit}
              onChange={(e) => setTimeUnit(e.target.value)}
              label="Time Unit"
              options={[
                { value: "minutes", label: "Minutes" },
                { value: "hours", label: "Hours" },
                { value: "days", label: "Days" },
                { value: "weeks", label: "Weeks" },
              ]}
            />

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button
                variant="primary"
                onClick={addHabit}
                disabled={!title || !hours}
                className="flex-1"
              >
                Save Habit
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
