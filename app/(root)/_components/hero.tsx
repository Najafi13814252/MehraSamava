import { Button } from "@/components/ui/button"
import Image from "next/image"

function Hero() {
  return (
    <section className="flex items-center justify-between bg-[#29272f] border-r-8 border-r-primary rounded-2xl text-lg text-white p-9">
        <div className="flex flex-col gap-y-10">
            <span className="text-[#ffb8c3] font-semibold">باشگاه کتاب صوتی سماوا و مترو تهران</span>
            <h1 className="font-bold text-5xl">خط صوتی</h1>
            <p className="max-w-3xl">در رفت‌وآمدهای روزانه با باشگاه کتاب صوتی مترو همراه شو. در هر دوره، کتاب صوتی معرفی‌شده را با ۷۰٪ تخفیف تهیه کن، فصل‌به‌فصل گوش بده و در مسابقه آن شرکت کن.</p>
            <div className="space-y-4">
                <p>کتاب دوره اول «داستان رویان» است.</p>
                <Button variant="secondry">عضویت در باشگاه</Button>
            </div>
        </div>

        <div className="relative w-50 aspect-1/1.5">
            <Image src="/hero.webp" fill alt="hero"/>
        </div>
    </section>
  )
}

export default Hero