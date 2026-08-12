export function Footer() {
  return (
    <footer className="py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
        <p className="text-sm text-zinc-500">
          © {new Date().getFullYear()} Weekly Meal Builder
        </p>
        <div className="flex items-center gap-6 text-sm">
          <a href="#pricing" className="text-zinc-400 transition hover:text-zinc-200">
            Pricing
          </a>
          <a href="/restore" className="text-zinc-400 transition hover:text-zinc-200">
            Restore access
          </a>
        </div>
      </div>
      <p className="mx-auto mt-6 max-w-6xl px-4 text-center text-xs text-zinc-600 sm:px-6 sm:text-left">
        Grocery costs and quantities are estimates only and may vary by store and location.
      </p>
    </footer>
  );
}
