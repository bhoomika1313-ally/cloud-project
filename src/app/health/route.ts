
export async function GET() {
  return Response.json({
    status: "healthy",
    roll_no: process.env.ROLL_NO || "ADD_YOUR_ROLL_NUMBER",
    problem: 2,
    commit: process.env.COMMIT_ID || "development",
  });
}
