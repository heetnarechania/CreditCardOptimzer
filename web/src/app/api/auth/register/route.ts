import { NextResponse } from "next/server";
import { z } from "zod";

import { sendVerificationEmail } from "@/lib/mailer";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { isRateLimited } from "@/lib/rate-limit";
import { createRawToken, hashToken } from "@/lib/tokens";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).max(80).optional(),
  consentAccepted: z.boolean(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!parsed.data.consentAccepted) {
    return NextResponse.json({ error: "Privacy consent is required." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const rateLimitKey = `register:${email}`;
  if (isRateLimited(rateLimitKey, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many signup attempts." }, { status: 429 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email is already registered." }, { status: 409 });
  }

  const passwordHash = await hashPassword(parsed.data.password);

  const user = await prisma.user.create({
    data: {
      email,
      name: parsed.data.name,
      passwordHash,
      consentEvents: {
        create: {
          type: "privacy",
          action: "accept",
          version: "v1",
        },
      },
    },
  });

  const rawToken = createRawToken();
  const tokenHash = hashToken(rawToken);

  await prisma.emailVerificationToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  await sendVerificationEmail(user.email, rawToken);

  return NextResponse.json({
    message: "Account created. Please verify your email.",
  });
}
