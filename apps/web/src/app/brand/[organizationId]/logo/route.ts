import { brandImageHandler } from "@/server/brand-image-handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const handler = brandImageHandler({ kind: "logo" });

export const GET = (request: Request) => handler(request);
