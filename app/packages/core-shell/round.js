export function createRoundDealer(catalog) {
  let previous = []
  return (keep = false) => {
    if (keep && previous.length) return previous
    const pool = [...catalog]
    const round = Array.from({ length: 3 }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
    if (round.every((item) => previous.includes(item))) {
      round[Math.floor(Math.random() * round.length)] = pool[Math.floor(Math.random() * pool.length)]
    }
    previous = round
    return round
  }
}
