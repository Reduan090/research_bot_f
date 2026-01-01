export default function PlagiarismMeter({ score }: { score: number }) {
  let color = "bg-green-500";
  if (score > 35) color = "bg-yellow-500";
  if (score > 60) color = "bg-orange-500";
  if (score > 80) color = "bg-red-500";

  return (
    <div className="w-full bg-gray-200 h-4 rounded-xl overflow-hidden">
      <div className={`${color} h-full transition-all duration-700`} style={{ width: `${score}%` }} />
    </div>
  );
}
