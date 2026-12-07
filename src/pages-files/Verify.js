import VerifyMain from "@/components/verify/VerifyMain";
import { verifyDocument } from "@/lib/publicDocs";

/** Document verification view — rendered by app/(website)/verify/[code]/page.js */
export default async function Verify({ code }) {
  return <VerifyMain code={code} result={await verifyDocument(code)} />;
}
