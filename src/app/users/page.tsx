import { UsersClient } from "./_components/users-client";
import { getMasterDataCategories } from "@/lib/data-master";

export default async function UsersPage() {
  const masterData = await getMasterDataCategories();
  return <UsersClient masterData={masterData}/>;
}
