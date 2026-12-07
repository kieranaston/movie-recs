export function EmptyState({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="px-4 py-20 text-center">
      <p className="text-xl font-semibold">{title}</p>
      {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
      {children}
    </div>
  );
}
