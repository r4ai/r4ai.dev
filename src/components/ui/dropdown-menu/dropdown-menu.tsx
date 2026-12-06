import * as DropdownMenuPrimitive from "@kobalte/core/dropdown-menu"
import type { PolymorphicProps } from "@kobalte/core/polymorphic"
import type { ComponentProps, ValidComponent } from "@solidjs/web"
import type { ParentProps, Ref } from "solid-js"
import { merge, omit } from "solid-js"

import { cn } from "@/lib/utils"

export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger
export const DropdownMenuGroup = DropdownMenuPrimitive.Group
export const DropdownMenuSub = DropdownMenuPrimitive.Sub
export const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup

export const DropdownMenu = (
  props: DropdownMenuPrimitive.DropdownMenuRootProps
) => {
  const merged = merge({ gutter: 4 }, props)

  return <DropdownMenuPrimitive.Root {...merged} />
}

type DropdownMenuContentProps =
  DropdownMenuPrimitive.DropdownMenuContentProps & {
    class?: string
  }

export const DropdownMenuContent = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, DropdownMenuContentProps>
) => {
  const typedProps = props as DropdownMenuContentProps
  const rest = omit(typedProps, "class")

  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        class={cn(
          "min-w-8rem focus-visible:ring-1.5 bg-popover text-popover-foreground focus-visible:ring-ring data-expanded:animate-in data-closed:animate-out data-closed:fade-out-0 data-expanded:fade-in-0 data-closed:zoom-out-95 data-expanded:zoom-in-95 z-50 overflow-hidden rounded-md border p-1 shadow-md transition-shadow focus-visible:outline-hidden",
          typedProps.class
        )}
        {...rest}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

type DropdownMenuItemProps = DropdownMenuPrimitive.DropdownMenuItemProps & {
  class?: string
  inset?: boolean
}

export const DropdownMenuItem = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, DropdownMenuItemProps>
) => {
  const typedProps = props as DropdownMenuItemProps
  const rest = omit(typedProps, "class", "inset")

  return (
    <DropdownMenuPrimitive.Item
      class={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center rounded-sm px-2 py-1.5 text-sm outline-hidden transition-colors select-none data-disabled:pointer-events-none data-disabled:opacity-50",
        typedProps.inset && "pl-8",
        typedProps.class
      )}
      {...rest}
    />
  )
}

type DropdownMenuGroupLabelProps =
  DropdownMenuPrimitive.DropdownMenuGroupLabelProps & {
    class?: string
  }

export const DropdownMenuGroupLabel = <T extends ValidComponent = "span">(
  props: PolymorphicProps<T, DropdownMenuGroupLabelProps>
) => {
  const typedProps = props as DropdownMenuGroupLabelProps
  const rest = omit(typedProps, "class")

  return (
    <DropdownMenuPrimitive.GroupLabel
      as="div"
      class={cn("px-2 py-1.5 text-sm font-semibold", typedProps.class)}
      {...rest}
    />
  )
}

type DropdownMenuItemLabelProps =
  DropdownMenuPrimitive.DropdownMenuItemLabelProps & {
    ref?: Ref<HTMLDivElement>
    class?: string
  }

export const DropdownMenuItemLabel = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, DropdownMenuItemLabelProps>
) => {
  const typedProps = props as DropdownMenuItemLabelProps
  const rest = omit(typedProps, "class")

  return (
    <DropdownMenuPrimitive.ItemLabel
      as="div"
      class={cn("px-2 py-1.5 text-sm font-semibold", typedProps.class)}
      {...rest}
    />
  )
}

type DropdownMenuSeparatorProps =
  DropdownMenuPrimitive.DropdownMenuItemLabelProps & {
    class?: string
  }

export const DropdownMenuSeparator = <T extends ValidComponent = "hr">(
  props: PolymorphicProps<T, DropdownMenuSeparatorProps>
) => {
  const typedProps = props as DropdownMenuSeparatorProps
  const rest = omit(typedProps, "class")

  return (
    <DropdownMenuPrimitive.Separator
      class={cn("bg-muted -mx-1 my-1 h-px", typedProps.class)}
      {...rest}
    />
  )
}

