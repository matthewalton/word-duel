import type { CSSProperties, ReactNode } from "react";

import { fontStack } from "@/packs";

import s from "./skeleton.module.css";

/**
 * A screen's skeleton while its page loads (docs/standards.md section 3):
 * `children` are the screen's parts in its real classes, flat blocks where
 * its data goes, so the screen replaces it without anything moving. Inert:
 * nothing in it can be focused or pressed, its words hold their place
 * unseen, and screen readers hear only `status`. Its words are set in the
 * word font every pack's stack starts with, so they take the room the
 * screen's will, before the pack is known.
 */
export function Skeleton({
  status,
  children,
}: {
  status: string;
  children: ReactNode;
}) {
  return (
    <>
      <p className={s.status} role="status">
        {status}
      </p>
      <div
        className={s.skeleton}
        style={{ "--font-words": fontStack(undefined) } as CSSProperties}
        inert
      >
        {children}
      </div>
    </>
  );
}

/** Where a word or a number will be: a flat block `width` characters wide; `dim` on the dark grid. */
export function Bar({
  width,
  dim = false,
  className,
}: {
  width?: number;
  dim?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`${s.bar} ${dim ? s.dim : ""} ${className ?? ""}`}
      style={width == null ? undefined : { width: `${String(width)}ch` }}
    />
  );
}
