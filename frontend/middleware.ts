import { NextResponse, type NextRequest } from "next/server";

const AUTH_COOKIE_KEY = "tms_auth";

function isAuthed(req: NextRequest) {
  return req.cookies.get(AUTH_COOKIE_KEY)?.value === "1";
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const authed = isAuthed(req);

  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/register");
  const isTasks = pathname.startsWith("/tasks");

  if (isTasks && !authed) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (isAuthPage && authed) {
    const url = req.nextUrl.clone();
    url.pathname = "/tasks";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/tasks/:path*", "/login", "/register"]
};

