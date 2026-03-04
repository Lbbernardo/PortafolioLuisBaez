"use client"

export function ScrollToTopButton() {
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="inline-flex h-14 items-center justify-center rounded-full bg-yellow-400 px-10 text-lg font-bold text-black shadow-lg shadow-yellow-400/25 transition-all hover:bg-yellow-300 hover:shadow-yellow-400/40 hover:scale-105"
    >
      EMPIEZA HOY
    </button>
  )
}
