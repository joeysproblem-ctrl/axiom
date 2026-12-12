// next/link handles the prefix automatically. Plain URLs need it explicitly.
export const asset = (path: string) =>
  (process.env.NEXT_PUBLIC_BASE_PATH || "") + path;