export const DropdownMenuShortcut = (props: ComponentProps<"span">) => {
  const rest = omit(props, "class")

  return (
    <span
      class={cn("ml-auto text-xs tracking-widest opacity-60", props.class)}
      {...rest}
    />
  )
}

type DropdownMenuSubTriggerProps = ParentProps<
  DropdownMenuPrimitive.DropdownMenuSubTriggerProps & {
    class?: string
  }
>

export const DropdownMenuSubTrigger = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, DropdownMenuSubTriggerProps>
) => {
  const typedProps = props as DropdownMenuSubTriggerProps
  const rest = omit(typedProps, "class", "children")

  return (
    <DropdownMenuPrimitive.SubTrigger
      class={cn(
        "focus:bg-accent data-expanded:bg-accent flex cursor-default items-center rounded-sm px-2 py-1.5 text-sm outline-hidden select-none",
        typedProps.class
      )}
      {...rest}
    >
      {typedProps.children}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="1em"
        height="1em"
        viewBox="0 0 24 24"
        class="ml-auto h-4 w-4"
      >
        <path
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="m9 6l6 6l-6 6"
        />
      </svg>
    </DropdownMenuPrimitive.SubTrigger>
  )
}

type DropdownMenuSubContentProps =
  DropdownMenuPrimitive.DropdownMenuSubTriggerProps & {
    class?: string
  }

export const DropdownMenuSubContent = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, DropdownMenuSubContentProps>
) => {
  const typedProps = props as DropdownMenuSubContentProps
  const rest = omit(typedProps, "class")

  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.SubContent
        class={cn(
          "min-w-8rem bg-popover text-popover-foreground data-expanded:animate-in data-closed:animate-out data-closed:fade-out-0 data-expanded:fade-in-0 data-closed:zoom-out-95 data-expanded:zoom-in-95 z-50 overflow-hidden rounded-md border p-1 shadow-md",
          typedProps.class
        )}
        {...rest}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

type DropdownMenuCheckboxItemProps = ParentProps<
  DropdownMenuPrimitive.DropdownMenuCheckboxItemProps & {
    class?: string
  }
>

export const DropdownMenuCheckboxItem = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, DropdownMenuCheckboxItemProps>
) => {
  const typedProps = props as DropdownMenuCheckboxItemProps
  const rest = omit(typedProps, "class", "children")

  return (
    <DropdownMenuPrimitive.CheckboxItem
      class={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden transition-colors select-none data-disabled:pointer-events-none data-disabled:opacity-50",
        typedProps.class
      )}
      {...rest}
    >
      <DropdownMenuPrimitive.ItemIndicator class="absolute left-2 inline-flex h-4 w-4 items-center justify-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          class="h-4 w-4"
        >
          <path
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="m5 12l5 5L20 7"
          />
        </svg>
      </DropdownMenuPrimitive.ItemIndicator>
      {props.children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

type DropdownMenuRadioItemProps = ParentProps<
  DropdownMenuPrimitive.DropdownMenuRadioItemProps & {
    class?: string
  }
>

export const DropdownMenuRadioItem = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, DropdownMenuRadioItemProps>
) => {
  const typedProps = props as DropdownMenuRadioItemProps
  const rest = omit(typedProps, "class", "children")

  return (
    <DropdownMenuPrimitive.RadioItem
      class={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden transition-colors select-none data-disabled:pointer-events-none data-disabled:opacity-50",
        typedProps.class
      )}
      {...rest}
    >
      <DropdownMenuPrimitive.ItemIndicator class="absolute left-2 inline-flex h-4 w-4 items-center justify-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          class="h-2 w-2"
        >
          <g
            fill="none"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
          >
            <path d="M0 0h24v24H0z" />
            <path
              fill="currentColor"
              d="M7 3.34a10 10 0 1 1-4.995 8.984L2 12l.005-.324A10 10 0 0 1 7 3.34"
            />
          </g>
        </svg>
      </DropdownMenuPrimitive.ItemIndicator>
      {props.children}
    </DropdownMenuPrimitive.RadioItem>
  )
}
