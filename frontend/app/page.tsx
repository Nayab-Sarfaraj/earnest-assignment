import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default function HomePage() {
  const authed = cookies().get("tms_auth")?.value === "1";
  redirect(authed ? "/tasks" : "/login");
}

