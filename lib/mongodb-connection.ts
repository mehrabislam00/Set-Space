interface MongoClientLike {
  connect(): Promise<unknown>
}

export interface MongoConnectionState {
  connectionPromise?: Promise<void>
}

export function connectMongoClient(
  client: MongoClientLike,
  state: MongoConnectionState
): Promise<void> {
  if (state.connectionPromise) {
    return state.connectionPromise
  }

  const connectionPromise = Promise.resolve()
    .then(() => client.connect())
    .then(() => undefined)
    .catch((error: unknown) => {
      if (state.connectionPromise === connectionPromise) {
        state.connectionPromise = undefined
      }

      throw error
    })

  state.connectionPromise = connectionPromise
  return connectionPromise
}
