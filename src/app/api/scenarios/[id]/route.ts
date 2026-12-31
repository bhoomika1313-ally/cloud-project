
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return Response.json(
        { success: false, message: "Invalid scenario ID" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("cloudwise");

    const scenario = await db
      .collection("scenarios")
      .findOne({ _id: new ObjectId(id) });

    if (!scenario) {
      return Response.json(
        { success: false, message: "Scenario not found" },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      scenario: {
        id: scenario._id.toString(),
        name: scenario.name,
        workload: scenario.workload,
        estimate: scenario.estimate || null,
        createdAt: scenario.createdAt,
      },
    });
  } catch (error) {
    console.error("Fetch single scenario error:", error);

    return Response.json(
      { success: false, message: "Could not fetch scenario" },
      { status: 500 }
    );
  }
}
