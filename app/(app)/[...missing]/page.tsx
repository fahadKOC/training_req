import { notFound } from "next/navigation";

/** Shows the "page does not exist" message inside the app's own layout. */
export default function Page() {
  notFound();
}
