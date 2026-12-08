import crypto from 'node:crypto'

export const calculateSelfSignoutProbability = (priorRows = []) => {
  const m1 = priorRows[0]?.self_signout
  const m2 = priorRows[1]?.self_signout
  const m3 = priorRows[2]?.self_signout

  if (m1 === true && m2 === true && m3 === true) return 0
  if (m1 === true && m2 === true) return 0.25
  if (m1 === true) return 0.5
  return 0.75
}


export const rollSecureBoolean = (probability) => {
  if (probability <= 0) return false
  if (probability >= 1) return true
  const threshold = Math.round(probability * 10000)
  return crypto.randomInt(0, 10000) < threshold
}
