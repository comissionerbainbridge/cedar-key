import { AppShell } from "@/components/app-shell";

export default async function TackleBoxLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppShell>{children}</AppShell>;
}
