"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Header() {
  const [name, setName] = useState("");

  useEffect(() => {
    getProfile();
  }, []);

  async function getProfile() {
    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) return;

    const { data } = await supabase
      .from("profiles")
      .select("first_name, last_name")
      .eq("id", userData.user.id)
      .single();

    if (data) {
      setName(data.first_name + " " + data.last_name);
    }
  }

  return (
    <div className="flex justify-between items-center mb-6">

      <input
        placeholder="Search habits..."
        className="bg-white/10 px-4 py-2 rounded-xl outline-none"
      />

      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-white/20 rounded-full"></div>
        <span>{name || "User"}</span>
      </div>

    </div>
  );
}