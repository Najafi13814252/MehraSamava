// run: npx tsx script.ts

import { prisma } from "./lib/prisma";

async function main() {
    // const book = await prisma.book.create({
    //     data: {
    //         title: "داستان رویان",
    //         imageUrl: "https://vd9viz4jbt.ufs.sh/f/u8gCFgNmlUeL7itbWrqxQHOJV3zLS6YrGChfRtXmTZNseDE2",
    //         description: "روایتی از شکل‌گیری پژوهشگاه رویان و تلاش گروهی از پژوهشگران ایرانی برای ساختن یک دستاورد علمی ماندگار.",
    //         price: 200000,
    //         discount: 70,
    //         author: "محمدعلی زمانیان",
    //         narrator: "دکتر محمد نظری",
    //         publisher: "راه‌یار",
    //         audioPublishing: "سماوا",
    //     }
    // });
    // console.log("Created book:", book);

    const admin = await prisma.user.create({
        data: {
           name: 'دانیال محمدی',
           mobile: "09196841748",
           role: "ADMIN"
        }
    });
    console.log("Created admin:", admin);
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });