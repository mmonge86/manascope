import { describe, expect, it, vi } from 'vitest'
import { BATCH_SIZE, fetchCollection, type ScryfallCard } from './scryfall'

const fakeCard = (name: string, faces?: string[]): ScryfallCard => ({
  id: name,
  name,
  cmc: 0,
  type_line: 'Instant',
  color_identity: [],
  scryfall_uri: '',
  card_faces: faces?.map((n) => ({ name: n })),
})

const respond = (data: ScryfallCard[]) =>
  new Response(JSON.stringify({ data, not_found: [] }), { status: 200 })

describe('fetchCollection', () => {
  it('maps cards back to requested names, including face names', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(respond([fakeCard('Fire // Ice', ['Fire', 'Ice']), fakeCard('Shock')]))
    const result = await fetchCollection(['Fire', 'shock', 'Nope'], fetchImpl)
    expect(result.cards.get('fire')?.name).toBe('Fire // Ice')
    expect(result.cards.get('shock')?.name).toBe('Shock')
    expect(result.notFound).toEqual(['nope'])
  })

  it('looks up split cards by their first half', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(respond([fakeCard('Wear // Tear', ['Wear', 'Tear'])]))
    const result = await fetchCollection(['Wear // Tear'], fetchImpl)
    const body = JSON.parse(fetchImpl.mock.calls[0][1].body)
    expect(body.identifiers).toEqual([{ name: 'wear' }])
    expect(result.cards.get('wear // tear')?.name).toBe('Wear // Tear')
  })

  it(`splits requests into batches of ${BATCH_SIZE}`, async () => {
    const fetchImpl = vi.fn().mockImplementation(async () => respond([]))
    const names = Array.from({ length: BATCH_SIZE + 1 }, (_, i) => `Card ${i}`)
    await fetchCollection(names, fetchImpl)
    expect(fetchImpl).toHaveBeenCalledTimes(2)
  })

  it('throws on HTTP errors', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response('', { status: 500 }))
    await expect(fetchCollection(['Shock'], fetchImpl)).rejects.toThrow('500')
  })
})
