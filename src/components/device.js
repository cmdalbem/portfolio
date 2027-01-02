import React, { useSyncExternalStore } from 'react'
import { isMobile } from 'react-device-detect'

const subscribe = () => () => {}

/**
 * 'desktop' or 'mobile', or null until it is known. The server can't tell which device it is
 * rendering for, so the first render in the browser has to match the server's. React then
 * renders again with the real value before the visitor can notice.
 */
export function useDevice() {
  return useSyncExternalStore(
    subscribe,
    () => (isMobile ? 'mobile' : 'desktop'),
    () => null
  )
}

// Use these in place of BrowserView and MobileView from react-device-detect, which make
// phones render something different from the server's HTML and break React's hydration.
export const DesktopView = ({ children }) => (useDevice() === 'desktop' ? <div>{children}</div> : null)
export const MobileView = ({ children }) => (useDevice() === 'mobile' ? <div>{children}</div> : null)
