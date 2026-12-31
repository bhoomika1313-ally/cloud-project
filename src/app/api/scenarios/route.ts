
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("cloudwise");

    const scenarios = await db
      .collection("scenarios")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const formattedScenarios = scenarios.map((scenario) => ({
      id: scenario._id.toString(),
      name: scenario.name,
      workload: scenario.workload,
      estimate: scenario.estimate || null,
      createdAt: scenario.createdAt,
    }));

    return Response.json({
      success: true,
      scenarios: formattedScenarios,
    });
  } catch (error) {
    console.error("Fetch scenarios error:", error);

    return Response.json(
      { success: false, message: "Could not fetch scenarios" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.name || !body.workload) {
      return Response.json(
        { success: false, message: "Name and workload are required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("cloudwise");

    const newScenario = {
      name: String(body.name),
      workload: body.workload,
      estimate: body.estimate || null,
      createdAt: new Date(),
    };

    const result = await db
      .collection("scenarios")
      .insertOne(newScenario);

    return Response.json({
      success: true,
      message: "Scenario saved successfully!",
      id: result.insertedId.toString(),
    });
  } catch (error) {
    console.error("Save scenario error:", error);

    return Response.json(
      { success: false, message: "Could not save scenario" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id || !ObjectId.isValid(id)) {
      return Response.json(
        { success: false, message: "Invalid scenario ID" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("cloudwise");

    const result = await db
      .collection("scenarios")
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return Response.json(
        { success: false, message: "Scenario not found" },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Scenario deleted successfully!",
    });
  } catch (error) {
    console.error("Delete scenario error:", error);

    return Response.json(
      { success: false, message: "Could not delete scenario" },
      { status: 500 }
    );
  }
}
