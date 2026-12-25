import type React from 'react';
import { navigateTo, routeToHref } from './router';

export interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string;
}

export default function Link({ href, onClick, target, rel, children, ...rest }: LinkProps) {
  const isExternal = /^(?:https?:|mailto:|tel:|\/\/)/i.test(href);
  const resolvedHref = isExternal ? href : routeToHref(href);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || isExternal) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    navigateTo(href);
  };

  return (
    <a
      href={resolvedHref}
      target={target}
      rel={target === '_blank' ? (rel ?? 'noreferrer') : rel}
      onClick={handleClick}
      {...rest}
    >
      {children}
    </a>
  );
}
