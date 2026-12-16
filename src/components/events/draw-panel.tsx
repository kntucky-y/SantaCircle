"use client";

import { useState, useTransition } from "react";
import { drawNames, undoDraw } from "@/actions/events";
import { GiftBox } from "@/components/art/gift-box";
import { Circle, type Seat } from "@/components/circle/circle";
import { LockedGift } from "@/components/circle/locked-gift";
import { PeopleCount } from "@/components/circle/people-count";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Notice } from "@/components/ui/notice";
import { formatCount } from "@/lib/format";

/** Long enough for the ring to finish its spin, even when the server answers at once. */
const SPIN_MS = 2200;

type Props = {
  eventId: string;
  status: "open" | "drawn" | "cancelled";
  people: Seat[];
  /** Why the current rules can't work, if they can't. */
  problem: string | null;
};

export function DrawPanel({ eventId, status, people, problem }: Props) {
  const [error, setError] = useState<string>();
  const [drawing, startDrawing] = useTransition();
  const missing = 3 - people.length;

  function draw() {
    setError(undefined);
    startDrawing(async () => {
      const [result] = await Promise.all([drawNames(eventId), new Promise((resolve) => setTimeout(resolve, SPIN_MS))]);
      if (!result.ok) setError(result.message);
    });
  }

  return (
    <section aria-label="Draw" className="grid grid-cols-1 gap-10 text-center">
      <Circle seats={people} state={drawing ? "drawing" : status === "drawn" ? "tied" : "gather"}>
        {drawing ? (
          <GiftBox open={false} shaking className="w-3/5" />
        ) : status === "drawn" ? (
          <LockedGift reply="No peeking" />
        ) : (
          <PeopleCount count={people.length} />
        )}
      </Circle>

      {status === "cancelled" && <Notice>This circle is cancelled. Everyone with the link can see that.</Notice>}

      {status === "drawn" && !drawing && (
        <div className="grid justify-items-center gap-3">
          <h2 className="text-2xl font-semibold">Names are drawn</h2>
          <p className="max-w-prose text-muted">
            Everyone can open the group link to see their person. Who drew whom stays hidden from you too.
          </p>
          <ConfirmButton
            label="Undo the draw"
            variant="plain"
            title="Undo the draw?"
            body="All matches are thrown away and the list unlocks, so you can fix it and draw again. People who already looked will get someone new."
            confirmLabel="Undo the draw"
            action={() => undoDraw(eventId)}
          />
        </div>
      )}

      {(status === "open" || drawing) && (
        <div className="grid justify-items-center gap-3">
          {missing > 0 ? (
            <p className="text-muted">
              {people.length === 0 ? "Share the link to fill your circle." : `You need ${formatCount(missing, "more person", "more people")} to draw names.`}
            </p>
          ) : problem ? (
            <Notice tone="error">{problem}</Notice>
          ) : (
            <>
              <p className="max-w-prose text-muted">Is everyone in? Nobody can join after the draw.</p>
              <Button busy={drawing} onClick={draw} className="min-h-12 px-8 text-lg">
                {drawing ? "Drawing names" : "Draw names"}
              </Button>
            </>
          )}
          {error && <Notice tone="error">{error}</Notice>}
        </div>
      )}
    </section>
  );
}
