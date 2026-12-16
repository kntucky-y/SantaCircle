import type { ReactNode } from "react";
import { Reveal } from "./reveal";
import { ChatScene, GiftScene, HatScene } from "./scenes";

const STEPS: Array<{ title: string; body: string; scene: ReactNode }> = [
  {
    title: "Share one link",
    body: "Name your circle and paste the link in your group chat. People pick a character, choose a PIN and add what they'd like. Nobody else has to make an account.",
    scene: <ChatScene />,
  },
  {
    title: "Draw when everyone's in",
    body: "It's the names-in-a-hat classic, minus the hat. Keep couples or housemates apart, and if your rules can't work, we tell you whose to change.",
    scene: <HatScene />,
  },
  {
    title: "Open your gift",
    body: "Everyone taps the same link, enters their PIN and unwraps their person, along with the wishlist to shop from.",
    scene: <GiftScene />,
  },
];

export function Steps() {
  return (
    <ol className="relative grid gap-12 md:gap-24">
      {/* The same thread that ties the circle together runs down the steps. */}
      <span aria-hidden="true" className="absolute top-2 bottom-2 left-4 w-0.5 -translate-x-1/2 bg-ribbon/40 md:left-1/2" />
      {STEPS.map((step, index) => (
        <li key={step.title} className="relative grid items-center gap-6 pl-12 md:grid-cols-2 md:gap-24 md:pl-0">
          <span
            aria-hidden="true"
            className="absolute top-0 left-4 grid size-8 -translate-x-1/2 place-items-center rounded-full bg-ribbon font-semibold text-canvas md:top-1/2 md:left-1/2 md:-translate-y-1/2"
          >
            {index + 1}
          </span>
          <Reveal className={index % 2 === 1 ? "md:order-last" : undefined}>
            <h3 className="text-2xl leading-tight font-semibold">{step.title}</h3>
            <p className="mt-2 max-w-prose text-muted">{step.body}</p>
          </Reveal>
          <Reveal delay={0.1}>{step.scene}</Reveal>
        </li>
      ))}
    </ol>
  );
}
