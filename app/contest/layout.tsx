import Navbar from "@/components/custom/navbar";
import { ReactNode } from "react";

export default function LibraryLayout({ children }: { children: ReactNode }) {
    return (
        <div className="space-y-4">
            <Navbar />

            <main className="px-4">
                {children}
            </main>
        </div>
    )
}