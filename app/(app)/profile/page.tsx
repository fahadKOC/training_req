import { ProfileScreen } from "@/components/profile/profile-screen";
import { loadProfile } from "@/lib/auth";

export default async function Page() {
  return <ProfileScreen result={await loadProfile()} />;
}
