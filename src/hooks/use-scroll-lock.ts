import { useEffect } from "react"

export function useScrollLock(isLocked: boolean) {
  useEffect(() => {
    if (isLocked) {
      const originalStyle = window.getComputedStyle(document.body).overflow
      const originalTouchAction = document.body.style.touchAction
      const originalOverscroll = document.body.style.overscrollBehavior

      document.body.style.overflow = "hidden"
      document.body.style.touchAction = "none"
      document.body.style.overscrollBehavior = "none"

      return () => {
        document.body.style.overflow = originalStyle
        document.body.style.touchAction = originalTouchAction
        document.body.style.overscrollBehavior = originalOverscroll
      }
    }
  }, [isLocked])
}
