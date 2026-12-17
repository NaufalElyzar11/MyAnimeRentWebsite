'use client';

import type { CSSProperties, HTMLAttributes } from 'react';
import { useReveal } from '@/lib/motion';

type Props = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'article' | 'li' | 'section' | 'ol';
  /** Urutan untuk jeda berantai. */
  index?: number;
};

/** Konten meluncur masuk saat terlihat (mirip SmearIn di aplikasi). */
export function Reveal({ as = 'div', index = 0, className = '', style, ...rest }: Props) {
  const { ref, shown } = useReveal<HTMLElement>();
  const Tag = as as 'div';
  return (
    <Tag {...rest} ref={ref as never} className={`reveal${shown ? ' in' : ''} ${className}`.trim()}
      style={{ ...style, '--i': index % 8 } as CSSProperties} />
  );
}
