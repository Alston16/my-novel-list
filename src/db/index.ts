import { env } from "@/lib/env";
import { connect } from "./client";

export const { db } = connect(env.DATABASE_URL);
