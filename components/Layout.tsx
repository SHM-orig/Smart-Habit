export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-[#0f172a] text-white">
      {children}
    </div>
  );
}