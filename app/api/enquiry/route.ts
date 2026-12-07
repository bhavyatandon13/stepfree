import { checkEnquiry, isBot } from "@/lib/enquiry";
import { saveEnquiry } from "@/lib/saveEnquiry";

// The "Write to us" form: checks the fields, then saves and emails (lib/saveEnquiry.ts).
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }
  if (isBot(body)) return Response.json({ ok: true });
  const check = checkEnquiry(body);
  if (!check.ok) return Response.json({ error: check.error }, { status: 400 });

  const result = await saveEnquiry(check.enquiry);
  if (!result.ok) return Response.json({ error: result.error }, { status: 500 });
  return Response.json(result);
}
