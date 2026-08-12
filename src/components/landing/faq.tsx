const faqs = [
  {
    question: "What is Weekly Meal Builder?",
    answer:
      "Weekly Meal Builder is a planning system that turns your household size, grocery budget, and cooking time into a week of dinners — plus a grocery list, estimated quantities, leftovers, and a prep plan in one place.",
  },
  {
    question: "How does access work?",
    answer:
      "You pay once for lifetime access. After checkout, you unlock the full planner and can build weeks whenever you need. No subscription and no recurring charges.",
  },
  {
    question: "What if it's not for me?",
    answer:
      "If Weekly Meal Builder isn't a fit shortly after purchase, reach out and we'll do our best to make it right. We want the tool to actually help your week — not leave you stuck.",
  },
  {
    question: "Are grocery costs exact?",
    answer:
      "No. All grocery totals and quantity guidance are estimates. Prices vary by store, location, and season. Use them as planning orientation — not a guarantee of what you'll spend at checkout.",
  },
];

export function Faq() {
  return (
    <section className="border-b border-zinc-800/60 py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 className="text-center text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
          Frequently asked questions
        </h2>

        <div className="mt-12 space-y-3">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-zinc-800 bg-zinc-900/40 px-5 py-4 open:border-zinc-700"
            >
              <summary className="cursor-pointer list-none text-base font-medium text-zinc-100 marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-4">
                  {faq.question}
                  <span className="shrink-0 text-zinc-500 transition group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">{faq.answer}</p>
            </details>
          ))}

          <details className="group rounded-2xl border border-zinc-800 bg-zinc-900/40 px-5 py-4 open:border-zinc-700">
            <summary className="cursor-pointer list-none text-base font-medium text-zinc-100 marker:content-none [&::-webkit-details-marker]:hidden">
              <span className="flex items-center justify-between gap-4">
                How do I restore access on a new device?
                <span className="shrink-0 text-zinc-500 transition group-open:rotate-45">+</span>
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Use the{" "}
              <a href="/restore" className="text-emerald-400 underline-offset-2 hover:underline">
                restore access
              </a>{" "}
              page with the email you used at checkout. We&apos;ll send a link so you can get back
              into your account without buying again.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}
