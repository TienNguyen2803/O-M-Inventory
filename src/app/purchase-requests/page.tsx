
import { getMasterDataCategories } from "@/lib/data-master";
import { PurchaseRequestsClient } from "./_components/purchase-requests-client";

export default async function PurchaseRequestsPage() {
  const masterData = await getMasterDataCategories();

  return <PurchaseRequestsClient 
    masterData={masterData} 
  />;
}
