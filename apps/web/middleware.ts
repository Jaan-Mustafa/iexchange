import { NextResponse, type NextRequest } from "next/server";

const APEX = "iexchangehub.com";
const WWW = "www.iexchangehub.com";

export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") ?? request.nextUrl.host)
    .split(":")[0]
    .toLowerCase();

  // Only canonicalise the production hosts; localhost/previews untouched.
  if (host !== APEX && host !== WWW) {
    return NextResponse.next();
  }

  const proto =
    request.headers.get("x-forwarded-proto") ??
    request.nextUrl.protocol.replace(":", "");

  const needsHttps = proto === "http";
  const needsApex = host === WWW;

  if (!needsHttps && !needsApex) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.protocol = "https:";
  if (needsApex) url.host = APEX;
  url.port = "";

  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
