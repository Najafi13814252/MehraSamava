import { Button } from "@/components/ui/button"
import { Mic01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

function SendVoice() {
    return (
        <div className="space-y-4">
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-primary rounded-lg py-2.5 cursor-pointer hover:bg-muted/50 transition">
                <div className="flex items-center gap-x-2 text-primary">
                    <HugeiconsIcon
                        icon={Mic01Icon}
                        className="size-5 text-primary"
                    />

                    <span className="text-sm font-bold">
                        بارگزاری فایل صوتی
                    </span>
                </div>
                <input
                    type="file"
                    accept="audio/mpeg,audio/wav,audio/mp4,audio/x-m4a"
                    className="hidden"
                />
            </label>

            <Button className="w-full absolute bottom-4">ارسال فایل صوتی</Button>
        </div>
    )
}

export default SendVoice