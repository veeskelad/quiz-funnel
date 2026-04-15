const reviews = [
  {
    text: "I was skeptical but after week one, I actually slept through the night for the first time in months.",
    author: "Alex R., 31",
  },
  {
    text: "The daily check-ins kept me accountable. My energy is back and I stopped dreading Mondays.",
    author: "James K., 29",
  },
];

export function SocialProof() {
  return (
    <div className="mb-7 text-center">
      <div className="text-[28px] font-extrabold gradient-text">12,847</div>
      <div className="text-[13px] text-[#6B6B80] mb-5">people recovered with this plan</div>

      {reviews.map((r) => (
        <div
          key={r.author}
          className="border border-white/6 rounded-2xl p-4 text-left mb-2.5"
        >
          <div className="text-[13px] text-[#FFD700] tracking-widest mb-1.5">★★★★★</div>
          <p className="text-[13px] text-[#ccc] leading-relaxed italic mb-2">
            &ldquo;{r.text}&rdquo;
          </p>
          <div className="text-[11px] text-[#6B6B80]">— {r.author}</div>
        </div>
      ))}
    </div>
  );
}
