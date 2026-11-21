export default function CharacterCard({ name, role, description, children }) {
  return (
    <article className="bg-[#1F2A5C] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
      <div className="bg-[#F3E9D2] min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-sm">{children}</div>
      </div>

      <div className="p-6">
        <p className="text-[#C9A24B] text-xs uppercase tracking-widest">
          {role}
        </p>

        <h2 className="text-2xl font-bold mt-2">{name}</h2>

        <p className="text-white/60 text-sm leading-relaxed mt-3">
          {description}
        </p>
      </div>
    </article>
  );
}
