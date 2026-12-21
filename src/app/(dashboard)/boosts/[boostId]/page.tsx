import BoostDetail from "@/components/boosts/boost-detail";

const Page = async ({ params }: { params: Promise<{ boostId: string }> }) => {
  const { boostId } = await params;
  return <BoostDetail boostId={boostId} />;
};

export default Page;
