// File d'attente des appels Airtable du serveur (Marin, 22/12/2026).
// Airtable refuse plus de 5 requêtes par seconde et par base (429), puis bloque
// 30 secondes. Tous les appels du quiz passent donc ici, un à la fois, à 4 par
// seconde au plus, par ordre de priorité :
//   0 = envoi final du quiz (la lead attend la réponse)
//   1 = visites des pages
//   2 = sauvegarde des réponses au fil de l'eau
// Sur un 429 : pause de 30 s puis nouvel essai (2 fois au plus).

export const PRIORITY = { submit: 0, visit: 1, progress: 2 }

export function createLimiter({ rps = 4, pauseMs = 30_000, maxTries = 3, sleep, now = () => Date.now() } = {}) {
  const wait = sleep || ((ms) => new Promise((r) => setTimeout(r, ms)))
  const queues = [[], [], []]
  let running = false
  let last = 0
  let pausedUntil = 0

  async function pump() {
    if (running) return
    running = true
    try {
      for (;;) {
        const job = queues[0].shift() || queues[1].shift() || queues[2].shift()
        if (!job) break
        const delay = Math.max(last + 1000 / rps, pausedUntil) - now()
        if (delay > 0) await wait(delay)
        last = now()
        try {
          job.resolve(await job.fn())
        } catch (e) {
          job.tries += 1
          if (e?.status === 429 && job.tries < maxTries) {
            pausedUntil = now() + pauseMs
            queues[job.priority].unshift(job)
          } else job.reject(e)
        }
      }
    } finally {
      running = false
    }
  }

  function schedule(fn, priority = PRIORITY.visit) {
    return new Promise((resolve, reject) => {
      queues[priority].push({ fn, resolve, reject, priority, tries: 0 })
      pump()
    })
  }

  /** fetch qui passe par la file ; un 429 relance l'appel après la pause. */
  function limitedFetch(doFetch, priority) {
    return (url, init) =>
      schedule(async () => {
        const res = await doFetch(url, init)
        if (res.status === 429) {
          const err = new Error('Airtable 429')
          err.status = 429
          throw err
        }
        return res
      }, priority)
  }

  const size = () => queues[0].length + queues[1].length + queues[2].length
  return { schedule, limitedFetch, size }
}

/** File partagée par tout le serveur (une seule base Airtable). */
export const airtableLimiter = createLimiter()
