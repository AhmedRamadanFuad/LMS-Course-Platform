import Navbar from "./_components/Navbar";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="">
      <Navbar />
      <div className="container mx-auto px-4 md:px-6 lg:px-8">{children}</div>
    </main>
  );
}
