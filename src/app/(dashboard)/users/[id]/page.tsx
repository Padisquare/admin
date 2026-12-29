import UserOverview from "@/components/user/user-overview";

const Page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return <UserOverview userId={id} />;
};

export default Page;
