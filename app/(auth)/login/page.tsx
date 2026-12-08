"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import Image from "next/image"

type Step = "register" | "verify"

function LoginPage() {
    const router = useRouter()

    const [step, setStep] = useState<Step>("register")
    const [name, setName] = useState("")
    const [phone, setPhone] = useState("")
    const [code, setCode] = useState("")

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    // Send OTP
    const handleSendOtp = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault()

        if (loading) return

        setError("")

        const normalizedName = name.trim()
        const normalizedPhone = phone.trim()

        if (normalizedName.length < 2) {
            setError("نام و نام‌خانوادگی را وارد کنید.")
            return
        }

        if (!/^09\d{9}$/.test(normalizedPhone)) {
            setError("شماره موبایل معتبر نیست.")
            return
        }

        try {
            setLoading(true)

            const response = await fetch("/api/send-otp", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name: normalizedName,
                    mobile: normalizedPhone,
                }),
            })

            const result = await response.json()

            if (!response.ok) {
                throw new Error(
                    result.message || "ارسال کد تأیید ناموفق بود."
                )
            }

            // Sandbox: Development only
            if (
                process.env.NODE_ENV === "development" &&
                result.debugOtp
            ) {
                console.log("Sandbox OTP:", result.debugOtp)
            }

            setStep("verify")
            setCode("")

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "خطایی رخ داده است."
            )
        } finally {
            setLoading(false)
        }
    }

    // Verify OTP
    const handleVerifyOtp = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault()

        if (loading) return

        setError("")

        if (!/^\d{6}$/.test(code)) {
            setError("کد تأیید باید ۶ رقم باشد.")
            return
        }

        try {
            setLoading(true)

            const response = await fetch("/api/verify-otp", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    mobile: phone,
                    code,
                }),
            })

            const result = await response.json()

            if (!response.ok) {
                throw new Error(
                    result.message || "کد تأیید نامعتبر است."
                )
            }

            router.replace("/library")
            router.refresh()

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "خطایی رخ داده است."
            )
        } finally {
            setLoading(false)
        }
    }

    // Change phone number
    const handleChangePhone = () => {
        setStep("register")
        setCode("")
        setError("")
    }

    return (
        <form
            onSubmit={
                step === "register"
                    ? handleSendOtp
                    : handleVerifyOtp
            }
            className="w-sm flex flex-col gap-y-4 items-center"
        >
            <Image
                src="/mehra-logo.svg"
                className="mx-auto"
                width={80}
                height={80}
                alt="logo"
            />

            {step === "register" ? (
                <>
                    <span>
                        برای عضویت در باشگاه اطلاعات زیر را وارد کنید
                    </span>

                    {/* Phone */}
                    <div className="flex flex-col gap-1 w-full">
                        <label htmlFor="phone" className="text-sm">
                            شماره همراه
                        </label>

                        <input
                            type="tel"
                            id="phone"
                            dir="ltr"
                            inputMode="numeric"
                            autoComplete="tel"
                            maxLength={11}
                            value={phone}
                            onChange={(e) =>
                                setPhone(
                                    e.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 11)
                                )
                            }
                            placeholder="09123456789"
                            className="bg-gray-100 border border-gray-200 rounded py-2 px-3 outline-none focus:border-gray-400"
                            disabled={loading}
                        />
                    </div>

                    {/* Name */}
                    <div className="flex flex-col gap-1 w-full">
                        <label htmlFor="name" className="text-sm">
                            نام و نام‌خانوادگی
                        </label>

                        <input
                            type="text"
                            id="name"
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="نام و نام‌خانوادگی"
                            className="bg-gray-100 border border-gray-200 rounded py-2 px-3 outline-none focus:border-gray-400"
                            disabled={loading}
                        />
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-red-500 w-full"
                        >
                            {error}
                        </p>
                    )}

                    <Button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-12"
                    >
                        {loading ? "در حال ارسال..." : "دریافت کد تأیید"}
                    </Button>
                </>
            ) : (
                <>
                    <span>
                        کد تأیید ارسال‌شده به شماره زیر را وارد کنید.
                    </span>

                    <p dir="ltr" className="font-medium">
                        {phone}
                    </p>

                    {/* OTP */}
                    <div className="flex flex-col gap-1 w-full">
                        <label htmlFor="code" className="text-sm">
                            کد تأیید
                        </label>

                        <input
                            type="text"
                            id="code"
                            dir="ltr"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            value={code}
                            onChange={(e) =>
                                setCode(
                                    e.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 6)
                                )
                            }
                            placeholder="------"
                            className="bg-gray-100 border border-gray-200 rounded py-2 px-3 text-center tracking-[0.5em] outline-none focus:border-gray-400"
                            disabled={loading}
                            autoFocus
                        />
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-red-500 w-full"
                        >
                            {error}
                        </p>
                    )}

                    <Button
                        type="submit"
                        disabled={loading || code.length !== 6}
                        className="w-full mt-12"
                    >
                        {loading ? "در حال بررسی..." : "تأیید و ورود"}
                    </Button>

                    <button
                        type="button"
                        onClick={handleChangePhone}
                        disabled={loading}
                        className="text-sm text-gray-500 hover:text-gray-800 disabled:opacity-50"
                    >
                        تغییر شماره موبایل
                    </button>
                </>
            )}
        </form>
    )
}

export default LoginPage
