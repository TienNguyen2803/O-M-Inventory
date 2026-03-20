import { SuppliersClient } from "./_components/suppliers-client";
import { getMasterDataCategories } from "@/lib/data-master";

export default async function SuppliersPage() {
  const masterData = await getMasterDataCategories();

  return <SuppliersClient masterData={masterData} />;
}
