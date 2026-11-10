import { auth } from "@clerk/nextjs/server";
import { Console } from "../components/console";

export default async function DashboardPage() {
  await auth.protect();
  return <Console />;
}
