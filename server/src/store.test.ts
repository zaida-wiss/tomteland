import { expect, it } from 'vitest'
import { localStore } from './store.js'

it('en fördröjd skrivning får inte skriva över en nyare session', async () => {
  const db = localStore(':memory:')
  try {
    const initial = {
      _id: 'room', owner: 'tv', members: {}, version: 0,
      rings: 0, expires: new Date(Date.now() + 60000)
    }
    await db.save(initial)
    const current = { ...initial, version: 1, rings: 1 }
    await db.save(current)
    await expect(db.save({ ...initial, version: 1 })).rejects.toThrow()
    expect(await db.find({ owner: 'tv' }, new Date())).toEqual(current)
  } finally {
    db.close()
  }
})
