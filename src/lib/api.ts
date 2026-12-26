/** Asks the app's own server, and gives back its answer or a message worth showing. */
export async function ask<T>(what: string, body: object): Promise<T> {
  const res = await fetch(`/api/${what}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => {
    throw new Error("Couldn't reach the server. Check your internet and try again.");
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error ?? "Something went wrong. Please try again.");
  return data as T;
}
