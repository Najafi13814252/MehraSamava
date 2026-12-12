export type UploadKind = "images" | "audio" | "voice";

export type UploadedFile = { url: string; key: string; name: string };

export async function uploadFile(file: File, kind: UploadKind): Promise<UploadedFile> {
    const body = new FormData();
    body.append("file", file);
    body.append("kind", kind);

    const res = await fetch("/api/upload", { method: "POST", body });
    const data = await res.json();

    if (!res.ok) throw new Error(data.message ?? "خطا در آپلود");
    return { url: data.url, key: data.key, name: data.name };
}