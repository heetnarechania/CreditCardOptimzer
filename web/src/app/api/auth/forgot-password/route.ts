import { NextResponse } from "next/server";
import { z } from "zod";

import { sendResetPasswordEmail } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";
import { isRateLimited } from "@/lib/rate-limit";
import { createRawToken, hashToken } from "@/lib/tokens";

const bodySchema = z.object({
  email: z.string().email(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();

  if (isRateLimited(`forgot-password:${email}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many reset requests." }, { status: 429 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    await prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    });

    const rawToken = createRawToken();
    const tokenHash = hashToken(rawToken);

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    await sendResetPasswordEmail(email, rawToken);
  }

  return NextResponse.json({
    message: "If an account exists, password reset instructions have been sent.",
  });
}
