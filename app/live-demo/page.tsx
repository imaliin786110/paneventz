import { redirect } from "next/navigation";

// Standalone demo of the planned "Paneventz Live" gallery (camera feed, auto touch-up,
// client link preview). It is a static page in public/live-demo and does not touch
// any existing gallery, album or face-scanner code.
export default function LiveDemoPage() {
  redirect("/live-demo/index.html");
}
