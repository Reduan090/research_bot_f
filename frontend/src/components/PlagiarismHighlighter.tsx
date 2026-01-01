interface Props {
  sentences: { sentence: string; score: number; label: string }[];
}

export default function PlagiarismHighlighter({ sentences }: Props) {
  const color = (s: number) => (s > 0.85 ? "bg-red-200" : s > 0.65 ? "bg-yellow-200" : "bg-green-200");

  return (
    <div className="p-4 rounded-xl border bg-white leading-7">
      {sentences.map((s, i) => (
        <span key={i} className={`${color(s.score)} px-1 rounded mr-1`}>
          {s.sentence}.
        </span>
      ))}
    </div>
  );
}
