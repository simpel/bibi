The staff app's primary navigation: a bottom tab bar on phones, an icon rail on tablet and a full sidebar on desktop.

## When to use
- The one app frame of every staff page, once, in the layout.

## When not to use
- Navigation inside a record: use Tabs.
- Public pages: they have no app navigation.

## Anatomy and props
- `SidebarProvider` (state, cookie, shortcut), `Sidebar` (`side`, `variant` `sidebar | floating | inset`, `collapsible` `offcanvas | icon | none`, `mobileTitle`, `mobileDescription`), `SidebarTrigger`, `SidebarRail`, `SidebarInset` (a plain `div` column; the shell wraps its content, not its top bar, in the one `<main>`).
- Parts: `SidebarHeader`, `SidebarContent`, `SidebarFooter`, `SidebarGroup` (+`Label`, `Action`, `Content`), `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton` (`isActive`, `tooltip`), `SidebarMenuBadge`, `SidebarMenuAction`, `SidebarMenuSub*`, `SidebarMenuSkeleton`, `SidebarInput`, `SidebarSeparator`.
- Consumer provides the nav items and groups; `useSidebar` exposes `isMobile`, `state`, `open`.

## Target design
- Below `--bp-tablet`: a bottom `.tabbar` of 4 destinations plus More (a full-screen sheet with the whole nav). Targets 44px+, label always shown, current item `--accent-fg`.
- 768 to 1023: `collapsible="icon"` rail, labels in tooltips. From 1024: 232px `.sidebar` on `--bg-subtle`, at most 3 groups with `.t-label` headings, about 7 visible items.
- Current item `--accent-subtle` background, ink text. Count badges are neutral pills; a destructive count only for things that need action.
- Focus is the 2px `--focus` ring.

## Unification
- Keep the compound API; replace the phone off-canvas Sheet (`SidebarMobile`) with a new `BottomNav` (4 + More) in the app shell (UX 6.2 A). Call sites: 3 to 11 per part.

## Today in code
- sidebar-menu-button.tsx:17 `shadow-[0_0_0_1px_var(--sidebar-border)]` outline variant and hover shadow.
- apps/web `nav-badge.tsx:27` forces `bg-destructive` on SidebarMenuBadge.
- Phone behaviour is an off-canvas sheet at `max-width: 767px` (use-mobile.ts:3), which the decision replaces.

Source: packages/ui/src/components/sidebar/. Preview is a static rendition of the target design.
