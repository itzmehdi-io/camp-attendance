import { redirect } from "react-router";
import { destroySession } from "~/.server/session";

export async function action({ request }: { request: Request }) {
  const cookie = await destroySession(request);
  return redirect("/", { headers: { "Set-Cookie": cookie } });
}

export async function loader() {
  return redirect("/");
}
