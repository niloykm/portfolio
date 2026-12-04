import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { verifyAdminSession, isReadOnlyFilesystem } from "@/lib/adminAuth";
import { getPublicProjects, isPublicProject } from "@/lib/projects";

const DATA_FILE_PATH = path.join(process.cwd(), "data", "portfolio-data.json");
const PROJECTS_TS_PATH = path.join(process.cwd(), "data", "projects.ts");

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isValidHttpUrl(value) {
  if (typeof value !== "string") return false;
  if (value === "") return true;
  return value.startsWith("https://") || value.startsWith("http://");
}

function isValidImagePath(value) {
  if (typeof value !== "string") return false;
  if (value === "") return true;
  return value.startsWith("/") || value.startsWith("https://");
}

function validatePortfolioPayload(payload) {
  if (!isPlainObject(payload)) {
    return "Portfolio payload must be a JSON object.";
  }

  if (!Array.isArray(payload.workData)) {
    return "workData must be an array.";
  }

  if (!Array.isArray(payload.serviceData)) {
    return "serviceData must be an array.";
  }

  if (payload.workData.length > 100) {
    return "workData exceeds the maximum allowed limit of 100 entries.";
  }

  if (payload.serviceData.length > 50) {
    return "serviceData exceeds the maximum allowed limit of 50 entries.";
  }

  for (let i = 0; i < payload.workData.length; i += 1) {
    const project = payload.workData[i];
    if (!isPlainObject(project)) {
      return `workData[${i}] must be an object.`;
    }
    if (typeof project.id !== "string" || project.id.trim().length === 0 || project.id.length > 100) {
      return `workData[${i}].id must be a non-empty string (<= 100 chars).`;
    }
    if (typeof project.title !== "string" || project.title.trim().length === 0 || project.title.length > 200) {
      return `workData[${i}].title must be a non-empty string (<= 200 chars).`;
    }
    if (!isPublicProject(project)) {
      return `workData[${i}] references an excluded or private project identifier.`;
    }
    for (const urlField of ["url", "liveUrl", "github"]) {
      if (project[urlField] !== undefined && !isValidHttpUrl(project[urlField])) {
        return `workData[${i}].${urlField} must be an http(s) URL or empty string.`;
      }
    }
    for (const imageField of ["image", "bgImage"]) {
      if (project[imageField] !== undefined && !isValidImagePath(project[imageField])) {
        return `workData[${i}].${imageField} must start with '/' or 'https://'.`;
      }
    }
  }

  for (let i = 0; i < payload.serviceData.length; i += 1) {
    const service = payload.serviceData[i];
    if (!isPlainObject(service)) {
      return `serviceData[${i}] must be an object.`;
    }
    if (typeof service.id !== "string" || service.id.trim().length === 0 || service.id.length > 100) {
      return `serviceData[${i}].id must be a non-empty string (<= 100 chars).`;
    }
    if (typeof service.title !== "string" || service.title.trim().length === 0 || service.title.length > 200) {
      return `serviceData[${i}].title must be a non-empty string (<= 200 chars).`;
    }
    if (
      typeof service.description !== "string" ||
      service.description.trim().length === 0 ||
      service.description.length > 1000
    ) {
      return `serviceData[${i}].description must be a non-empty string (<= 1000 chars).`;
    }
  }

  return null;
}

async function syncProjectsTs(workData) {
  const existing = await fs.readFile(PROJECTS_TS_PATH, "utf-8");
  const marker = "export const projects: Project[] =";
  const markerIndex = existing.indexOf(marker);
  if (markerIndex === -1) {
    throw new Error("projects.ts export marker not found.");
  }

  const header = existing.slice(0, markerIndex);
  const nextContent = `${header}${marker} ${JSON.stringify(workData, null, 2)};\n`;
  await fs.writeFile(PROJECTS_TS_PATH, nextContent, "utf-8");
}

export async function GET() {
  try {
    const raw = await fs.readFile(DATA_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    const workData = getPublicProjects(parsed?.workData);
    return NextResponse.json({
      ...parsed,
      workData,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load portfolio data." },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  const isAdmin = await verifyAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isReadOnlyFilesystem()) {
    return NextResponse.json(
      {
        error:
          "Production deployment uses a read-only filesystem. Update data/projects.ts and data/portfolio-data.json in local development or via git.",
      },
      { status: 501 }
    );
  }

  let newData;
  try {
    newData = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const validationError = validatePortfolioPayload(newData);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const sanitizedData = {
    ...newData,
    workData: getPublicProjects(newData.workData),
  };

  try {
    await fs.writeFile(
      DATA_FILE_PATH,
      JSON.stringify(sanitizedData, null, 2) + "\n",
      "utf-8"
    );
    await syncProjectsTs(sanitizedData.workData);
    return NextResponse.json({ success: true, data: sanitizedData });
  } catch (err) {
    if (err?.code === "EROFS" || err?.code === "EACCES") {
      return NextResponse.json(
        {
          error:
            "Filesystem is read-only. Update data/projects.ts and data/portfolio-data.json in local development or via git.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update portfolio data." },
      { status: 500 }
    );
  }
}
