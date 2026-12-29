import { SearchX } from "lucide-react";
import StatusPage from "./StatusPage";

export default function NotFoundPage() {
  return (
    <StatusPage
      code="404"
      title="Page not found"
      description="We couldn't find the page you're looking for. It may have moved or the address may be incorrect."
      icon={SearchX}
    />
  );
}
