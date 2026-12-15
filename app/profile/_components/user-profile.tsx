import { logoutAction } from "@/app/actions/profile";
import { getProfileData } from "@/data/users";
import {
    ArrowLeft02Icon,
    ArrowRight02Icon,
    Circle,
    GiftIcon,
    Logout,
} from "@hugeicons/core-free-icons";

import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";


const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
});

async function UserProfile() {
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
    const { user, winners } = await profile;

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

            {/* My Library Link */}
            <div className="py-4">
                <Link
                    href="/profile/my-library"
                    className="flex items-center justify-between rounded-xl border border-gray-light p-4 transition-colors hover:border-primary"
                >
                    <div className="space-y-1">
                        <p className="font-bold">کتابخانه من</p>
                        <p className="text-xs text-gray-500">
                            مشاهده و گوش دادن به کتاب‌های خریداری‌شده
                        </p>
                    </div>

                    <HugeiconsIcon
                        icon={ArrowLeft02Icon}
                        className="size-5"
                    />
                </Link>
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
                        {" "}<Link href="/contest" className="inline-block py-2 text-primary">دیدن مسابقهٔ جاری ←</Link>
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
                <Link
                    href="/profile/payments"
                    className="flex items-center justify-between rounded-xl border border-gray-light p-4 transition-colors hover:border-primary"
                >
                    <div className="space-y-1">
                        <p className="font-bold">تاریخچه پرداخت‌ها</p>
                        <p className="text-xs text-gray-500">
                            مشاهده جزئیات تراکنش‌ها و پرداخت‌های شما
                        </p>
                    </div>

                    <HugeiconsIcon
                        icon={ArrowLeft02Icon}
                        className="size-5"
                    />
                </Link>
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

export default UserProfile
