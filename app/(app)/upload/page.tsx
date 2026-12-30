import { notFound } from "next/navigation";
import { UploadScreen } from "@/components/upload/upload-screen";
import { isAdmin } from "@/lib/auth";

export default async function Page() {
  if (!(await isAdmin())) notFound();
  return <UploadScreen />;
}
