import { getMasterDataCategories } from "@/lib/data-master";
import { ActivityLogClient } from "./_components/activity-log-client";

export default async function ActivityLogPage() {
  const masterData = await getMasterDataCategories();
  
  return <ActivityLogClient masterData={masterData} />;
}
