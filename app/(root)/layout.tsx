import Navbar from "@/components/custom/navbar";

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Navbar />

      <main className="p-4">
        {children}
      </main>
    </>
  )
}