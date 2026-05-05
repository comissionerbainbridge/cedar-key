import { AppShell } from "@/components/app-shell";

export default async function CalendarLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppShell>{children}</AppShell>;
}
