import DisputeDetail from "@/components/disputes/dispute-detail";

const Page = async ({ params }: { params: Promise<{ disputeId: string }> }) => {
  const { disputeId } = await params;
  return <DisputeDetail disputeId={disputeId} />;
};

export default Page;
