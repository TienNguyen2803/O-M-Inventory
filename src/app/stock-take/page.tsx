import { getMasterDataCategories } from "@/lib/data-master";
import { StockTakeClient } from "./_components/stock-take-client";

export default async function StockTakePage() {
  const masterData = await getMasterDataCategories();
  return <StockTakeClient masterData={masterData} />;
}
