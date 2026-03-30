type Props = {
  title: string;
  done?: boolean;
};

export default function HabitCard({ title, done }: Props) {
  return (
    <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl">

      <div className="flex items-center gap-3">
        <div className={`w-4 h-4 rounded-full ${done ? "bg-green-400" : "border border-white"}`}></div>
        <span>{title}</span>
      </div>

      <span className="text-sm opacity-70">
        {done ? "Done" : "Pending"}
      </span>

    </div>
  );
}