import { type Component } from "solid-js"

import {
  Button,
  Dialog,
  DialogContent,
  DialogTrigger,
  type DialogTriggerProps,
} from "@/components/ui"
import { Search } from "@/features/search"
import type { PartiallyPartial } from "@/lib/utils"
import IconSearch from "~icons/lucide/search"

export type SearchModalProps = PartiallyPartial<DialogTriggerProps, "as">

export const SearchModal: Component<SearchModalProps> = (props) => {
  return (
    <Dialog>
      <DialogTrigger
        as={(props: DialogTriggerProps) => (
          <Button variant="ghost" size="icon" class="rounded-full" {...props}>
            <IconSearch class="size-5" />
          </Button>
        )}
        {...props}
      />
      <DialogContent
        class="data-[state=open]:slide-in-from-top-[0.75rem] data-[state=closing]:slide-out-to-top-[0.75rem] top-[10%] grid max-h-[80%] w-full max-w-(--breakpoint-sm) translate-y-0 grid-cols-1 grid-rows-1 border p-0"
        closeButton={false}
      >
        <Search />
      </DialogContent>
    </Dialog>
  )
}
