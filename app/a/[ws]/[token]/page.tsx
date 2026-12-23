import Approve from "@/components/Approve";
export default async function Page({ params }: { params: Promise<{ ws: string; token: string }> }) {
  const { ws, token } = await params;
  return <Approve ws={ws} token={token} />;
}
