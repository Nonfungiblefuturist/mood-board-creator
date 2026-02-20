export async function GET() {
  return Response.json({ ok: true, version: "1.0.0", buildTime: new Date().toISOString(), env: process.env.NODE_ENV });
}