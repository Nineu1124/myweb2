import type { ReactNode } from "react";
import { Passage } from "./Projection";

export const github = "https://github.com/Nineu1124";
const filingNumber = "蜀ICP备2026041380号";
export function Filing({ detailed = false }: { detailed?: boolean }) {
  return (
    <Passage href="https://beian.miit.gov.cn/">
      {detailed ? (
        <>
          ICP 备案信息<strong>{filingNumber}</strong>
        </>
      ) : (
        filingNumber
      )}
    </Passage>
  );
}

export function Mark() {
  return (
    <span className="matrix" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  );
}

export function Margin({ children }: { children: ReactNode }) {
  return (
    <>
      <aside className="annotation">
        <b>作者批注</b>
        {children}
      </aside>
      <noscript>
        <details>
          <summary>显示作者批注</summary>
          {children}
        </details>
      </noscript>
    </>
  );
}
