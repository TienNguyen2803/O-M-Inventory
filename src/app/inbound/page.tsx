import { InboundClient } from "./_components/inbound-client";
import { getMasterDataCategories } from "@/lib/data-master";

export default async function InboundPage() {
  const masterData = await getMasterDataCategories();

  return <InboundClient masterData={masterData} />;
}
