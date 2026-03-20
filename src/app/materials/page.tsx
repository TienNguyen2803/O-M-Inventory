import { MaterialsClient } from "./_components/materials-client";
import { getMasterDataCategories } from "@/lib/data-master";

export default async function MaterialsPage() {
  const masterData = await getMasterDataCategories();

  return <MaterialsClient 
    masterData={masterData} 
  />;
}
