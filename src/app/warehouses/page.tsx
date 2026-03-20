import { WarehousesClient } from "./_components/warehouses-client";
import { getMasterDataCategories } from "@/lib/data-master";

export default async function WarehousesPage() {
  const masterData = await getMasterDataCategories();

  return <WarehousesClient masterData={masterData} />;
}
