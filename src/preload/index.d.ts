import type { StudioAPI } from './index'

declare global {
  interface Window {
    studioAPI: StudioAPI
  }
}
