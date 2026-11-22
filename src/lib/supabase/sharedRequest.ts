/** Share pending work per client. The repository owns the settled data and retry policy. */
export function createSharedRequest<Client extends object, Result>() {
  const pending = new WeakMap<Client, Promise<Result>>()

  return (client: Client, load: () => Promise<Result>): Promise<Result> => {
    const active = pending.get(client)
    if (active) return active

    const request = Promise.resolve()
      .then(load)
      .finally(() => pending.delete(client))
    pending.set(client, request)
    return request
  }
}
