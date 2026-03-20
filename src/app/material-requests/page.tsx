import { getMasterDataCategories } from "@/lib/data-master";
import { MaterialRequestsClient } from "./_components/requests-client";

export default async function MaterialRequestsPage() {
  const masterData = await getMasterDataCategories();

  return <MaterialRequestsClient masterData={masterData} />;
}
