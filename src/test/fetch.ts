import { vi } from "vitest";

/** Serves the given files (keyed by URL path) from a stubbed `fetch`. */
export function stubFetch(files: Record<string, string>) {
  const fetchStub = vi.fn(async (url: string) => {
    if (!(url in files)) {
      throw new Error(`Unexpected fetch: ${url}`);
    }
    return { text: async () => files[url] } as Response;
  });
  vi.stubGlobal("fetch", fetchStub);
  return fetchStub;
}
