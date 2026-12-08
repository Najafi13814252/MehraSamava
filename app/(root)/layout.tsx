import Navbar from "@/components/custom/navbar";

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Navbar />

      <main className="py-6 mx-32">
        {children}
      </main>
    </>
  )
}