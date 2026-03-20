import { getMasterDataCategories } from "@/lib/data-master";
import { FunctionalLocationsClient } from "./_components/functional-locations-client";

export default async function FunctionalLocationsPage() {
  const masterData = await getMasterDataCategories();
  return <FunctionalLocationsClient masterData={masterData} />;
}
