import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") ?? request.nextUrl.host)
    .split(":")[0]
    .toLowerCase();

  if (host !== "www.iexchangehub.com") {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.protocol = "https:";
  url.host = "iexchangehub.com";
  url.port = "";

  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
