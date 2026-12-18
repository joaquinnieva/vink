'use client';

import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';

interface ScrollLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  offset?: number;
  children: ReactNode;
}

function ScrollLink({ to, offset = 0, className, children, onClick, ...props }: ScrollLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onClick?.(event);
    const target = document.getElementById(to);
    if (!target) {
      return;
    }
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
    window.history.replaceState(null, '', `#${to}`);
  };

  return (
    <a href={`#${to}`} onClick={handleClick} className={className} {...props}>
      {children}
    </a>
  );
}

export default ScrollLink;
