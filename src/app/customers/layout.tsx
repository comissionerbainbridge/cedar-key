import { AppShell } from "@/components/app-shell";

export default async function CustomersLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppShell>{children}</AppShell>;
}
