import { createEffect, createSignal, merge, type Signal } from "solid-js"

import { type Interpolatable, interpolate } from "./interpolate"

export type TweenedOptions = {
  delay: number
  duration: number | ((from: Interpolatable, to: Interpolatable) => number)
  ease: (t: number) => number
  interpolate: typeof interpolate
}

export const defaultTweenedOptions = {
  delay: 0,
  duration: 100,
  ease: (t: number) => t,
  interpolate,
} satisfies Required<TweenedOptions>

export type TweenedSignal<T extends Interpolatable> = Signal<T>

/**
 * Creates a tweened signal.
 * @param value The initial value
 * @param options The options
 * @returns The tweened signal. `[value, setValue]`
 *
 * @example
 * ```ts
 * const [tweenedValue, setTweenedValue] = createTween(0, { duration: 500 });
 * ```
 */
export function createTween(
  value: number,
  options?: Partial<TweenedOptions>
): Signal<number>
export function createTween<T extends Interpolatable>(
  value: T,
  options?: Partial<TweenedOptions>
): TweenedSignal<T>
export function createTween<T extends Interpolatable>(
  value: T,
  options: Partial<TweenedOptions> = defaultTweenedOptions
): TweenedSignal<T> {
  const mergedOptions = merge(defaultTweenedOptions, options)

  let requestAnimationFrameId: number | undefined
  let startTime = performance.now()

  // Interpolatable values are never functions, so they are plain signal values.
  // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type -- mirrors createSignal's value overload
  const initial = value as Exclude<T, Function>
  const [target, setTarget] = createSignal<T>(initial)
  const [current, setCurrent] = createSignal<T>(initial)

  const updateCurrent = (currentTime: number) => {
    const elapsed = Math.max(0, currentTime - startTime - mergedOptions.delay)
    const duration =
      typeof mergedOptions.duration === "function"
        ? mergedOptions.duration(current(), target())
        : mergedOptions.duration
    if (elapsed < duration) {
      setCurrent(() =>
        mergedOptions.interpolate(
          current(),
          target(),
          mergedOptions.ease,
          elapsed / duration
        )
      )
      requestAnimationFrameId = requestAnimationFrame(updateCurrent)
    } else {
      setCurrent(() => target())
    }
  }

  // update current value
  createEffect(
    () => target(),
    () => {
      startTime = performance.now()
      requestAnimationFrameId = requestAnimationFrame(updateCurrent)
      return () => {
        if (requestAnimationFrameId) {
          cancelAnimationFrame(requestAnimationFrameId)
        }
      }
    },
    { defer: true }
  )

  return [current, setTarget]
}
