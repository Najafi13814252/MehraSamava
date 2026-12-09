import Navbar from "@/components/custom/navbar";
import { ReactNode } from "react";

export default function LibraryLayout({ children }: { children: ReactNode }) {
    return (
        <div>
            <Navbar />

            <main className="p-6 mx-32">
                {children}
            </main>
        </div>
    )
}