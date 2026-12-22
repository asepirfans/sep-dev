import { revalidatePath } from "next/cache";

/** Names, contact details and projects show up on every page, so refresh them all. */
export function revalidateSite(): void {
  revalidatePath("/", "layout");
}
