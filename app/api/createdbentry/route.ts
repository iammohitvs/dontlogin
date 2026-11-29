import { NextRequest, NextResponse } from "next/server";
import { generate6DigitCode } from "@/lib/utils";
import { createDbEntryBody } from "@/lib/types";
import db from "@/lib/db";
import {
    CODE_REUSE_WINDOW_MS,
    MAX_CODE_GENERATION_ATTEMPTS,
} from "@/lib/constants";

async function generateAvailableCode(): Promise<string | null> {
    for (let attempt = 0; attempt < MAX_CODE_GENERATION_ATTEMPTS; attempt++) {
        const code = String(generate6DigitCode());

        const recentDuplicate = await db.uploads.findFirst({
            where: {
                code,
                createdAt: { gt: new Date(Date.now() - CODE_REUSE_WINDOW_MS) },
            },
            select: { id: true },
        });

        if (!recentDuplicate) return code;
    }

    return null;
}

export async function POST(request: NextRequest) {
    const { fileName, fileLink } = (await request.json()) as createDbEntryBody;

    try {
        const code = await generateAvailableCode();

        if (!code) {
            return NextResponse.json(
                {
                    message:
                        "Could not generate a unique code, please try again",
                },
                { status: 503 }
            );
        }

        const dbEntry = await db.uploads.create({
            data: {
                fileName,
                fileLink: fileLink.split("?")[0],
                code,
            },
        });

        return NextResponse.json({ code: dbEntry.code }, { status: 201 });
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json(
                {
                    message: error.message,
                },
                { status: 400 }
            );
        } else {
            return NextResponse.json(
                {
                    message: "An unkown error occurred",
                },
                { status: 400 }
            );
        }
    }
}
