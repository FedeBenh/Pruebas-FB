import type { ReactNode } from 'react';

interface AppLayoutProps {
  header: ReactNode;
  navigation: ReactNode;
  sidebar: ReactNode;
  children: ReactNode;
  sidebarCollapsed: boolean;
}

export function AppLayout({ header, navigation, sidebar, children, sidebarCollapsed }: AppLayoutProps) {
  return (
    <div className={`appShell ${sidebarCollapsed ? 'appShell--collapsed' : ''}`}>
      {header}
      <div className="appShell__body">
        {navigation}
        {sidebar}
        <main className="appShell__main">{children}</main>
      </div>
    </div>
  );
}
