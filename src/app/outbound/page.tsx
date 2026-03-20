import { OutboundClient } from "./_components/outbound-client";
import { getMasterDataCategories } from "@/lib/data-master";

export default async function OutboundPage() {
  const masterData = await getMasterDataCategories();

  return <OutboundClient masterData={masterData} />;
}
