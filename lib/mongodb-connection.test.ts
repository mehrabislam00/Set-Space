import assert from "node:assert/strict"
import { test } from "node:test"
import { connectMongoClient, type MongoConnectionState } from "./mongodb-connection.ts"

test("shares one in-flight MongoDB connection between concurrent callers", async () => {
  let connectCalls = 0
  let finishConnect: (() => void) | undefined
  const state: MongoConnectionState = {}
  const initialize = () =>
    connectMongoClient(
      {
        connect: () => {
          connectCalls += 1
          return new Promise<void>((resolve) => {
            finishConnect = resolve
          })
        },
      },
      state
    )

  const first = initialize()
  const second = initialize()

  assert.strictEqual(first, second)
  await Promise.resolve()
  assert.equal(connectCalls, 1)

  finishConnect?.()
  await Promise.all([first, second])
  assert.strictEqual(initialize(), first)
})

test("clears a rejected connection promise so a later request can retry", async () => {
  let connectCalls = 0
  const state: MongoConnectionState = {}
  const initialize = () =>
    connectMongoClient(
      {
        connect: async () => {
          connectCalls += 1
          if (connectCalls === 1) {
            throw new Error("temporary connection failure")
          }
        },
      },
      state
    )

  await assert.rejects(initialize(), /temporary connection failure/)
  assert.equal(state.connectionPromise, undefined)

  await initialize()
  assert.equal(connectCalls, 2)
})
