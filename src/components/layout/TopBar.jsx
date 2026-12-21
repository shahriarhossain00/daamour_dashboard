import { useEffect, useState } from "react";
import { Link } from "react-router";

function formatNow(now) {
  const date = now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const time = now.toLocaleTimeString("en-US");
  return { date, time };
}

export default function TopBar() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { date, time } = formatNow(now);

  return (
    <header className="sticky top-0 z-20 hidden h-16 items-center border-b border-[#E4E4E7] bg-white/90 px-8 backdrop-blur lg:grid lg:grid-cols-[1fr_auto_1fr]">
      <span />
      <Link to="/dashboard" aria-label="d'Aamour dashboard home">
        <img src="/logos/daamour-logo.png" alt="d'Aamour" className="h-11 w-auto" />
      </Link>
      <p className="justify-self-end text-sm text-[#71717A]">
        {date}
        <span className="mx-2 text-[#D4D4D8]">·</span>
        <span className="font-mono text-[#18181B] tabular-nums">{time}</span>
      </p>
    </header>
  );
}
