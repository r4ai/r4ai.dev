import type { ComponentProps } from "@solidjs/web"
import { type Component, omit } from "solid-js"

import { cn } from "@/lib/utils"

export type TableProps = ComponentProps<"table">

export const Table: Component<TableProps> = (props) => {
  const rest = omit(props, "class")
  return (
    <div class="mx-auto max-w-(--breakpoint-md) overflow-auto">
      <table
        class={cn("w-full caption-bottom text-sm", props.class)}
        {...rest}
      />
    </div>
  )
}

export type TableHeaderProps = ComponentProps<"thead">

export const TableHeader: Component<TableHeaderProps> = (props) => {
  const rest = omit(props, "class")
  return <thead class={cn("[&_tr]:border-b", props.class)} {...rest} />
}

export type TableBodyProps = ComponentProps<"tbody">

export const TableBody: Component<TableBodyProps> = (props) => {
  const rest = omit(props, "class")
  return (
    <tbody class={cn("[&_tr:last-child]:border-0", props.class)} {...rest} />
  )
}

export type TableFooterProps = ComponentProps<"tfoot">

export const TableFooter: Component<TableFooterProps> = (props) => {
  const rest = omit(props, "class")
  return (
    <tfoot
      class={cn("bg-primary text-primary-foreground font-medium", props.class)}
      {...rest}
    />
  )
}

export type TableRowProps = ComponentProps<"tr">

export const TableRow: Component<TableRowProps> = (props) => {
  const rest = omit(props, "class")
  return (
    <tr
      class={cn(
        "hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors",
        props.class
      )}
      {...rest}
    />
  )
}

export type TableHeadProps = ComponentProps<"th">

export const TableHead: Component<TableHeadProps> = (props) => {
  const rest = omit(props, "class")
  return (
    <th
      class={cn(
        "text-muted-foreground h-10 px-2 text-left align-middle font-medium has-[[role=checkbox]]:pr-0 *:[[role=checkbox]]:translate-y-[2px]",
        props.class
      )}
      {...rest}
    />
  )
}

export type TableCellProps = ComponentProps<"td">

export const TableCell: Component<TableCellProps> = (props) => {
  const rest = omit(props, "class")
  return (
    <td
      class={cn(
        "p-2 align-middle has-[[role=checkbox]]:pr-0 *:[[role=checkbox]]:translate-y-[2px]",
        props.class
      )}
      {...rest}
    />
  )
}

export type TableCaptionProps = ComponentProps<"caption">

export const TableCaption: Component<TableCaptionProps> = (props) => {
  const rest = omit(props, "class")
  return (
    <caption
      class={cn("text-muted-foreground mt-4 text-sm", props.class)}
      {...rest}
    />
  )
}
