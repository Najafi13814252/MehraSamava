export function getFinalPrice(book: { price: number; discount: number }) {
    const discount = Math.min(Math.max(book.discount, 0), 100);
    return Math.round((book.price * (100 - discount)) / 100); // تومان
}

export const tomanToRial = (toman: number) => toman * 10;