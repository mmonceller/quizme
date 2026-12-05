export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const hex = /^#[0-9a-f]{6}$/i.test(value) ? value : '#000000';
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-slate-700">{label}</span>
      <span className="flex h-10 items-center gap-3 rounded-lg border border-slate-300 bg-white px-2">
        <input type="color" value={hex} onChange={(e) => onChange(e.target.value)} className="h-7 w-9 cursor-pointer rounded" />
        <span className="font-mono text-[13px] uppercase text-slate-500">{value}</span>
      </span>
    </label>
  );
}
