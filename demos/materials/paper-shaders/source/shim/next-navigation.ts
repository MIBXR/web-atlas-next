import { useSyncExternalStore } from 'react';
import { getPathname, getPreviousRoute, navigateTo, subscribeRoute } from './router';

export function usePathname(): string {
  return useSyncExternalStore(subscribeRoute, getPathname, getPathname);
}

export function useRouter() {
  return {
    push(href: string) {
      navigateTo(href);
    },
    replace(href: string) {
      navigateTo(href);
    },
    back() {
      const bridge = (window as unknown as { AtlasEmbedDemo?: { hosted?: boolean } }).AtlasEmbedDemo;
      if (bridge?.hosted) {
        navigateTo(getPreviousRoute() ?? '/');
        return;
      }
      if (getPreviousRoute()) {
        window.history.back();
      } else {
        navigateTo('/');
      }
    },
  };
}
