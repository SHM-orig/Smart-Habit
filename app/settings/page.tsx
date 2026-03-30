"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/Button";
import type { ButtonProps } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export default function Settings() {
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [location, setLocation] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isDark, setIsDark] = useState(false);

  // 🔥 LOAD PROFILE + THEME
  useEffect(() => {
  let mounted = true;

  async function load() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !mounted) return;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profile && mounted) {
      setFirst(profile.first_name || "");
      setLast(profile.last_name || "");
      setLocation(profile.location || "");
    }
  }

  load();

  return () => { mounted = false; };
}, []);

  // 🔥 UPDATE PROFILE
async function updateProfile() {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;

  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: first,
      last_name: last,
      location: location,
    })
    .eq("id", data.user.id)
    .select(); // 🔥 MUHIM

  if (error) {
    console.log("UPDATE ERROR:", error);
    alert("Error!");
    return;
  }

  alert("Profile updated!");
}

  // 🔐 CHANGE PASSWORD
  async function changePassword() {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Password updated!");
    setNewPassword("");
  }

  // 🌗 THEME
  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <div className="flex-1 p-8">
        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gradient mb-2">Settings</h1>
          <p className="text-muted-foreground text-lg">
            Manage your profile, preferences, and account settings
          </p>
        </div>

        <div className="grid gap-6 max-w-4xl">
          {/* PROFILE SECTION */}
          <Card variant="elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                  <span className="text-primary">👤</span>
                </div>
                Profile Information
              </CardTitle>
              <CardDescription>
                Update your personal information and profile details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  value={first}
                  onChange={(e) => setFirst(e.target.value)}
                  placeholder="Enter your first name"
                  label="First Name"
                />
                <Input
                  value={last}
                  onChange={(e) => setLast(e.target.value)}
                  placeholder="Enter your last name"
                  label="Last Name"
                />
              </div>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter your location"
                label="Location"
                icon={
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                }
              />
              <div className="flex justify-end">
                <Button variant="primary" onClick={updateProfile} className="shadow-glow">
                  Save Profile
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* PASSWORD SECTION */}
          <Card variant="elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-warning/20 flex items-center justify-center">
                  <span className="text-warning">🔐</span>
                </div>
                Security
              </CardTitle>
              <CardDescription>
                Change your password to keep your account secure
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                label="New Password"
                icon={
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                }
              />
              <div className="flex justify-end">
                <Button variant="secondary" onClick={changePassword}>
                  Update Password
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* APPEARANCE SECTION */}
          <Card variant="elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-success/20 flex items-center justify-center">
                  <span className="text-success">🎨</span>
                </div>
                Appearance
              </CardTitle>
              <CardDescription>
                Customize the look and feel of your experience
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-white">Theme</h4>
                  <p className="text-sm text-muted-foreground">Toggle between light and dark mode</p>
                </div>
                <Button variant="outline" onClick={toggleTheme}>
                  <span className="mr-2">🌙</span>
                  {isDark ? " Light Mode" : " Dark Mode"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* INFO SECTION */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
                  <span className="text-white">ℹ️</span>
                </div>
                About
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Version</span>
                  <span className="font-medium text-white">Smart Habit v1.0</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Description</span>
                  <span className="font-medium text-white text-right max-w-xs">
                    Build consistency and track your daily progress
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
