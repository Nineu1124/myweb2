"use client";
import { Dialog, Passage, useProjection } from "./Projection";
import { TicketStub } from "./Tickets";

export function Signal({ close }: { close: () => void }) {
  const { proof } = useProjection();
  return (
    <Dialog code="N–1124　/　TAKE 09" title="已归位。九格齐全。" onDismiss={close}>
      <p>放映机刚数完最后一格，下面传来一个声音。</p>
      <p className="red">
        第九格　/　{proof ? "数一数。我还在开关里。" : "听见了。你还记得我的片号。"}
      </p>
      <TicketStub number="01">替身演员</TicketStub>
      <p>「借你的票用一下。散场之后还有一场。」</p>
      <div className="actions">
        <Passage className="action" href="/archive/#tickets">
          查看票根夹 →
        </Passage>
      </div>
    </Dialog>
  );
}
