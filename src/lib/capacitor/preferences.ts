import { Preferences } from '@capacitor/preferences'
import { isPublicWeb } from '../../app/appMode'
import { webPreferences } from './webPreferences'

export const LocalPreferences = {
  async getJson<T>(key: string): Promise<T | null> {
    const value = isPublicWeb() ? await webPreferences.get(key) : (await Preferences.get({ key })).value
    if (value === null) return null
    try { return JSON.parse(value) as T } catch { return null }
  },
  async setJson<T>(key: string, value: T): Promise<void> {
    const json = JSON.stringify(value)
    if (isPublicWeb()) return webPreferences.set(key, json)
    await Preferences.set({ key, value: json })
  },
  async remove(key: string): Promise<void> {
    if (isPublicWeb()) return webPreferences.remove(key)
    await Preferences.remove({ key })
  },
  async keys(): Promise<string[]> {
    return isPublicWeb() ? webPreferences.keys() : (await Preferences.keys()).keys
  },
  async clearMatching(matches: (key: string) => boolean) {
    if (isPublicWeb()) return webPreferences.clear(matches)
    const keys = await LocalPreferences.keys()
    await Promise.all(keys.filter(matches).map(key => LocalPreferences.remove(key)))
  },
}
