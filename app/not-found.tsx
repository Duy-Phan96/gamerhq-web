import { SiteShell } from "../components/site-shell";
import NotFound from "./(site)/not-found";

export const metadata = { title: "Page not found" };

export default function NotFoundPage() {
  return <SiteShell><NotFound /></SiteShell>;
}
