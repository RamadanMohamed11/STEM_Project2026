/** A stale/offline JS chunk needs a page reload; it does not mean WebGL is unsupported. */
export function isPPEModuleLoadError(error: unknown): boolean {
  return (
    error instanceof Error &&
    /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|loading chunk .+ failed|chunkloaderror/i.test(
      error.message,
    )
  )
}
