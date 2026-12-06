import { Outlet, createRootRoute } from '@tanstack/react-router'
import { createElement } from 'react'

import { NotFound } from './upstream/src/site/not-found'
import { Route as LocaleRouteImport } from './upstream/src/routes/{-$locale}/route'
import { Route as HomeRouteImport } from './upstream/src/routes/{-$locale}/index'
import { Route as NotFoundRouteImport } from './upstream/src/routes/{-$locale}/404'
import { Route as ChangelogRouteImport } from './upstream/src/routes/{-$locale}/changelog'
import { Route as SponsorsRouteImport } from './upstream/src/routes/{-$locale}/sponsors'
import { Route as DocsLayoutRouteImport } from './upstream/src/routes/{-$locale}/docs/route'
import { Route as DocsIndexRouteImport } from './upstream/src/routes/{-$locale}/docs/index'
import { Route as DocsSlugRouteImport } from './upstream/src/routes/{-$locale}/docs/$slug'

const rootRoute = createRootRoute({
  component: () => createElement(Outlet),
  notFoundComponent: () => createElement(NotFound, { locale: 'en' }),
})

const localeRoute = LocaleRouteImport.update({
  id: '/{-$locale}',
  path: '/{-$locale}',
  getParentRoute: () => rootRoute,
} as any)

const homeRoute = HomeRouteImport.update({
  id: '/',
  path: '/',
  getParentRoute: () => localeRoute,
} as any)

const notFoundRoute = NotFoundRouteImport.update({
  id: '/404',
  path: '/404',
  getParentRoute: () => localeRoute,
} as any)

const changelogRoute = ChangelogRouteImport.update({
  id: '/changelog',
  path: '/changelog',
  getParentRoute: () => localeRoute,
} as any)

const sponsorsRoute = SponsorsRouteImport.update({
  id: '/sponsors',
  path: '/sponsors',
  getParentRoute: () => localeRoute,
} as any)

const docsLayoutRoute = DocsLayoutRouteImport.update({
  id: '/docs',
  path: '/docs',
  getParentRoute: () => localeRoute,
} as any)

const docsIndexRoute = DocsIndexRouteImport.update({
  id: '/',
  path: '/',
  getParentRoute: () => docsLayoutRoute,
} as any)

const docsSlugRoute = DocsSlugRouteImport.update({
  id: '/$slug',
  path: '/$slug',
  getParentRoute: () => docsLayoutRoute,
} as any)

const docsTree = docsLayoutRoute.addChildren([docsIndexRoute, docsSlugRoute])
const localeTree = localeRoute.addChildren([homeRoute, notFoundRoute, changelogRoute, sponsorsRoute, docsTree])

export const routeTree = rootRoute.addChildren([localeTree])
