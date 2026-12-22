"use server";

import { getSession } from "../../../../lib/auth/session";
import { GamerHQApiError } from "../../../../lib/gamerhq-api";
import { createEventMemberClient } from "../../../../lib/server-platform";
import { eventMemberContract } from "../../../../lib/event-member-policy";

export async function eventMemberAction(guildId: string, operation: string, payload: Record<string, unknown>) {
  const session = await getSession();
  if (!session) return { error: "Sign in to manage attendance." };
  if (!eventMemberContract(operation)) {
    return { error: "This event action is unavailable." };
  }
  try {
    const call = await createEventMemberClient(session, guildId);
    if (!call) return { error: "Join this Discord server before opening its events." };
    const result = await call(operation, payload);
    return typeof result.error === "string" ? { error: result.error } : { data: result };
  } catch (error) {
    if (error instanceof GamerHQApiError && error.status === 409) return { error: "The event changed. Reload it and try again." };
    if (error instanceof GamerHQApiError && error.status === 400) return { error: error.message };
    return { error: "This server's Event Manager is unavailable to this session." };
  }
}
