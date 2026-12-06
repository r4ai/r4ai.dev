import type { JSX } from "@solidjs/web"
import {
  type Accessor,
  type Component,
  createContext,
  createEffect,
  createSignal,
  merge,
  onSettled,
  type Setter,
} from "solid-js"

import {
  type ColorScheme,
  loadColorScheme,
  resolveColorScheme,
  type ResolvedColorScheme,
  saveColorScheme,
  subscribeSystemColorSchemeChange,
} from "../utils/color-scheme"

export type ColorSchemeContext = {
  colorScheme: Accessor<ColorScheme>
  resolvedColorScheme: Accessor<ResolvedColorScheme>
  setColorScheme: Setter<ColorScheme>
  setResolvedColorScheme: Setter<ResolvedColorScheme>
}

// Default-less: useContext throws ContextNotFoundError outside a provider.
export const ColorSchemeContext = createContext<ColorSchemeContext>()

export type ColorSchemeProviderProps = {
  /**
   * 初めてアクセスしたユーザーに対して適用されるcolor-schemeの値
   */
  initialColorScheme?: ColorScheme
  children: JSX.Element
}

export const ColorSchemeProvider: Component<ColorSchemeProviderProps> = (
  _props
) => {
  const props: Required<ColorSchemeProviderProps> = merge(
    {
      initialColorScheme: "system",
    } as const,
    _props
  )
  const [colorScheme, setColorScheme] = createSignal<ColorScheme>(
    () => props.initialColorScheme
  )
  const [resolvedColorScheme, setResolvedColorScheme] =
    createSignal<ResolvedColorScheme>("light")

  onSettled(() => {
    // localStorageにcolor-schemeが保存されている場合はその値を読み込む
    const initialColorScheme = loadColorScheme() ?? colorScheme()
    setColorScheme(initialColorScheme)
    saveColorScheme(initialColorScheme)

    // 初期値のcolor-schemeを解決してresolvedColorSchemeに保存する
    setResolvedColorScheme(resolveColorScheme(initialColorScheme) ?? "light")

    // color-schemeがsystemでsystem-color-schemeが変更されたときに、resolvedColorSchemeを更新する
    const unsubscribe = subscribeSystemColorSchemeChange(
      (systemColorScheme) => {
        const colorScheme = loadColorScheme()
        if (colorScheme !== "system") return
        setResolvedColorScheme(systemColorScheme)
      }
    )
    return () => unsubscribe?.()
  })

  // color-schemeが変更されたときに、localStorageに保存し、resolvedColorSchemeを更新する
  createEffect(
    () => colorScheme(),
    (colorScheme) => {
      saveColorScheme(colorScheme)
      setResolvedColorScheme((prev) => resolveColorScheme(colorScheme) ?? prev)
    },
    // The initial value is persisted in onSettled after reading localStorage;
    // running now would overwrite the stored value with the default.
    { defer: true }
  )

  // resolvedColorSchemeが変更されたときに、root要素に対してdata-color-scheme属性を設定する
  createEffect(
    () => resolvedColorScheme(),
    (resolvedColorScheme) => {
      document.documentElement.dataset.colorScheme = resolvedColorScheme
    }
  )

  return (
    <ColorSchemeContext
      value={{
        colorScheme,
        resolvedColorScheme,
        setColorScheme,
        setResolvedColorScheme,
      }}
    >
      {props.children}
    </ColorSchemeContext>
  )
}
