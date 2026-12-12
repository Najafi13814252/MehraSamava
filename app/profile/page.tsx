

import { getProfileData } from "@/data/users";
import {
    ArrowRight02Icon,
    Circle,
    GiftIcon,
    Logout,
} from "@hugeicons/core-free-icons";

import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { logoutAction } from "../actions/profile";

const paymentStatusLabels = {
    PENDING: "در انتظار پرداخت",
    PAID: "پرداخت موفق",
    FAILED: "پرداخت ناموفق",
    UNKNOWN: "وضعیت نامشخص",
} as const;

const paymentProviderLabels = {
    MEHRA: "درگاه مهرآ",
    ONLINE: "درگاه آنلاین",
} as const;

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
});

const numberFormatter = new Intl.NumberFormat("fa-IR");

async function ProfilePage() {
    const profile = await getProfileData();

    if (!profile) {
        return (
            <section className="divide-y divide-gray-light">
                <div className="flex items-center gap-x-2">
                    <Link href="/">
                        <HugeiconsIcon
                            icon={ArrowRight02Icon}
                            className="size-5"
                        />
                    </Link>

                    <h3 className="font-bold">حساب کاربری</h3>
                </div>

                <p className="py-8 text-center text-gray-500">
                    برای مشاهده حساب کاربری ابتدا وارد شوید.
                </p>
            </section>
        );
    }

    const { user, winners, payments } = profile;

    return (
        <section className="divide-y divide-gray-light">
            {/* Header */}
            <div className="flex items-center gap-x-2 py-4">
                <Link href="/library">
                    <HugeiconsIcon
                        icon={ArrowRight02Icon}
                        className="size-5"
                    />
                </Link>

                <h3 className="font-bold">حساب کاربری</h3>
            </div>

            {/* User information */}
            <div className="flex flex-wrap items-center gap-x-2 py-4">
                <p className="font-medium">{user.name}</p>

                <HugeiconsIcon
                    icon={Circle}
                    className="size-2 fill-gray-300 text-gray-300"
                />

                <p dir="ltr" className="text-gray-500">
                    {user.mobile}
                </p>
            </div>

            {/* Prizes */}
            <div className="py-4">
                <div className="mb-4 flex items-center gap-x-2">
                    <HugeiconsIcon icon={GiftIcon} className="size-5" />
                    <span>جوایز من</span>
                </div>

                {winners.length === 0 ? (
                    <p className="text-sm text-gray-500">
                        هنوز برنده جایزه‌ای نشده‌اید.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {winners.map((winner) => (
                            <div
                                key={winner.id}
                                className="rounded-lg border border-gray-light p-3"
                            >
                                <p className="font-medium">
                                    {winner.prize.title}
                                </p>

                                <p className="mt-1 text-sm text-gray-500">
                                    مسابقه: {winner.contest.title}
                                </p>

                                <p className="mt-1 text-xs text-gray-400">
                                    تاریخ ثبت جایزه:{" "}
                                    {dateFormatter.format(winner.createdAt)}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Payments */}
            <div className="py-4">
                <span className="b-4">
                    تاریخچه پرداخت‌ها
                </span>

                {payments.length === 0 ? (
                    <p className="text-sm text-gray-500">
                        هنوز پرداختی ثبت نشده است.
                    </p>
                ) : (
                    <div className="space-y-3 pt-4">
                        {payments.map((payment) => (
                            <div
                                key={payment.id}
                                className="rounded-lg border border-gray-light p-3"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <p className="font-medium">
                                        {numberFormatter.format(payment.amount / 10)} تومان
                                    </p>

                                    <span
                                        className={`text-xs ${payment.status === "PAID"
                                                ? "text-green-600"
                                                : payment.status === "FAILED"
                                                    ? "text-red-500"
                                                    : "text-gray-500"
                                            }`}
                                    >
                                        {paymentStatusLabels[payment.status]}
                                    </span>
                                </div>

                                <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-gray-500">
                                    <span>
                                        {paymentProviderLabels[payment.provider]}
                                    </span>

                                    <span>
                                        {dateFormatter.format(payment.createdAt)}
                                    </span>
                                </div>

                                {payment.refId !== null && (
                                    <p className="mt-2 text-xs text-gray-400">
                                        کد پیگیری: {payment.refId.toString()}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Logout */}
            <form action={logoutAction}>
                <button
                    type="submit"
                    className="flex w-full items-center gap-x-2 py-4 text-primary cursor-pointer"
                >
                    <HugeiconsIcon icon={Logout} className="size-5" />
                    <span>خروج از حساب</span>
                </button>
            </form>
        </section>
    );
}

export default ProfilePage;
