import { getMasterDataCategories } from "@/lib/data-master";
import { BiddingsClient } from "./_components/biddings-client";

export default async function BiddingsPage() {
  const masterData = await getMasterDataCategories();

  return <BiddingsClient masterData={masterData} />;
}
