/**
 * The operator's details come from the server's settings, never from this repository.
 * Without all of them the legal pages do not exist and the site must not go public.
 */
export type Operator = {
  name: string;
  street: string;
  city: string;
  country: string;
  email: string;
  hosting: string;
  /** Only shown when set. */
  phone: string | null;
  vatId: string | null;
};

export function readOperator(environment: Record<string, string | undefined>): Operator | null {
  const read = (key: string) => environment[`GAMERHQ_LEGAL_${key}`]?.trim() ?? "";
  const operator = {
    name: read("NAME"),
    street: read("STREET"),
    city: read("CITY"),
    country: read("COUNTRY"),
    email: read("EMAIL"),
    hosting: read("HOSTING"),
  };
  if (Object.values(operator).some((value) => !value)) return null;
  if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(operator.email)) return null;
  return { ...operator, phone: read("PHONE") || null, vatId: read("VAT_ID") || null };
}

/** An email that already asks for what we need to delete a member's data. */
export function deletionMail(email: string): string {
  const body = "Please delete what GamerHQ stores about me.\n\nMy Discord username:\nEverything, or only this part:\n";
  return `mailto:${email}?subject=${encodeURIComponent("GamerHQ: delete my data")}&body=${encodeURIComponent(body)}`;
}
